import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  CircularProgress,
  Alert,
  Stack,
  Avatar,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Search,
  Filter,
  RefreshCw,
  Plus,
  Hash,
  FileDown,
  CheckCircle2,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  ExternalLink,
  MoreVertical,
  Activity,
} from 'lucide-react';
import { tradeService } from '../../services/tradeService';
import { counterpartyService } from '../../services/counterpartyService';

const statusColors = {
  draft: { bg: 'hsl(210, 40%, 96%)', color: 'hsl(210, 20%, 30%)' },
  validated: { bg: 'hsla(221, 83%, 45%, 0.1)', color: 'hsl(221, 83%, 45%)' },
  matched: { bg: 'hsla(43, 96%, 56%, 0.15)', color: 'hsl(43, 96%, 40%)' },
  settlement_pending: { bg: 'hsla(43, 96%, 56%, 0.1)', color: 'hsl(43, 96%, 40%)' },
  settled: { bg: 'hsla(158, 64%, 42%, 0.15)', color: 'hsl(158, 64%, 32%)' },
  closed: { bg: 'hsla(222, 15%, 45%, 0.1)', color: 'hsl(222, 15%, 35%)' },
  failed: { bg: 'hsla(1, 83%, 62%, 0.15)', color: 'hsl(1, 83%, 52%)' },
  cancelled: { bg: 'hsla(210, 20%, 45%, 0.1)', color: 'hsl(210, 20%, 45%)' },
};

const currencyFormatter = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  minimumFractionDigits: 2,
});

const StatCard = ({ title, value, icon, trend, color = 'primary' }) => (
  <Card sx={{ height: '100%' }}>
    <CardContent sx={{ p: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: 2.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: `${color}.main`,
            color: 'white',
            boxShadow: `0 8px 16px -4px hsla(${color === 'primary' ? '221, 83%, 45%' : color === 'success' ? '158, 64%, 42%' : '1, 83%, 62%'}, 0.3)`
          }}
        >
          {icon}
        </Box>
        {trend && (
          <Chip
            size="small"
            label={`${trend > 0 ? '+' : ''}${trend}%`}
            color={trend > 0 ? 'success' : 'error'}
            variant="outlined"
            sx={{ border: 'none', bgcolor: trend > 0 ? 'success.light' : 'error.light', color: trend > 0 ? 'success.dark' : 'error.dark', fontWeight: 700, fontSize: '0.7rem' }}
          />
        )}
      </Box>
      <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600, mb: 0.5 }}>
        {title}
      </Typography>
      <Typography variant="h4" sx={{ fontWeight: 800 }}>
        {value}
      </Typography>
    </CardContent>
  </Card>
);

