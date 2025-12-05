const Billing = require('../../../shared/models/Billing');
const Client = require('../../../shared/models/Client');
const mockGL = require('../../../shared/mocks/gl');
const mockSMTP = require('../../../shared/mocks/smtp');
const logger = require('../../../shared/config/logger');
const { faker } = require('@faker-js/faker');

const generateInvoiceId = () => {
  return `INV-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
};

// Mock fee templates
const feeTemplates = {
  custody: { rate: 0.15, type: 'percentage', base: 'asset_value' },
  transaction: { rate: 0.05, type: 'percentage', base: 'trade_value' },
  corporate_action: { rate: 100, type: 'fixed', base: 'per_action' },
  reporting: { rate: 5000, type: 'fixed', base: 'monthly' },
};

const calculateFees = (clientId, period) => {
  // Mock fee calculation - in production, calculate from actual transactions
  const fees = [];
  
  // Custody fee (mock)
  fees.push({
    feeType: 'custody',
    description: 'Custody fee',
    quantity: 1,
    rate: feeTemplates.custody.rate,
    amount: faker.number.float({ min: 10000, max: 100000, fractionDigits: 2 }),
    templateId: 'custody-template',
  });
  
  // Transaction fees (mock)
  const transactionCount = faker.number.int({ min: 5, max: 50 });
  fees.push({
    feeType: 'transaction',
    description: `Transaction fees (${transactionCount} transactions)`,
    quantity: transactionCount,
    rate: feeTemplates.transaction.rate,
    amount: faker.number.float({ min: 5000, max: 50000, fractionDigits: 2 }),
    templateId: 'transaction-template',
  });
  
  // Reporting fee
  fees.push({
    feeType: 'reporting',
    description: 'Monthly reporting fee',
    quantity: 1,
    rate: feeTemplates.reporting.rate,
    amount: feeTemplates.reporting.rate,
    templateId: 'reporting-template',
  });
  
  return fees;
};

const billingService = {
  async getInvoices({ clientId, status, startDate, endDate, page, limit }) {
    const query = {};
    
    if (clientId) query.clientId = clientId;
    if (status) query.status = status;
    if (startDate || endDate) {
      query.invoiceDate = {};
      if (startDate) query.invoiceDate.$gte = new Date(startDate);
      if (endDate) query.invoiceDate.$lte = new Date(endDate);
    }
    
    const skip = (page - 1) * limit;
    
    const [invoices, total] = await Promise.all([
      Billing.find(query).sort({ invoiceDate: -1 }).skip(skip).limit(limit),
      Billing.countDocuments(query),
    ]);
    
    return {
      invoices,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  },

  async getInvoiceById(invoiceId) {
    return Billing.findOne({ invoiceId });
  },

  async generateInvoice(clientId, period, userId) {
    const client = await Client.findOne({ clientId });
    if (!client) {
      throw new Error('Client not found');
    }
    
    // Check for existing invoice for period
    const existing = await Billing.findOne({
      clientId,
      'period.startDate': new Date(period.startDate),
      'period.endDate': new Date(period.endDate),
    });
    
    if (existing) {
      throw new Error('Invoice already exists for this period');
    }
    
    // Calculate fees
    const feeItems = calculateFees(clientId, period);
    const subtotal = feeItems.reduce((sum, item) => sum + item.amount, 0);
    const tax = subtotal * 0.075; // 7.5% VAT
    const total = subtotal + tax;
    
    const invoice = new Billing({
      invoiceId: generateInvoiceId(),
      clientId,
      invoiceDate: new Date(),
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      period: {
        startDate: new Date(period.startDate),
        endDate: new Date(period.endDate),
      },
      feeItems,
      subtotal,
      tax,
      total,
      status: 'draft',
      createdBy: userId,
    });
    
    await invoice.save();
    
    logger.info('Invoice generated', { invoiceId: invoice.invoiceId, clientId, total });
    
    return invoice;
  },

  async sendInvoice(invoiceId) {
    const invoice = await Billing.findOne({ invoiceId });
    if (!invoice) {
      throw new Error('Invoice not found');
    }
    
    if (invoice.status !== 'draft') {
      throw new Error('Invoice already sent');
    }
    
    const client = await Client.findOne({ clientId: invoice.clientId });
    if (!client || !client.kycData?.email) {
      throw new Error('Client email not found');
    }
    
    const emailBody = `
      Invoice: ${invoice.invoiceId}
      
      Period: ${invoice.period.startDate.toLocaleDateString()} - ${invoice.period.endDate.toLocaleDateString()}
      Due Date: ${invoice.dueDate.toLocaleDateString()}
      
      Items:
      ${invoice.feeItems.map(item => `- ${item.description}: NGN ${item.amount.toLocaleString()}`).join('\n')}
      
      Subtotal: NGN ${invoice.subtotal.toLocaleString()}
      Tax: NGN ${invoice.tax.toLocaleString()}
      Total: NGN ${invoice.total.toLocaleString()}
      
      Please remit payment by the due date.
    `;
    
    await mockSMTP.sendEmail(
      client.kycData.email,
      `Invoice: ${invoice.invoiceId}`,
      emailBody
    );
    
    invoice.status = 'sent';
    invoice.emailSent = true;
    invoice.emailSentAt = new Date();
    await invoice.save();
    
    logger.info('Invoice sent', { invoiceId, clientId: invoice.clientId });
    
    return invoice;
  },

  async addAdjustment(invoiceId, amount, reason, userId) {
    const invoice = await Billing.findOne({ invoiceId });
    if (!invoice) {
      throw new Error('Invoice not found');
    }
    
    if (invoice.status === 'paid') {
      throw new Error('Cannot adjust paid invoice');
    }
    
    invoice.adjustments.push({
      amount,
      reason,
      approvedBy: userId,
      timestamp: new Date(),
    });
    
    // Recalculate total
    const adjustmentTotal = invoice.adjustments.reduce((sum, adj) => sum + adj.amount, 0);
    invoice.subtotal = invoice.feeItems.reduce((sum, item) => sum + item.amount, 0) + adjustmentTotal;
    invoice.tax = invoice.subtotal * 0.075;
    invoice.total = invoice.subtotal + invoice.tax;
    
    await invoice.save();
    
    logger.info('Adjustment added', { invoiceId, amount, userId });
    
    return invoice;
  },

  async generateGLPostings(period) {
    const { startDate, endDate } = period;
    
    const invoices = await Billing.find({
      invoiceDate: {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      },
      'glPosting.posted': false,
    });
    
    const postings = [];
    const errors = [];
    
    for (const invoice of invoices) {
      try {
        const glEntry = {
          type: 'billing',
          accountCode: '2000', // Receivables account
          amount: invoice.total,
          reference: invoice.invoiceId,
          clientId: invoice.clientId,
          date: invoice.invoiceDate,
        };
        
        const glResult = await mockGL.postEntry(glEntry);
        
        invoice.glPosting.posted = true;
        invoice.glPosting.glReference = glResult.glReference;
        invoice.glPosting.postedAt = new Date();
        
        await invoice.save();
        
        postings.push({
          invoiceId: invoice.invoiceId,
          glReference: glResult.glReference,
        });
      } catch (error) {
        errors.push({ invoiceId: invoice.invoiceId, error: error.message });
        logger.error('Error posting GL entry', { invoiceId: invoice.invoiceId, error: error.message });
      }
    }
    
    logger.info('GL postings generated', { period, posted: postings.length, errors: errors.length });
    
    return {
      period,
      posted: postings.length,
      postings,
      errors,
    };
  },
};

module.exports = billingService;

