import React, { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
  IconButton,
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
} from '@mui/material';
import {
  Calculator,
  DollarSign,
  Mail,
  Receipt,
  ShieldCheck,
  Upload,
  RefreshCw,
  ChevronRight,
  FileText,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Settings
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const PRODUCTS = ['Custody', 'Securities Lending', 'FX Settlement', 'Corporate Actions'];
const CLIENTS = ['Zenith Pensions', 'Unity Insurance', 'Nova Capital', 'Sterling Asset'];

export default function Billing() {
  const { user } = useAuth();
  const canApprove = ['admin'].includes(user?.role);

  const [templates, setTemplates] = useState(seedTemplates());
  const [formState, setFormState] = useState(getInitialTemplate());
  const [calculations, setCalculations] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [glMatches, setGlMatches] = useState(seedGlMatches());
  const [adjustments, setAdjustments] = useState([]);
  const [adjustmentForm, setAdjustmentForm] = useState({ invoiceId: '', amount: '', reason: '' });
  const [overrideQueue, setOverrideQueue] = useState([]);

  const stats = useMemo(() => {
    const totalFees = calculations.reduce((sum, calc) => sum + calc.totalFee, 0);
    const pendingInvoices = invoices.filter((inv) => inv.status !== 'paid').length;
    return { templates: templates.length, totalFees, pendingInvoices };
  }, [templates, calculations, invoices]);

  const handleComputeFees = () => {
    setCalculations(CLIENTS.map(client => {
      const template = templates.find(t => t.client === client) || templates[0];
      const baseAssets = 1500000000 + Math.random() * 500000000;
      const baseFee = (baseAssets * (template.basisPoints || 10)) / 10000;
      return { id: randomId('FEE'), client, product: template.product, assetBase: baseAssets, baseFee, totalFee: baseFee + (template.flatFee || 0) };
    }));
  };

  const handleGenerateInvoices = () => {
    setInvoices(calculations.map(calc => ({ invoiceId: randomId('INV'), client: calc.client, product: calc.product, amount: calc.totalFee, status: 'draft', emailed: false })));
  };

  const handleSendInvoice = (id) => {
    setInvoices(prev => prev.map(inv => inv.invoiceId === id ? { ...inv, emailed: true, status: 'sent' } : inv));
  };

  const handleAddAdjustment = () => {
    const amount = Number(adjustmentForm.amount || 0);
    const entry = { id: randomId('ADJ'), ...adjustmentForm, amount, createdAt: new Date(), status: amount > 100000 ? 'awaiting_approval' : 'applied' };
    setAdjustments(prev => [entry, ...prev]);
    if (amount > 100000) {
      setOverrideQueue(prev => [...prev, { ...entry, id: randomId('OVR'), requestedBy: user?.firstName || 'Ops', status: 'pending' }]);
    }
    setAdjustmentForm({ invoiceId: '', amount: '', reason: '' });
  };

  const handleOverrideDecision = (id, decision) => {
    setOverrideQueue(prev => prev.map(ovr => ovr.id === id ? { ...ovr, status: decision } : ovr));
    setAdjustments(prev => prev.map(adj => adj.id === id.replace('OVR', 'ADJ') ? { ...adj, status: decision === 'approved' ? 'applied' : 'rejected' } : adj));
  };

  return (
    <Box>
      <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', md: 'flex-end' }} gap={3} mb={4}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.02em' }}>
            Fee Billing & Revenue
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
            Automated mandate-based billing, GL synchronization, and supervisor override control.
          </Typography>
        </Box>
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            onClick={handleComputeFees}
            startIcon={<Calculator size={18} />}
            sx={{ height: 44, borderRadius: 2, fontWeight: 700, px: 3 }}
          >
            COMPUTE FEES
          </Button>
          <Button
            variant="contained"
            onClick={handleGenerateInvoices}
            startIcon={<DollarSign size={18} />}
            sx={{ height: 44, borderRadius: 2, fontWeight: 800, px: 3 }}
          >
            GENERATE INVOICES
          </Button>
        </Stack>
      </Box>

      <Grid container spacing={3} mb={5}>
        <StatItem label="Mandate Templates" value={stats.templates} suffix="ACTIVE" color="#013399" icon={Settings} />
        <StatItem label="Accrued Revenue" value={stats.totalFees} isCurrency suffix="CALCULATED" color="#2e7d32" icon={TrendingUp} />
        <StatItem label="Pending Invoices" value={stats.pendingInvoices} suffix="DRAFT" color="#F9B233" icon={Receipt} />
      </Grid>

      <Grid container spacing={4} mb={4}>
        <Grid item xs={12} lg={4}>
          <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3, height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 3, textTransform: 'uppercase', color: 'text.secondary', letterSpacing: '0.05em' }}>Revenue Mandates</Typography>
              <Stack spacing={2.5}>
                <FormControl fullWidth>
                  <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block' }}>TARGET INSTITUTION</Typography>
                  <Select value={formState.client} onChange={e => setFormState({ ...formState, client: e.target.value })} sx={{ borderRadius: 2 }}>
                    {CLIENTS.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                  </Select>
                </FormControl>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block' }}>BASIS POINTS</Typography>
                    <TextField fullWidth type="number" value={formState.basisPoints} onChange={e => setFormState({ ...formState, basisPoints: e.target.value })} InputProps={{ sx: { borderRadius: 2 } }} />
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block' }}>FLAT FEE (₦)</Typography>
                    <TextField fullWidth type="number" value={formState.flatFee} onChange={e => setFormState({ ...formState, flatFee: e.target.value })} InputProps={{ sx: { borderRadius: 2 } }} />
                  </Grid>
                </Grid>
                <Button variant="contained" fullWidth sx={{ borderRadius: 2, height: 44, fontWeight: 800 }}>SAVE BILLING MANDATE</Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={8}>
          <TableCard
            title="Institutional Billing Profiles"
            columns={['Client', 'Product', 'bps', 'Flat Fee']}
            rows={templates.map(t => [
              <Typography variant="body2" sx={{ fontWeight: 800 }} key={t.id}>{t.client}</Typography>,
              t.product,
              <Typography variant="body2" sx={{ fontWeight: 700, fontFamily: 'var(--font-mono)' }} key={t.id}>{t.basisPoints} bps</Typography>,
              <Typography variant="body2" sx={{ fontWeight: 800, fontFamily: 'var(--font-mono)' }} key={t.id}>₦{t.flatFee.toLocaleString()}</Typography>
            ])}
          />
        </Grid>
      </Grid>

      <Grid container spacing={4} mb={4}>
        <Grid item xs={12} lg={6}>
          <TableCard
            title="Computation Engine Preview"
            columns={['Client', 'AUM (₦)', 'Computed Fee']}
            rows={calculations.map(c => [
              <Typography variant="body2" sx={{ fontWeight: 800 }} key={c.id}>{c.client}</Typography>,
              <Typography variant="caption" sx={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }} key={c.id}>{c.assetBase.toLocaleString(undefined, { maximumFractionDigits: 0 })}</Typography>,
              <Typography variant="body2" sx={{ fontWeight: 800, fontFamily: 'var(--font-mono)', color: '#2e7d32' }} key={c.id}>₦{c.totalFee.toLocaleString(undefined, { maximumFractionDigits: 0 })}</Typography>
            ])}
            emptyText="Execute Computation to stage fees."
          />
        </Grid>
        <Grid item xs={12} lg={6}>
          <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3, height: '100%' }}>
            <CardContent sx={{ p: 0 }}>
              <Box sx={{ p: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, textTransform: 'uppercase', color: 'text.secondary' }}>Batch Invoice Pipeline</Typography>
                <Chip label={`${invoices.length} DRAFTS`} size="small" sx={{ fontWeight: 800, border: '1px solid rgba(0,0,0,0.1)' }} />
              </Box>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'rgba(0,0,0,0.015)' }}>
                      <TableCell sx={{ fontWeight: 700, fontSize: '0.65rem' }}>INVOICE</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.65rem' }}>AMOUNT</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.65rem' }}>ACTION</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {invoices.length === 0 ? (
                      <TableRow><TableCell colSpan={3} align="center" sx={{ py: 4, opacity: 0.5 }}>Pipeline clear.</TableCell></TableRow>
                    ) : (
                      invoices.map(inv => (
                        <TableRow key={inv.invoiceId} hover>
                          <TableCell sx={{ py: 1.5 }}>
                            <Typography variant="body2" sx={{ fontWeight: 800 }}>{inv.invoiceId}</Typography>
                            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>{inv.client}</Typography>
                          </TableCell>
                          <TableCell align="right" sx={{ py: 1.5, fontWeight: 800, fontFamily: 'var(--font-mono)' }}>₦{inv.amount.toLocaleString(undefined, { maximumFractionDigits: 0 })}</TableCell>
                          <TableCell align="right" sx={{ py: 1.5 }}>
                            <Button size="small" variant="outlined" onClick={() => handleSendInvoice(inv.invoiceId)} disabled={inv.emailed} sx={{ fontWeight: 800, borderRadius: 1.5, fontSize: '0.65rem' }}>
                              {inv.emailed ? 'SENT' : 'DISPATCH'}
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={4} mb={4}>
        <Grid item xs={12} lg={6}>
          <TableCard
            title="Ledger (GL) Reconciliation"
            columns={['Entry ID', 'GL Pool', 'Amount', 'Status']}
            rows={glMatches.map(g => [
              <Typography variant="caption" sx={{ fontWeight: 800, fontFamily: 'var(--font-mono)' }} key={g.id}>{g.invoiceId}</Typography>,
              g.account,
              <Typography variant="body2" sx={{ fontWeight: 800, fontFamily: 'var(--font-mono)' }} key={g.id}>₦{g.amount.toLocaleString()}</Typography>,
              <Chip label={g.status.toUpperCase()} size="small" sx={{ height: 18, fontSize: '0.6rem', fontWeight: 900, bgcolor: g.status === 'matched' ? 'rgba(46, 125, 50, 0.1)' : 'rgba(249, 178, 51, 0.1)', color: g.status === 'matched' ? '#2e7d32' : '#F9B233' }} key={g.id} />
            ])}
          />
        </Grid>
        <Grid item xs={12} lg={6}>
          <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3, height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 3, textTransform: 'uppercase', color: 'text.secondary' }}>Revenue Adjustments</Typography>
              <Stack spacing={2} mb={4}>
                <Grid container spacing={2}>
                  <Grid item xs={4}>
                    <TextField fullWidth placeholder="INV-REF" value={adjustmentForm.invoiceId} onChange={e => setAdjustmentForm({ ...adjustmentForm, invoiceId: e.target.value })} />
                  </Grid>
                  <Grid item xs={4}>
                    <TextField fullWidth placeholder="₦0.00" value={adjustmentForm.amount} onChange={e => setAdjustmentForm({ ...adjustmentForm, amount: e.target.value })} />
                  </Grid>
                  <Grid item xs={4}>
                    <Button variant="outlined" fullWidth onClick={handleAddAdjustment} sx={{ height: '100%', borderRadius: 2, fontWeight: 800 }}>LOG ADJ</Button>
                  </Grid>
                </Grid>
              </Stack>
              <Stack spacing={1.5}>
                {adjustments.map(adj => (
                  <Box key={adj.id} sx={{ p: 2, borderRadius: 2, border: '1px solid rgba(0,0,0,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 800 }}>{adj.invoiceId} • {adj.reason || 'Manual Correction'}</Typography>
                      <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>Value: ₦{Number(adj.amount).toLocaleString()}</Typography>
                    </Box>
                    <Chip label={adj.status.toUpperCase()} size="small" sx={{ height: 18, fontSize: '0.6rem', fontWeight: 900, bgcolor: adj.status === 'applied' ? 'rgba(46, 125, 50, 0.1)' : 'rgba(1, 51, 153, 0.1)', color: adj.status === 'applied' ? '#2e7d32' : '#013399' }} />
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {overrideQueue.length > 0 && (
        <Card sx={{ border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', borderRadius: 3, mt: 4, bgcolor: '#013399', color: '#fff' }}>
          <CardContent sx={{ p: 4 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
              <Box display="flex" alignItems="center" gap={2}>
                <ShieldCheck size={28} />
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 800 }}>Supervisor Revenue Control</Typography>
                  <Typography variant="body2" sx={{ opacity: 0.8, fontWeight: 500 }}>High-value fee overrides requiring signatory authorization.</Typography>
                </Box>
              </Box>
              <Chip label={`${overrideQueue.filter(o => o.status === 'pending').length} PENDING`} sx={{ fontWeight: 900, bgcolor: '#F9B233', color: '#000' }} />
            </Box>
            <Stack spacing={2}>
              {overrideQueue.map(ovr => (
                <Box key={ovr.id} sx={{ p: 3, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>{ovr.invoiceId} • ₦{ovr.amount.toLocaleString()}</Typography>
                    <Typography variant="caption" sx={{ opacity: 0.7, fontWeight: 500 }}>Reason: {ovr.reason} • Requested by: {ovr.requestedBy}</Typography>
                  </Box>
                  <Stack direction="row" spacing={2}>
                    {ovr.status === 'pending' ? (
                      <>
                        <Button color="inherit" onClick={() => handleOverrideDecision(ovr.id, 'rejected')} sx={{ fontWeight: 800 }}>REJECT</Button>
                        <Button variant="contained" sx={{ bgcolor: '#fff', color: '#013399', fontWeight: 900, px: 3, '&:hover': { bgcolor: 'rgba(255,255,255,0.9)' } }} onClick={() => handleOverrideDecision(ovr.id, 'approved')}>AUTHORIZE</Button>
                      </>
                    ) : (
                      <Chip label={ovr.status.toUpperCase()} size="small" sx={{ fontWeight: 900, bgcolor: ovr.status === 'approved' ? '#2e7d32' : '#d32f2f' }} />
                    )}
                  </Stack>
                </Box>
              ))}
            </Stack>
          </CardContent>
        </Card>
      )}
    </Box>
  );
}

function StatItem({ label, value, suffix, color, icon: Icon, isCurrency }) {
  return (
    <Grid item xs={12} sm={6} md={4}>
      <Card className="hover-lift" sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Box display="flex" justifyContent="space-between" mb={2}>
            <Box sx={{ p: 1, borderRadius: 2, bgcolor: `${color}08`, display: 'flex' }}>
              <Icon size={20} color={color} />
            </Box>
            <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{suffix}</Typography>
          </Box>
          <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', mb: 0.5 }}>{label}</Typography>
          <Typography variant="h4" sx={{ fontWeight: 800, color: color, letterSpacing: '-0.02em' }}>
            {isCurrency ? `₦${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}` : value}
          </Typography>
        </CardContent>
      </Card>
    </Grid>
  );
}

function TableCard({ title, columns, rows, emptyText = "No data available." }) {
  return (
    <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3, height: '100%' }}>
      <CardContent sx={{ p: 0 }}>
        <Typography variant="subtitle2" sx={{ px: 3, pt: 3, pb: 2, fontWeight: 800, textTransform: 'uppercase', color: 'text.secondary' }}>{title}</Typography>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'rgba(0,0,0,0.015)' }}>
                {columns.map(c => <TableCell key={c} sx={{ fontWeight: 700, fontSize: '0.65rem' }}>{c.toUpperCase()}</TableCell>)}
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow><TableCell colSpan={columns.length} align="center" sx={{ py: 4, opacity: 0.5 }}>{emptyText}</TableCell></TableRow>
              ) : (
                rows.map((row, i) => (
                  <TableRow key={i} hover>
                    {row.map((cell, j) => <TableCell key={j} sx={{ py: 1.5 }}>{cell}</TableCell>)}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );
}

function seedTemplates() { return PRODUCTS.slice(0, 3).map((p, i) => ({ id: randomId('TMP'), client: CLIENTS[i], product: p, basisPoints: 12 + i * 2, performanceSplit: 0.1 * i, flatFee: 250000 * (i + 1), frequency: 'monthly' })); }
function getInitialTemplate() { return { client: CLIENTS[0], product: PRODUCTS[0], basisPoints: 10, performanceSplit: 0.2, flatFee: 150000, frequency: 'monthly' }; }
function seedGlMatches() { return Array.from({ length: 4 }, (_, i) => ({ id: randomId('GL'), invoiceId: `INV-${300 + i}`, account: i % 2 === 0 ? '3101 - Custody Income' : '3103 - Lending Income', amount: 2500000 + i * 150000, status: i % 3 === 0 ? 'pending' : 'matched' })); }
function randomId(prefix) { return `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`; }