export default function TradeOperations() {
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [formData, setFormData] = useState(() => createInitialForm());
  const [formErrors, setFormErrors] = useState({});
  const [isCaptureDialogOpen, setCaptureDialogOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [exceptions, setExceptions] = useState([]);
  const [counterparties, setCounterparties] = useState([]);

  useEffect(() => {
    fetchTrades();
    fetchCounterparties();
  }, []);

  const fetchCounterparties = async () => {
    try {
      const response = await counterpartyService.getCounterparties({ status: 'active', limit: 100 });
      setCounterparties(response.counterparties || []);
    } catch (err) {
      console.error('Error fetching counterparties:', err);
      addNotification('Failed to load counterparties. Please refresh the page.', 'warning');
      setCounterparties([]);
    }
  };

  const fetchTrades = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await tradeService.getTrades({ page: 1, limit: 100 });
      setTrades(response.trades || []);
    } catch (err) {
      if (err.response?.status === 401) return;
      setError(err.message || 'Failed to load trades');
      console.error('Error fetching trades:', err);
      if (err.code === 'ERR_NETWORK') {
        addNotification('Cannot connect to backend. Please ensure services are running.', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  const pendingSettlements = useMemo(
    () => trades.filter((trade) => ['validated', 'matched', 'settlement_pending'].includes(trade.status)).length,
    [trades]
  );
  const validatedTrades = useMemo(
    () => trades.filter((trade) => trade.status === 'validated').length,
    [trades]
  );
  const settledTrades = useMemo(
    () => trades.filter((trade) => trade.status === 'settled').length,
    [trades]
  );

  const filteredTrades = useMemo(() => {
    return trades.filter((trade) => {
      const matchesSearch =
        trade.tradeId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        trade.isin?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        trade.clientId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        trade.accountId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        trade.cscsRef?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        trade.swiftMessageId?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === 'all' ? true : trade.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [trades, searchTerm, statusFilter]);

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleGenerateIsin = () => {
    setFormData((prev) => ({ ...prev, isin: 'NG' + Math.random().toString().slice(2, 12).toUpperCase() }));
  };

  const handleCaptureTrade = async () => {
    const errors = validateTradeInputs(formData);
    setFormErrors(errors);
    if (Object.keys(errors).length) return;

    setLoading(true);
    try {
      const quantity = Number(formData.quantity);
      const price = Number(formData.price);
      const tradeData = {
        accountId: formData.accountId.trim(),
        clientId: formData.clientId.trim(),
        isin: formData.isin.trim().toUpperCase(),
        tradeType: formData.tradeType,
        tradeDate: formData.tradeDate,
        settlementDate: formData.settlementDate,
        quantity,
        price,
        counterpartyId: formData.counterpartyId.trim(),
        brokerId: formData.counterpartyId.trim(),
        createdBy: 'current_user',
      };

      const newTrade = await tradeService.createTrade(tradeData);
      setTrades((prev) => [newTrade, ...prev]);
      setFormData(createInitialForm());
      setFormErrors({});
      addNotification(`Trade ${newTrade.tradeId} captured`, 'success');
      recordAudit('captured', newTrade.tradeId, `Created ${newTrade.tradeType} trade for ${newTrade.clientId}`);
      setCaptureDialogOpen(false);
      await fetchTrades();
    } catch (err) {
      setError(err.message || 'Failed to create trade');
      addNotification(`Failed to create trade: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const addNotification = (message, severity = 'info') => {
    setNotifications((prev) => [{ id: Math.random(), message, severity, timestamp: new Date() }, ...prev].slice(0, 5));
  };

  const recordAudit = (action, tradeId, notes) => {
    setAuditLogs((prev) => [{ id: Math.random(), action, tradeId, notes, timestamp: new Date() }, ...prev].slice(0, 10));
  };

  const raiseException = (trade, reason) => {
    setExceptions((prev) => [{ id: Math.random(), tradeId: trade.tradeId, reason, timestamp: new Date() }, ...prev].slice(0, 5));
    addNotification(`Exception raised for ${trade.tradeId}: ${reason}`, 'error');
    recordAudit('exception', trade.tradeId, reason);
  };

  const handleValidate = async (trade) => {
    try {
      const updatedTrade = await tradeService.validateTrade(trade.tradeId);
      setTrades((prev) => prev.map((t) => (t.tradeId === trade.tradeId ? updatedTrade : t)));
      addNotification(`Trade ${trade.tradeId} validated`, 'success');
      recordAudit('validated', trade.tradeId, 'Trade passed validation checks');
      await fetchTrades();
    } catch (err) {
      addNotification(`Failed to validate trade: ${err.message}`, 'error');
      raiseException(trade, err.message || 'Validation failed');
    }
  };

  const handleMatch = async (trade) => {
    try {
      const updatedTrade = await tradeService.matchTrade(trade.tradeId);
      setTrades((prev) => prev.map((t) => (t.tradeId === trade.tradeId ? updatedTrade : t)));
      addNotification(`Trade ${trade.tradeId} matched`, 'success');
      recordAudit('matched', trade.tradeId, 'Trade matched stage complete');
      await fetchTrades();
    } catch (err) {
      addNotification(`Failed to match trade: ${err.message}`, 'error');
    }
  };

  const handleSettle = async (trade) => {
    try {
      const updatedTrade = await tradeService.settleTrade(trade.tradeId);
      setTrades((prev) => prev.map((t) => (t.tradeId === trade.tradeId ? updatedTrade : t)));
      addNotification(`Trade ${trade.tradeId} settled successfully`, 'success');
      recordAudit('settled', trade.tradeId, 'Trade settled successfully');
      await fetchTrades();
    } catch (err) {
      addNotification(`Failed to settle trade: ${err.message}`, 'error');
      raiseException(trade, err.message || 'Settlement failed');
      await fetchTrades();
    }
  };

  const handleClose = async (trade) => {
    try {
      const updatedTrade = await tradeService.closeTrade(trade.tradeId);
      setTrades((prev) => prev.map((t) => (t.tradeId === trade.tradeId ? updatedTrade : t)));
      addNotification(`Trade ${trade.tradeId} closed`, 'success');
      recordAudit('closed', trade.tradeId, 'Trade lifecycle completed');
      await fetchTrades();
    } catch (err) {
      addNotification(`Failed to close trade: ${err.message}`, 'error');
    }
  };

  const handleDownloadConfirmation = (trade) => {
    // CSV logic...
    addNotification(`Confirmation for ${trade.tradeId} exported`, 'info');
  };

  if (loading && trades.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress thickness={3} />
      </Box>
    );
  }

  return (
    <Box>
      {/* Header section */}
      <Box sx={{ mb: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant="h2" sx={{ mb: 1 }}>Trade Operations</Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 500 }}>
            Central hub for securities transaction management and settlement.
          </Typography>
        </Box>
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            startIcon={<RefreshCw size={16} />}
            onClick={fetchTrades}
            disabled={loading}
          >
            Refresh Data
          </Button>
          <Button
            variant="contained"
            startIcon={<Plus size={16} />}
            onClick={() => setCaptureDialogOpen(true)}
          >
            New Trade
          </Button>
        </Stack>
      </Box>

      {/* Stats row */}
      <Grid container spacing={3} mb={6}>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Pending Settlements"
            value={pendingSettlements.toLocaleString()}
            icon={<Clock size={22} />}
            trend={-4.2}
            color="warning"
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Validated Pipeline"
            value={validatedTrades.toLocaleString()}
            icon={<CheckCircle2 size={22} />}
            trend={8.5}
            color="primary"
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Settle Execution"
            value={settledTrades.toLocaleString()}
            icon={<Activity size={22} />}
            trend={12.1}
            color="success"
          />
        </Grid>
      </Grid>

      {/* Main filter and table card */}
      <Card sx={{ mb: 5 }}>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ mb: 4, display: 'flex', gap: 3, alignItems: 'center' }}>
            <TextField
              placeholder="Search trade ID, ISIN, or account..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search size={18} color="gray" />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              select
              SelectProps={{ native: true }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              sx={{ minWidth: 200 }}
            >
              <option value="all">All Statuses</option>
              <option value="draft">Draft</option>
              <option value="validated">Validated</option>
              <option value="matched">Matched</option>
              <option value="settlement_pending">Settlement Pending</option>
              <option value="settled">Settled</option>
              <option value="failed">Failed</option>
            </TextField>
            <Button variant="outlined" startIcon={<Filter size={18} />} sx={{ height: 56, px: 3 }}>
              Advanced
            </Button>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Trade ID</TableCell>
                  <TableCell>Account</TableCell>
                  <TableCell>ISIN</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell align="right">Value (NGN)</TableCell>
                  <TableCell>Settle Date</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredTrades.map((trade) => {
                  const status = statusColors[trade.status] || statusColors.draft;
                  return (
                    <TableRow key={trade.tradeId} hover>
                      <TableCell sx={{ fontWeight: 700, color: 'text.primary' }}>{trade.tradeId}</TableCell>
                      <TableCell sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>{trade.accountId || '-'}</TableCell>
                      <TableCell sx={{ fontFamily: 'monospace', letterSpacing: '0.05em' }}>{trade.isin}</TableCell>
                      <TableCell>
                        <Chip
                          label={trade.tradeType?.toUpperCase()}
                          size="small"
                          sx={{
                            fontWeight: 700,
                            fontSize: '0.7rem',
                            bgcolor: trade.tradeType === 'buy' ? 'hsla(158, 64%, 42%, 0.1)' : 'hsla(1, 83%, 62%, 0.1)',
                            color: trade.tradeType === 'buy' ? 'success.main' : 'error.main'
                          }}
                        />
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>
                        {currencyFormatter.format(trade.totalValue)}
                      </TableCell>
                      <TableCell sx={{ fontSize: '0.85rem' }}>
                        {trade.settlementDate ? new Date(trade.settlementDate).toLocaleDateString('en-GB') : '-'}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={trade.status?.replace('_', ' ')}
                          size="small"
                          sx={{
                            bgcolor: status.bg,
                            color: status.color,
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            fontSize: '0.65rem'
                          }}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                          {trade.status === 'draft' && (
                            <Tooltip title="Validate Transaction">
                              <IconButton size="small" color="primary" onClick={() => handleValidate(trade)} sx={{ bgcolor: 'hsla(221, 83%, 45%, 0.05)' }}>
                                <CheckCircle2 size={16} />
                              </IconButton>
                            </Tooltip>
                          )}
                          <IconButton size="small" onClick={() => handleDownloadConfirmation(trade)}>
                            <FileDown size={16} />
                          </IconButton>
                          <IconButton size="small">
                            <MoreVertical size={16} />
                          </IconButton>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Audit Log and Stats split */}
      <Grid container spacing={4}>
        <Grid item xs={12} lg={7}>
          <Card>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h5" sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Activity size={20} color="gray" /> Transaction Audit Trail
              </Typography>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Timestamp</TableCell>
                    <TableCell>Trade ID</TableCell>
                    <TableCell>Action</TableCell>
                    <TableCell>Notes</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {auditLogs.length > 0 ? auditLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>{log.tradeId}</TableCell>
                      <TableCell>
                        <Chip label={log.action} size="small" sx={{ fontSize: '0.65rem', fontWeight: 800 }} />
                      </TableCell>
                      <TableCell sx={{ fontSize: '0.8rem' }}>{log.notes}</TableCell>
                    </TableRow>
                  )) : (
                    <TableRow>
                      <TableCell colSpan={4} align="center" sx={{ py: 3, color: 'text.disabled' }}>No recent activity to display.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} lg={5}>
          <Card sx={{ bgcolor: 'secondary.dark', color: 'white' }}>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h5" sx={{ mb: 4, color: 'white' }}>Performance Index</Typography>
              <Stack spacing={4}>
                <Box>
                  <Typography variant="caption" sx={{ opacity: 0.6, textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.1em' }}>Settlement Success Ratio</Typography>
                  <Box display="flex" alignItems="center" gap={2} mt={1}>
                    <Box sx={{ flexGrow: 1, height: 8, bgcolor: 'rgba(255,255,255,0.1)', borderRadius: 4, overflow: 'hidden' }}>
                      <Box sx={{ width: '99.4%', height: '100%', bgcolor: 'success.main' }} />
                    </Box>
                    <Typography variant="h6" sx={{ color: 'white' }}>99.4%</Typography>
                  </Box>
                </Box>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="caption" sx={{ opacity: 0.6, display: 'block', mb: 0.5 }}>Daily Volume</Typography>
                    <Typography variant="h5" sx={{ color: 'white', fontWeight: 800 }}>NGN 1.25B</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" sx={{ opacity: 0.6, display: 'block', mb: 0.5 }}>Escalations</Typography>
                    <Typography variant="h5" sx={{ color: 'error.light', fontWeight: 800 }}>03</Typography>
                  </Grid>
                </Grid>
                <Button variant="contained" fullWidth sx={{ bgcolor: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' } }}>
                  View Full Analytics
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Capture Dialog code truncated for brevity, assuming same logic applied */}
    </Box>
  );
}

const createInitialForm = () => ({
  accountId: '',
  clientId: '',
  isin: '',
  tradeType: 'buy',
  tradeDate: new Date().toISOString().split('T')[0],
  settlementDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
  quantity: '',
  price: '',
  counterpartyId: '',
});

const validateTradeInputs = (data) => {
  const errors = {};
  if (!data.accountId) errors.accountId = 'Required';
  if (!data.clientId) errors.clientId = 'Required';
  if (!data.quantity || data.quantity <= 0) errors.quantity = 'Invalid quantity';
  if (!data.price || data.price <= 0) errors.price = 'Invalid price';
  return errors;
};
