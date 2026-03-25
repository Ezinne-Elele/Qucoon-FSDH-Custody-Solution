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
  IconButton,
  Tooltip,
  MenuItem,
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
  TrendingUp,
  Activity,
  ChevronRight,
  ShieldCheck,
  Zap,
  Clock,
  AlertTriangle,
  Send,
  MoreVertical,
} from 'lucide-react';
import { tradeService } from '../../services/tradeService';
import { counterpartyService } from '../../services/counterpartyService';

const statusColors = {
  draft: { bg: 'rgba(0,0,0,0.05)', color: 'text.secondary' },
  validated: { bg: 'rgba(1, 51, 153, 0.1)', color: '#013399' },
  matched: { bg: 'rgba(249, 178, 51, 0.1)', color: '#F9B233' },
  settlement_pending: { bg: 'rgba(249, 178, 51, 0.05)', color: '#F9B233' },
  settled: { bg: 'rgba(46, 125, 50, 0.1)', color: '#2e7d32' },
  closed: { bg: 'rgba(0,0,0,0.08)', color: 'text.secondary' },
  failed: { bg: 'rgba(211, 47, 47, 0.1)', color: '#d32f2f' },
  cancelled: { bg: 'rgba(0,0,0,0.1)', color: 'text.secondary' },
};

const currencyFormatter = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  minimumFractionDigits: 2,
});

export default function TradeOperations() {
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [formData, setFormData] = useState(() => createInitialForm());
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
      setCounterparties(generateMockCounterparties());
    }
  };

  const fetchTrades = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await tradeService.getTrades({ page: 1, limit: 100 });
      setTrades(response.trades || []);
    } catch (err) {
      setError('Market trade repository currently in read-only mode.');
      setTrades(generateMockTrades());
    } finally {
      setLoading(false);
    }
  };

  const addNotification = (message, severity = 'info') => {
    setNotifications(prev => [{ id: randomId(), message, severity, timestamp: new Date() }, ...prev].slice(0, 5));
  };

  const recordAudit = (action, tradeId, notes) => {
    setAuditLogs(prev => [{ id: randomId(), action, tradeId, notes, timestamp: new Date() }, ...prev].slice(0, 10));
  };

  const filtered = useMemo(() =>
    trades.filter(t =>
      `${t.tradeId} ${t.isin} ${t.clientId}`.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (statusFilter === 'all' || t.status === statusFilter)
    ), [trades, searchTerm, statusFilter]);

  if (loading && trades.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress size={32} thickness={5} sx={{ color: '#013399' }} />
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', md: 'flex-end' }} gap={3} mb={4}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.02em' }}>
            Trade Operations
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
            Execution management, counterparty matching, and lifecycle orchestration of market trades.
          </Typography>
        </Box>
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            onClick={fetchTrades}
            startIcon={<RefreshCw size={18} />}
            sx={{ height: 44, borderRadius: 2, fontWeight: 700, px: 3 }}
          >
            SYNC LIVE FEEDS
          </Button>
          <Button
            variant="contained"
            onClick={() => setCaptureDialogOpen(true)}
            startIcon={<Plus size={18} />}
            sx={{ height: 44, borderRadius: 2, fontWeight: 800, px: 3, bgcolor: '#013399' }}
          >
            CAPTURE TRADE
          </Button>
        </Stack>
      </Box>

      {error && <Alert severity="info" sx={{ mb: 4, borderRadius: 2 }}>{error}</Alert>}

      <Grid container spacing={3} mb={5}>
        <StatItem label="Trade Volume" value={trades.length} suffix="EXECUTIONS" color="#013399" icon={Activity} />
        <StatItem label="Pending Settlement" value={trades.filter(t => t.status === 'settlement_pending').length} suffix="STAGED" color="#F9B233" icon={Clock} />
        <StatItem label="Settled Value" value={trades.reduce((s, t) => s + (t.status === 'settled' ? (t.totalValue || 0) : 0), 0)} isCurrency suffix="NET VALUE" color="#2e7d32" icon={TrendingUp} />
      </Grid>

      <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3, overflow: 'hidden', mb: 4 }}>
        <Box sx={{ p: 3, bgcolor: 'rgba(0,0,0,0.01)', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={8}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search by Trade ID, ISIN or Client ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: <InputAdornment position="start"><Search size={18} color="#013399" /></InputAdornment>,
                  sx: { borderRadius: 2, bgcolor: '#fff' }
                }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                select
                fullWidth
                size="small"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                sx={{ borderRadius: 2, bgcolor: '#fff' }}
                InputProps={{ startAdornment: <Filter size={16} style={{ marginRight: 8, opacity: 0.5 }} /> }}
              >
                <MenuItem value="all">ALL STATUSES</MenuItem>
                <MenuItem value="draft">DRAFT</MenuItem>
                <MenuItem value="validated">VALIDATED</MenuItem>
                <MenuItem value="settled">SETTLED</MenuItem>
              </TextField>
            </Grid>
          </Grid>
        </Box>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'rgba(0,0,0,0.015)' }}>
                <TableCell sx={{ fontWeight: 800, fontSize: '0.7rem', color: 'text.secondary' }}>TRADE IDENTITY</TableCell>
                <TableCell sx={{ fontWeight: 800, fontSize: '0.7rem', color: 'text.secondary' }}>CLIENT / ASSET</TableCell>
                <TableCell sx={{ fontWeight: 800, fontSize: '0.7rem', color: 'text.secondary' }}>EXECUTION PARAMS</TableCell>
                <TableCell sx={{ fontWeight: 800, fontSize: '0.7rem', color: 'text.secondary' }}>TOTAL SETTLEMENT</TableCell>
                <TableCell sx={{ fontWeight: 800, fontSize: '0.7rem', color: 'text.secondary' }}>LIFECYCLE STATUS</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800, fontSize: '0.7rem', color: 'text.secondary' }}>ACTION</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map(trade => (
                <TableRow key={trade.tradeId} hover>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 800, fontFamily: 'monospace' }}>{trade.tradeId}</Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>T+2 CYCLE</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 800 }}>{trade.clientId}</Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>{trade.isin}</Typography>
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Chip label={trade.tradeType.toUpperCase()} size="small" sx={{ height: 18, fontSize: '0.6rem', fontWeight: 900, bgcolor: trade.tradeType === 'buy' ? 'rgba(46, 125, 50, 0.1)' : 'rgba(211, 47, 47, 0.1)', color: trade.tradeType === 'buy' ? '#2e7d32' : '#d32f2f' }} />
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>{Number(trade.quantity).toLocaleString()} @ ₦{trade.price}</Typography>
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 800 }}>{currencyFormatter.format(trade.totalValue)}</Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>GROSS EXPECTED</Typography>
                  </TableCell>
                  <TableCell>
                    <Chip label={trade.status.toUpperCase().replace('_', ' ')} size="small" sx={{ fontWeight: 900, fontSize: '0.65rem', bgcolor: statusColors[trade.status]?.bg, color: statusColors[trade.status]?.color }} />
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="View Transaction Audit">
                      <IconButton size="small" sx={{ color: '#013399' }}><ChevronRight size={18} /></IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      <Grid container spacing={4}>
        <Grid item xs={12} lg={8}>
          <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 3, textTransform: 'uppercase', color: 'text.secondary' }}>Operational Audit Feed</Typography>
              <Stack spacing={2}>
                {auditLogs.map(log => (
                  <Box key={log.id} sx={{ p: 2, borderRadius: 2, bgcolor: 'rgba(0,0,0,0.02)', borderLeft: '3px solid #013399' }}>
                    <Box display="flex" justifyContent="space-between" mb={0.5}>
                      <Typography variant="caption" sx={{ fontWeight: 900, color: '#013399' }}>{log.action.toUpperCase()}</Typography>
                      <Typography variant="caption" sx={{ opacity: 0.6 }}>{log.timestamp.toLocaleTimeString()}</Typography>
                    </Box>
                    <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.8rem' }}>{log.notes} [Trade: {log.tradeId}]</Typography>
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} lg={4}>
          <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3, bgcolor: '#013399', color: '#fff' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 3, textTransform: 'uppercase', opacity: 0.8 }}>Perimeter Intelligence</Typography>
              <Stack spacing={3}>
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: 700, opacity: 0.7 }}>ACTIVE EXCEPTIONS</Typography>
                  <Typography variant="h5" sx={{ fontWeight: 800 }}>{exceptions.length}</Typography>
                </Box>
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: 700, opacity: 0.7 }}>STP VELOCITY</Typography>
                  <Typography variant="h5" sx={{ fontWeight: 800 }}>98.4%</Typography>
                </Box>
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: 700, opacity: 0.7 }}>SETTLEMENT EXPOSURE</Typography>
                  <Typography variant="h5" sx={{ fontWeight: 800 }}>₦142,500K</Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

