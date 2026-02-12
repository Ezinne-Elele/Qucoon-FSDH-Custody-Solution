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
  Paper,
  IconButton,
  Avatar,
} from '@mui/material';
import {
  Calculator,
  FileText,
  PiggyBank,
  TrendingUp,
  ArrowRight,
  Database,
  History,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { generateMockCorporateActions } from '../../mocks/corporateActions';

const TAX_RATES = {
  equity: 0.1,
  bond: 0.075,
  commodity: 0.08,
  derivative: 0.12,
  alternative: 0.09,
  default: 0.1,
};

const CLIENTS = ['Zenith Pensions', 'Unity Insurance', 'Sterling Asset', 'Nova Capital', 'FSDH Treasury Desk'];

const StatCard = ({ title, value, icon, color = 'primary' }) => (
  <Card sx={{ height: '100%' }}>
    <CardContent sx={{ p: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: `${color}.main`,
            color: 'white',
          }}
        >
          {React.cloneElement(icon, { size: 20 })}
        </Box>
      </Box>
      <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600, mb: 0.5, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.025em' }}>
        {title}
      </Typography>
      <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary' }}>
        {value}
      </Typography>
    </CardContent>
  </Card>
);

export default function IncomeTaxProcessing() {
  const [incomeEvents, setIncomeEvents] = useState([]);
  const [glPostings, setGlPostings] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [reconciliation, setReconciliation] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      const corpActions = generateMockCorporateActions(10);
      const incomes = buildIncomeEvents(corpActions);
      setIncomeEvents(incomes);
      setGlPostings(buildGlPostings(incomes));
      setReconciliation(buildMonthlyReconciliation(incomes));
      setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const stats = useMemo(() => {
    return incomeEvents.reduce(
      (acc, event) => {
        acc.gross += event.grossIncome;
        acc.tax += event.taxAmount;
        acc.net += event.netIncome;
        return acc;
      },
      { gross: 0, tax: 0, net: 0 }
    );
  }, [incomeEvents]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress thickness={3} />
      </Box>
    );
  }

  return (
    <Box sx={{ animation: 'fadeIn 0.6s ease-out' }}>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant="h4" sx={{ mb: 0.5 }}>Tax & Remittance Ledger</Typography>
          <Typography variant="body2">Merchant Bank Income Derivation • Compliance Repository</Typography>
        </Box>
        <Stack direction="row" spacing={1.5}>
          <Button variant="outlined" startIcon={<Calculator size={14} />} size="small">Audit Period</Button>
          <Button variant="contained" endIcon={<ArrowRight size={18} />} size="small">Finalize Submissions</Button>
        </Stack>
      </Box>

      <Grid container spacing={3} mb={6}>
        <Grid item xs={12} md={4}>
          <StatCard title="Accumulated Gross" value={`₦${formatCurrency(stats.gross)}`} icon={<TrendingUp size={22} />} color="primary" />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard title="Total Tax Provision" value={`₦${formatCurrency(stats.tax)}`} icon={<Calculator size={22} />} color="warning" />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard title="Net Distributable" value={`₦${formatCurrency(stats.net)}`} icon={<PiggyBank size={22} />} color="success" />
        </Grid>
      </Grid>

      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent sx={{ p: 4 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
                <Typography variant="h4" sx={{ fontWeight: 800 }}>Income Recognition</Typography>
                <Chip label="Real-time Extraction" variant="outlined" size="small" sx={{ fontWeight: 800 }} />
              </Box>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Client Entity</TableCell>
                      <TableCell>Asset Source</TableCell>
                      <TableCell align="right">Gross Distribution</TableCell>
                      <TableCell align="right">WHT (Tax)</TableCell>
                      <TableCell align="right">Final Net</TableCell>
                      <TableCell align="right">Operations</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {incomeEvents.map((event) => (
                      <TableRow key={event.id} hover>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>{event.clientName}</Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{event.instrument}</Typography>
                          <Typography variant="caption" sx={{ color: 'text.disabled' }}>{event.assetType.toUpperCase()}</Typography>
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>₦{formatCurrency(event.grossIncome)}</TableCell>
                        <TableCell align="right" sx={{ color: 'warning.main', fontWeight: 700 }}>₦{formatCurrency(event.taxAmount)}</TableCell>
                        <TableCell align="right" sx={{ color: 'success.main', fontWeight: 800 }}>₦{formatCurrency(event.netIncome)}</TableCell>
                        <TableCell align="right">
                          <Button size="small" variant="text" sx={{ fontWeight: 800 }}>Adjust</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Stack spacing={4}>
            <Card sx={{ bgcolor: 'secondary.main', color: 'white' }}>
              <CardContent sx={{ p: 3 }}>
                <Box display="flex" alignItems="center" gap={1.5} mb={2}>
                  <Database size={24} />
                  <Typography variant="h5" sx={{ fontWeight: 800 }}>GL Synchronization</Typography>
                </Box>
                <Stack spacing={2}>
                  {glPostings.slice(0, 3).map(p => (
                    <Box key={p.id} sx={{ p: 2, bgcolor: 'rgba(255,255,255,0.1)', borderRadius: 2 }}>
                      <Box display="flex" justifyContent="space-between" mb={0.5}>
                        <Typography variant="caption" sx={{ fontWeight: 800 }}>{p.reference}</Typography>
                        <Typography variant="caption" sx={{ bgcolor: 'success.main', px: 1, borderRadius: 1 }}>{p.status.toUpperCase()}</Typography>
                      </Box>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>₦{formatCurrency(p.netAmount)}</Typography>
                    </Box>
                  ))}
                </Stack>
              </CardContent>
            </Card>

            <Card>
              <CardContent sx={{ p: 3 }}>
                <Box display="flex" alignItems="center" gap={1.5} mb={3}>
                  <History size={20} color="gray" />
                  <Typography variant="h5" sx={{ fontWeight: 800 }}>Tax Audit Trail</Typography>
                </Box>
                <Stack spacing={2}>
                  <Box sx={{ p: 2, borderLeft: '4px solid', borderColor: 'success.main', bgcolor: 'background.default' }}>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>Remittance Confirmed</Typography>
                    <Typography variant="caption" color="text.secondary">FIRS Direct API Sync • 14:20</Typography>
                  </Box>
                  <Box sx={{ p: 2, borderLeft: '4px solid', borderColor: 'warning.main', bgcolor: 'background.default' }}>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>Variance Detected</Typography>
                    <Typography variant="caption" color="text.secondary">GL Reconciliation Gap • 11:05</Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
}

function buildIncomeEvents(actions) {
  return actions.map((action, index) => {
    const clientName = CLIENTS[index % CLIENTS.length];
    const taxRate = TAX_RATES[action.assetType] ?? TAX_RATES.default;
    const gross = 120000 + (Math.random() * 80000);
    const taxAmount = gross * taxRate;
    return {
      id: `INC-${index}`,
      clientName,
      instrument: action.title,
      assetType: action.assetType || 'equity',
      grossIncome: gross,
      taxAmount,
      netIncome: gross - taxAmount,
      taxRate,
      paymentDate: new Date(),
    };
  });
}

function buildGlPostings(events) {
  return events.slice(0, 6).map((event, i) => ({
    id: `GL-${i}`,
    reference: `TXN-${2000 + i}`,
    netAmount: event.netIncome,
    status: i % 2 === 0 ? 'posted' : 'pending',
  }));
}

function buildMonthlyReconciliation(events) {
  return { month: 'October 2024', status: 'balanced' };
}

function formatCurrency(v) {
  return v.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
