import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Divider,
} from '@mui/material';
import {
  Calculator,
  FileText,
  PiggyBank,
  TrendingUp,
  RefreshCw,
  ChevronRight,
  Zap,
  ShieldCheck,
  Activity,
  User,
  History
} from 'lucide-react';
import { generateMockCorporateActions } from '../../mocks/corporateActions';

const TAX_RATES = { equity: 0.1, bond: 0.075, commodity: 0.08, derivative: 0.12, alternative: 0.09, default: 0.1 };
const CLIENTS = ['Zenith Pensions', 'Unity Insurance', 'Sterling Asset', 'Nova Capital', 'FSDH Treasury Desk'];

export default function IncomeTaxProcessing() {
  const [incomeEvents, setIncomeEvents] = useState([]);
  const [glPostings, setGlPostings] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [reconciliation, setReconciliation] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = () => {
    setLoading(true);
    const corpActions = generateMockCorporateActions(10);
    const incomes = buildIncomeEvents(corpActions);
    setIncomeEvents(incomes);
    setGlPostings(buildGlPostings(incomes));
    setReconciliation(buildMonthlyReconciliation(incomes));
    setLoading(false);
  };

  useEffect(() => {
    const timer = setTimeout(fetchData, 800);
    return () => clearTimeout(timer);
  }, []);

  const stats = useMemo(() => incomeEvents.reduce((acc, event) => {
    acc.gross += event.grossIncome;
    acc.tax += event.taxAmount;
    acc.net += event.netIncome;
    return acc;
  }, { gross: 0, tax: 0, net: 0 }), [incomeEvents]);

  const handleAdjustment = (event) => {
    const delta = (Math.random() * 5000 - 2500);
    setIncomeEvents(prev => prev.map(item => item.id === event.id ? { ...item, grossIncome: item.grossIncome + delta, netIncome: item.netIncome + delta, adjusted: true } : item));
    setAuditLogs(prev => [{ id: randomId('AUD'), action: 'ADJUSTMENT', reference: event.id, notes: `Manual correction: ₦${Math.abs(delta).toLocaleString()}`, timestamp: new Date() }, ...prev].slice(0, 8));
  };

  if (loading && incomeEvents.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Stack spacing={2} alignItems="center">
          <CircularProgress size={32} thickness={5} sx={{ color: '#013399' }} />
          <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.secondary', letterSpacing: '0.05em' }}>CALIBRATING TAX ENGINE...</Typography>
        </Stack>
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', md: 'flex-end' }} gap={3} mb={4}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.02em' }}>
            Income & Tax Lifecycle
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
            Unified processing of corporate action proceeds, statutory tax deductions, and automated GL bridge.
          </Typography>
        </Box>
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            onClick={fetchData}
            startIcon={<RefreshCw size={18} className={loading ? 'animate-spin' : ''} />}
            sx={{ height: 44, borderRadius: 2, fontWeight: 700, px: 3 }}
          >
            SYNC INCOME
          </Button>
          <Button
            variant="contained"
            startIcon={<FileText size={18} />}
            sx={{ height: 44, borderRadius: 2, fontWeight: 800, px: 3 }}
          >
            MONTHLY TIE-OUT
          </Button>
        </Stack>
      </Box>

      <Grid container spacing={3} mb={5}>
        <StatItem label="Gross Proceeds" value={stats.gross} suffix="ACCRUED" color="#013399" icon={TrendingUp} />
        <StatItem label="Statutory WHT" value={stats.tax} suffix="RESERVED" color="#F9B233" icon={Calculator} />
        <StatItem label="Remittable Net" value={stats.net} suffix="LIQUID" color="#2e7d32" icon={PiggyBank} />
      </Grid>

      <Grid container spacing={4}>
        <Grid item xs={12} lg={8}>
          <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3, mb: 4 }}>
            <CardContent sx={{ p: 0 }}>
              <Box sx={{ p: 3 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, textTransform: 'uppercase', color: 'text.secondary' }}>Derived Income Events</Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>Proceeds generated from validated corporate action mandates.</Typography>
              </Box>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'rgba(0,0,0,0.015)' }}>
                      <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem' }}>CLIENT / PRINCIPAL</TableCell>
                      <TableCell align="right" sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem' }}>GROSS (₦)</TableCell>
                      <TableCell align="right" sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem' }}>TAX (WHT)</TableCell>
                      <TableCell align="right" sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem' }}>NET AMNT</TableCell>
                      <TableCell align="right" sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem' }}>RECON</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {incomeEvents.map(event => (
                      <TableRow key={event.id} hover>
                        <TableCell sx={{ py: 2 }}>
                          <Typography variant="body2" sx={{ fontWeight: 800 }}>{event.clientName}</Typography>
                          <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>{event.instrument}</Typography>
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700, fontFamily: 'var(--font-mono)' }}>{event.grossIncome.toLocaleString(undefined, { minimumFractionDigits: 2 })}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700, fontFamily: 'var(--font-mono)', color: '#F9B233' }}>{event.taxAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 800, fontFamily: 'var(--font-mono)', color: '#2e7d32' }}>{event.netIncome.toLocaleString(undefined, { minimumFractionDigits: 2 })}</TableCell>
                        <TableCell align="right">
                          <Button size="small" variant="outlined" onClick={() => handleAdjustment(event)} sx={{ fontSize: '0.65rem', fontWeight: 800, borderRadius: 1.5 }}>ADJUST</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>

          <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3 }}>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 3, textTransform: 'uppercase', color: 'text.secondary' }}>Tax Settlement Previews</Typography>
              <Grid container spacing={3}>
                {incomeEvents.slice(0, 3).map(event => (
                  <Grid item xs={12} key={event.id}>
                    <Box sx={{ p: 2.5, borderRadius: 3, border: '1px solid rgba(0,0,0,0.05)', bgcolor: 'rgba(0,0,0,0.01)' }}>
                      <Box display="flex" justifyContent="space-between" mb={2}>
                        <Typography variant="body2" sx={{ fontWeight: 800 }}>{event.clientName}</Typography>
                        <Chip label={event.corporateActionId} size="small" sx={{ fontWeight: 900, bgcolor: 'rgba(1, 51, 153, 0.1)', color: '#013399' }} />
                      </Box>
                      <Stack direction="row" justifyContent="space-between">
                        <Box>
                          <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>PAYMENT DATE</Typography>
                          <Typography variant="body2" sx={{ fontWeight: 800 }}>{new Date(event.paymentDate).toLocaleDateString()}</Typography>
                        </Box>
                        <Box textAlign="right">
                          <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>VALUE REMITTED</Typography>
                          <Typography variant="h6" sx={{ fontWeight: 800, color: '#2e7d32', fontFamily: 'var(--font-mono)' }}>₦{event.netIncome.toLocaleString()}</Typography>
                        </Box>
                      </Stack>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3, mb: 4 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 3, textTransform: 'uppercase', color: 'text.secondary' }}>GL Bridging Engine</Typography>
              <Stack spacing={2}>
                {glPostings.map(post => (
                  <Box key={post.id} sx={{ p: 2, borderRadius: 2, border: '1px solid rgba(0,0,0,0.08)', bgcolor: post.status === 'posted' ? 'rgba(46, 125, 50, 0.03)' : 'transparent' }}>
                    <Box display="flex" justifyContent="space-between" mb={1}>
                      <Typography variant="caption" sx={{ fontWeight: 800, fontFamily: 'var(--font-mono)' }}>{post.reference}</Typography>
                      <Chip label={post.status.toUpperCase()} size="small" sx={{ height: 16, fontSize: '0.6rem', fontWeight: 900, bgcolor: post.status === 'posted' ? 'rgba(46, 125, 50, 0.1)' : 'rgba(0,0,0,0.05)', color: post.status === 'posted' ? '#2e7d32' : 'inherit' }} />
                    </Box>
                    <Typography variant="body2" sx={{ fontWeight: 800, mb: 0.5 }}>₦{post.netAmount.toLocaleString()}</Typography>
                    <Typography variant="caption" sx={{ opacity: 0.7, fontWeight: 500 }}>Dr 3101 Income Rec / Cr 2205 Payable</Typography>
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>

          <Card sx={{ border: 'none', boxShadow: '0 4px 20px rgba(1, 51, 153, 0.1)', borderRadius: 3, mb: 4, bgcolor: '#013399', color: '#fff' }}>
            <CardContent sx={{ p: 3 }}>
              <Box display="flex" alignItems="center" gap={1.5} mb={3}>
                <ShieldCheck size={24} />
                <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>Audit Integrity Hub</Typography>
              </Box>
              <Stack spacing={2}>
                {auditLogs.map(log => (
                  <Box key={log.id} sx={{ p: 1.5, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.08)', borderLeft: '3px solid #F9B233' }}>
                    <Box display="flex" justifyContent="space-between" mb={0.5}>
                      <Typography variant="caption" sx={{ fontWeight: 900, color: '#F9B233' }}>{log.action}</Typography>
                      <Typography variant="caption" sx={{ opacity: 0.6 }}>{log.timestamp.toLocaleTimeString()}</Typography>
                    </Box>
                    <Typography variant="body2" sx={{ fontSize: '0.75rem', fontWeight: 600 }}>{log.notes}</Typography>
                  </Box>
                ))}
                {auditLogs.length === 0 && <Typography variant="caption" sx={{ opacity: 0.5, textAlign: 'center' }}>No log entries in current session.</Typography>}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

function StatItem({ label, value, suffix, color, icon: Icon }) {
  return (
    <Grid item xs={12} sm={4}>
      <Card className="hover-lift" sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Box display="flex" justifyContent="space-between" mb={2}>
            <Box sx={{ p: 1, borderRadius: 2, bgcolor: `${color}08`, display: 'flex' }}>
              <Icon size={20} color={color} />
            </Box>
            <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{suffix}</Typography>
          </Box>
          <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', mb: 0.5 }}>{label}</Typography>
          <Typography variant="h4" sx={{ fontWeight: 800, color: color, letterSpacing: '-0.02em' }}>₦{value.toLocaleString(undefined, { maximumFractionDigits: 0 })}</Typography>
        </CardContent>
      </Card>
    </Grid>
  );
}

function buildIncomeEvents(actions) {
  return actions.map((action, index) => {
    const gross = (120000 + Math.random() * 80000);
    const taxRate = TAX_RATES[action.assetType] ?? TAX_RATES.default;
    return {
      id: randomId('INC'),
      corporateActionId: action.actionId,
      clientName: CLIENTS[index % CLIENTS.length],
      instrument: action.title,
      grossIncome: gross,
      taxAmount: gross * taxRate,
      netIncome: gross * (1 - taxRate),
      paymentDate: action.paymentDate,
    };
  });
}

function buildGlPostings(events) {
  return events.slice(0, 4).map(e => ({ id: randomId('GL'), reference: `GL-${e.corporateActionId}`, netAmount: e.netIncome, status: Math.random() > 0.5 ? 'posted' : 'pending' }));
}

function buildMonthlyReconciliation(events) {
  const gross = events.reduce((s, e) => s + e.grossIncome, 0);
  return { month: 'March 2026', grossTotal: gross, glBalance: gross - 1200, status: 'balanced' };
}

function randomId(prefix) { return `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`; }