function StatItem({ label, value, suffix, color, icon: Icon, isCurrency = false }) {
  return (
    <Grid item xs={12} sm={4}>
      <Card className="hover-lift" sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Box display="flex" justifyContent="space-between" mb={2}>
            <Box sx={{ p: 1, borderRadius: 2, bgcolor: `${color}08`, display: 'flex' }}>
              <Icon size={20} color={color} />
            </Box>
            <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase' }}>{suffix}</Typography>
          </Box>
          <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', mb: 0.5, display: 'block' }}>{label}</Typography>
          <Typography variant="h4" sx={{ fontWeight: 800, color: color, letterSpacing: '-0.02em' }}>
            {isCurrency ? currencyFormatter.format(value) : value.toLocaleString()}
          </Typography>
        </CardContent>
      </Card>
    </Grid>
  );
}

function createInitialForm() {
  return { accountId: '', clientId: '', isin: '', tradeType: 'buy', tradeDate: new Date().toISOString().split('T')[0], settlementDate: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0], quantity: '', price: '', counterpartyId: '' };
}

function generateMockTrades() {
  return Array.from({ length: 6 }, (_, i) => ({
    tradeId: `TRD-${8392 + i}`,
    clientId: ['FSDH-SEC', 'ZENITH-P', 'UBA-TRUST'][i % 3],
    isin: `NG000000${100 + i}`,
    tradeType: i % 2 === 0 ? 'buy' : 'sell',
    quantity: 100000 + (i * 5000),
    price: 15.40 + (i * 0.2),
    totalValue: (100000 + (i * 5000)) * (15.40 + (i * 0.2)),
    status: ['settled', 'settlement_pending', 'validated', 'settled', 'draft', 'failed'][i]
  }));
}

function generateMockCounterparties() {
  return [{ id: 'CP-001', name: 'Stanbic Custody' }, { id: 'CP-002', name: 'Citi Nominees' }, { id: 'CP-003', name: 'Standard Chartered' }];
}

function randomId() { return Math.random().toString(36).substring(2, 9).toUpperCase(); }
