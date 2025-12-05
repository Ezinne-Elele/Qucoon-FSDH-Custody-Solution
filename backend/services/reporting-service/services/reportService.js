const Trade = require('../../../shared/models/Trade');
const Reconciliation = require('../../../shared/models/Reconciliation');
const Exception = require('../../../shared/models/Exception');
const Client = require('../../../shared/models/Client');
const Billing = require('../../../shared/models/Billing');
const CorporateAction = require('../../../shared/models/CorporateAction');
const Instruction = require('../../../shared/models/Instruction');
const logger = require('../../../shared/config/logger');

const reportService = {
  getReportTypes() {
    return [
      { id: 'trade_summary', name: 'Trade Summary Report', category: 'trades' },
      { id: 'settlement_status', name: 'Settlement Status Report', category: 'trades' },
      { id: 'reconciliation_summary', name: 'Reconciliation Summary', category: 'reconciliation' },
      { id: 'exception_summary', name: 'Exception Summary', category: 'exceptions' },
      { id: 'client_holdings', name: 'Client Holdings Report', category: 'clients' },
      { id: 'billing_summary', name: 'Billing Summary', category: 'billing' },
      { id: 'corporate_actions', name: 'Corporate Actions Report', category: 'corporate_actions' },
    ];
  },

  async generateReport(reportType, filters, format, user) {
    let data;
    
    switch (reportType) {
      case 'trade_summary':
        data = await this.generateTradeSummary(filters);
        break;
      case 'settlement_status':
        data = await this.generateSettlementStatus(filters);
        break;
      case 'reconciliation_summary':
        data = await this.generateReconciliationSummary(filters);
        break;
      case 'exception_summary':
        data = await this.generateExceptionSummary(filters);
        break;
      case 'client_holdings':
        data = await this.generateClientHoldings(filters);
        break;
      case 'billing_summary':
        data = await this.generateBillingSummary(filters);
        break;
      case 'corporate_actions':
        data = await this.generateCorporateActionsReport(filters);
        break;
      default:
        throw new Error(`Unknown report type: ${reportType}`);
    }
    
    // Format conversion (mock - in production, use libraries like xlsx, pdfkit)
    if (format === 'excel' || format === 'csv') {
      data.format = format;
      data.downloadUrl = `/api/reports/download/${reportType}-${Date.now()}.${format}`;
    } else if (format === 'pdf') {
      data.format = format;
      data.downloadUrl = `/api/reports/download/${reportType}-${Date.now()}.pdf`;
    }
    
    logger.info('Report generated', { reportType, format, userId: user.userId });
    
    return {
      reportType,
      format,
      generatedAt: new Date(),
      generatedBy: user.userId,
      data,
    };
  },

  async generateTradeSummary(filters) {
    const query = {};
    
    if (filters?.clientId) query.clientId = filters.clientId;
    if (filters?.startDate || filters?.endDate) {
      query.tradeDate = {};
      if (filters.startDate) query.tradeDate.$gte = new Date(filters.startDate);
      if (filters.endDate) query.tradeDate.$lte = new Date(filters.endDate);
    }
    
    const trades = await Trade.find(query);
    
    const summary = {
      totalTrades: trades.length,
      totalValue: trades.reduce((sum, t) => sum + t.totalValue, 0),
      byStatus: {},
      byType: { buy: 0, sell: 0 },
    };
    
    trades.forEach(trade => {
      summary.byStatus[trade.status] = (summary.byStatus[trade.status] || 0) + 1;
      summary.byType[trade.tradeType] = (summary.byType[trade.tradeType] || 0) + 1;
    });
    
    return {
      filters,
      summary,
      trades: trades.slice(0, 100), // Limit for response size
    };
  },

  async generateSettlementStatus(filters) {
    const query = { status: { $in: ['validated', 'matched', 'settled'] } };
    
    if (filters?.startDate || filters?.endDate) {
      query.settlementDate = {};
      if (filters.startDate) query.settlementDate.$gte = new Date(filters.startDate);
      if (filters.endDate) query.settlementDate.$lte = new Date(filters.endDate);
    }
    
    const trades = await Trade.find(query);
    
    const statusBreakdown = {
      validated: trades.filter(t => t.status === 'validated').length,
      matched: trades.filter(t => t.status === 'matched').length,
      settled: trades.filter(t => t.status === 'settled').length,
    };
    
    return {
      filters,
      statusBreakdown,
      pendingSettlements: trades.filter(t => t.status !== 'settled').length,
      totalValue: trades.reduce((sum, t) => sum + t.totalValue, 0),
    };
  },

  async generateReconciliationSummary(filters) {
    const query = {};
    
    if (filters?.source) query.source = filters.source;
    if (filters?.startDate || filters?.endDate) {
      query.reconciliationDate = {};
      if (filters.startDate) query.reconciliationDate.$gte = new Date(filters.startDate);
      if (filters.endDate) query.reconciliationDate.$lte = new Date(filters.endDate);
    }
    
    const reconciliations = await Reconciliation.find(query);
    
    const summary = {
      totalReconciliations: reconciliations.length,
      totalBreaks: reconciliations.reduce((sum, r) => sum + r.summary.breakRecords, 0),
      totalMatched: reconciliations.reduce((sum, r) => sum + r.summary.matchedRecords, 0),
      bySource: {},
    };
    
    reconciliations.forEach(rec => {
      summary.bySource[rec.source] = (summary.bySource[rec.source] || 0) + 1;
    });
    
    return {
      filters,
      summary,
      reconciliations: reconciliations.slice(0, 50),
    };
  },

  async generateExceptionSummary(filters) {
    const query = {};
    
    if (filters?.category) query.category = filters.category;
    if (filters?.status) query.status = filters.status;
    
    const exceptions = await Exception.find(query);
    
    const summary = {
      total: exceptions.length,
      byCategory: {},
      byStatus: {},
      bySeverity: {},
      slaBreached: exceptions.filter(e => e.sla?.breached).length,
    };
    
    exceptions.forEach(exc => {
      summary.byCategory[exc.category] = (summary.byCategory[exc.category] || 0) + 1;
      summary.byStatus[exc.status] = (summary.byStatus[exc.status] || 0) + 1;
      summary.bySeverity[exc.severity] = (summary.bySeverity[exc.severity] || 0) + 1;
    });
    
    return {
      filters,
      summary,
      exceptions: exceptions.slice(0, 100),
    };
  },

  async generateClientHoldings(filters) {
    const query = {};
    
    if (filters?.clientId) query.clientId = filters.clientId;
    
    const trades = await Trade.find({
      ...query,
      status: { $in: ['settled', 'closed'] },
    });
    
    // Calculate holdings
    const holdings = {};
    trades.forEach(trade => {
      const key = `${trade.clientId}-${trade.isin}`;
      if (!holdings[key]) {
        holdings[key] = {
          clientId: trade.clientId,
          isin: trade.isin,
          quantity: 0,
          value: 0,
        };
      }
      
      if (trade.tradeType === 'buy') {
        holdings[key].quantity += trade.quantity;
        holdings[key].value += trade.totalValue;
      } else {
        holdings[key].quantity -= trade.quantity;
        holdings[key].value -= trade.totalValue;
      }
    });
    
    return {
      filters,
      holdings: Object.values(holdings).filter(h => h.quantity > 0),
    };
  },

  async generateBillingSummary(filters) {
    const query = {};
    
    if (filters?.clientId) query.clientId = filters.clientId;
    if (filters?.startDate || filters?.endDate) {
      query.invoiceDate = {};
      if (filters.startDate) query.invoiceDate.$gte = new Date(filters.startDate);
      if (filters.endDate) query.invoiceDate.$lte = new Date(filters.endDate);
    }
    
    const invoices = await Billing.find(query);
    
    const summary = {
      totalInvoices: invoices.length,
      totalAmount: invoices.reduce((sum, inv) => sum + inv.total, 0),
      byStatus: {},
      outstanding: invoices.filter(inv => inv.status !== 'paid').reduce((sum, inv) => sum + inv.total, 0),
    };
    
    invoices.forEach(inv => {
      summary.byStatus[inv.status] = (summary.byStatus[inv.status] || 0) + 1;
    });
    
    return {
      filters,
      summary,
      invoices: invoices.slice(0, 50),
    };
  },

  async generateCorporateActionsReport(filters) {
    const query = {};
    
    if (filters?.isin) query.isin = filters.isin;
    if (filters?.startDate || filters?.endDate) {
      query.recordDate = {};
      if (filters.startDate) query.recordDate.$gte = new Date(filters.startDate);
      if (filters.endDate) query.recordDate.$lte = new Date(filters.endDate);
    }
    
    const actions = await CorporateAction.find(query);
    
    const summary = {
      totalActions: actions.length,
      byType: {},
      byStatus: {},
      totalEntitlements: actions.reduce((sum, a) => sum + a.clientEntitlements.length, 0),
    };
    
    actions.forEach(action => {
      summary.byType[action.actionType] = (summary.byType[action.actionType] || 0) + 1;
      summary.byStatus[action.status] = (summary.byStatus[action.status] || 0) + 1;
    });
    
    return {
      filters,
      summary,
      actions: actions.slice(0, 50),
    };
  },

  async getKPIs(type) {
    const kpis = {};
    
    if (!type || type === 'settlement') {
      const pendingTrades = await Trade.countDocuments({ status: { $in: ['validated', 'matched'] } });
      const settledToday = await Trade.countDocuments({
        status: 'settled',
        updatedAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
      });
      
      kpis.settlement = {
        pendingSettlements: pendingTrades,
        settledToday,
        settlementRate: settledToday > 0 ? (settledToday / (settledToday + pendingTrades) * 100).toFixed(2) : 0,
      };
    }
    
    if (!type || type === 'reconciliation') {
      const openBreaks = await Reconciliation.aggregate([
        { $unwind: '$records' },
        { $match: { 'records.status': 'break' } },
        { $count: 'breaks' },
      ]);
      
      kpis.reconciliation = {
        openBreaks: openBreaks[0]?.breaks || 0,
        reconciliationsToday: await Reconciliation.countDocuments({
          reconciliationDate: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
        }),
      };
    }
    
    return kpis;
  },

  async scheduleReport(reportType, filters, schedule, recipients, userId) {
    // Mock scheduling - in production, use a job scheduler
    logger.info('Report scheduled', { reportType, schedule, userId });
    
    return {
      scheduleId: `SCHED-${Date.now()}`,
      reportType,
      filters,
      schedule,
      recipients,
      createdBy: userId,
      createdAt: new Date(),
    };
  },

  async getDashboardSummary() {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const thirtyDaysAhead = new Date();
    thirtyDaysAhead.setDate(thirtyDaysAhead.getDate() + 30);

    const [
      clientMetrics,
      pendingApprovalInstructions,
      submittedInstructions,
      completedInstructions,
      pendingTrades,
      settledToday,
      totalTrades,
      totalSettled,
      todaysVolume,
      openExceptions,
      pendingReconciliations,
      upcomingCorporateActions,
      settlementSeriesRaw,
      recentTrades,
      recentExceptions,
      recentActions,
    ] = await Promise.all([
      Client.aggregate([
        {
          $group: {
            _id: null,
            totalAssets: { $sum: '$portfolioValue' },
            totalCash: { $sum: '$cashBalance' },
            totalClients: { $sum: 1 },
          },
        },
      ]),
      Instruction.countDocuments({ status: { $in: ['pending_approval', 'submitted'] } }),
      Instruction.countDocuments({ status: 'submitted' }),
      Instruction.countDocuments({ status: 'completed' }),
      Trade.countDocuments({ status: { $in: ['validated', 'matched'] } }),
      Trade.countDocuments({ status: 'settled', updatedAt: { $gte: startOfToday } }),
      Trade.countDocuments({}),
      Trade.countDocuments({ status: 'settled' }),
      Trade.aggregate([
        {
          $match: {
            status: 'settled',
            updatedAt: { $gte: startOfToday },
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$totalValue' },
          },
        },
      ]),
      Exception.countDocuments({ status: { $in: ['open', 'assigned', 'in_progress'] } }),
      Reconciliation.countDocuments({ status: { $ne: 'completed' } }),
      CorporateAction.countDocuments({ recordDate: { $gte: new Date(), $lte: thirtyDaysAhead } }),
      Trade.aggregate([
        {
          $match: {
            settlementDate: { $gte: sevenDaysAgo },
          },
        },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$settlementDate' } },
            total: { $sum: '$totalValue' },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Trade.find({})
        .sort({ updatedAt: -1 })
        .limit(5)
        .select('tradeId clientId tradeType status updatedAt totalValue'),
      Exception.find({})
        .sort({ updatedAt: -1 })
        .limit(5)
        .select('exceptionId category status severity updatedAt description'),
      CorporateAction.find({})
        .sort({ updatedAt: -1 })
        .limit(5)
        .select('actionId actionType status announcementDate isin'),
    ]);

    const clientSummary = clientMetrics[0] || { totalAssets: 0, totalCash: 0, totalClients: 0 };
    const settlementRate = totalTrades > 0 ? Number(((totalSettled / totalTrades) * 100).toFixed(1)) : 0;
    const todaysSettlementVolume = Number(todaysVolume[0]?.total || 0);

    // Build settlement series for last 7 days
    const seriesMap = new Map();
    settlementSeriesRaw.forEach((entry) => {
      seriesMap.set(entry._id, Number(entry.total));
    });

    const settlementSeries = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(sevenDaysAgo.getTime());
      date.setDate(sevenDaysAgo.getDate() + i);
      const label = date.toISOString().slice(0, 10);
      settlementSeries.push({
        date: label,
        value: Number(seriesMap.get(label) || 0),
      });
    }

    const recentActivity = [
      ...recentTrades.map((trade) => ({
        type: 'trade',
        title: `Trade ${trade.tradeId}`,
        description: `${trade.tradeType?.toUpperCase()} for ${trade.clientId}`,
        status: trade.status,
        amount: trade.totalValue,
        timestamp: trade.updatedAt,
      })),
      ...recentExceptions.map((exc) => ({
        type: 'exception',
        title: `Exception ${exc.exceptionId}`,
        description: exc.description,
        status: exc.status,
        severity: exc.severity,
        timestamp: exc.updatedAt,
      })),
      ...recentActions.map((action) => ({
        type: 'corporate_action',
        title: `Corporate Action ${action.actionId}`,
        description: `${action.actionType} - ${action.isin}`,
        status: action.status,
        timestamp: action.announcementDate || action.updatedAt,
      })),
    ]
      .filter(Boolean)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 10);

    return {
      totals: {
        clients: clientSummary.totalClients || 0,
        assets: Number((clientSummary.totalAssets || 0).toFixed(2)),
        cash: Number((clientSummary.totalCash || 0).toFixed(2)),
      },
      instructions: {
        pendingApproval: pendingApprovalInstructions,
        submitted: submittedInstructions,
        completed: completedInstructions,
      },
      trades: {
        pendingSettlements: pendingTrades,
        settlementRate,
        todaysVolume: Number(todaysSettlementVolume.toFixed(2)),
        settledToday,
      },
      alerts: {
        openExceptions,
        pendingReconciliations,
        upcomingCorporateActions,
      },
      settlementSeries,
      recentActivity,
    };
  },
};

module.exports = reportService;

