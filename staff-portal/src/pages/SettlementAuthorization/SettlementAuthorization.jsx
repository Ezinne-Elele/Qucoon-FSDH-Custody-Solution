import React, { useEffect, useState, useMemo } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  InputAdornment,
  Tabs,
  Tab,
  IconButton,
  Divider,
} from '@mui/material';
import {
  Search,
  CheckCircle2,
  Clock,
  Eye,
  RefreshCw,
  ArrowRight,
  ShieldCheck,
  FileText,
  Activity,
  Zap
} from 'lucide-react';
import { settlementInstructionService } from '../../services/settlementInstructionService';

const statusConfig = {
  pending: { bg: 'rgba(249, 178, 51, 0.1)', color: '#F9B233', icon: Clock },
  matched: { bg: 'rgba(46, 125, 50, 0.14)', color: '#2e7d32', icon: CheckCircle2 },
  settled: { bg: 'rgba(46, 125, 50, 0.14)', color: '#2e7d32', icon: CheckCircle2 },
  failed: { bg: 'rgba(211, 47, 47, 0.1)', color: '#d32f2f', icon: Activity },
  cancelled: { bg: 'rgba(0, 0, 0, 0.05)', color: '#666', icon: FileText },
};

const currencyFormatter = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  minimumFractionDigits: 0,
});

export default function SettlementAuthorization() {
  const [instructions, setInstructions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('pending');
  const [selectedInstruction, setSelectedInstruction] = useState(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [tabIndex, setTabIndex] = useState(0);

  useEffect(() => {
    fetchInstructions();
  }, [statusFilter]);

  const fetchInstructions = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await settlementInstructionService.getSettlementInstructions({
        status: statusFilter === 'all' ? undefined : statusFilter,
        page: 1,
        limit: 100,
      });
      setInstructions(response.instructions || []);
    } catch (err) {
      setError('System settlement relay currently unresponsive');
      setInstructions(generateMockSettlements());
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => {
    return instructions.filter(inst =>
      inst.instructionId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inst.securityName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inst.isin?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [instructions, searchTerm]);

  if (loading && instructions.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Stack spacing={2} alignItems="center">
          <CircularProgress size={32} thickness={5} sx={{ color: '#013399' }} />
          <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.secondary', letterSpacing: '0.05em' }}>SYNCHRONIZING SETTLEMENT PIPELINE...</Typography>
        </Stack>
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', md: 'flex-end' }} gap={3} mb={4}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.02em' }}>
            Settlement Pipeline
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
            Real-time tracking of instruction matching and liquidity movement across CSD nodes.
          </Typography>
        </Box>
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            startIcon={<RefreshCw size={18} className={loading ? 'animate-spin' : ''} />}
            onClick={fetchInstructions}
            sx={{ height: 44, borderRadius: 2, fontWeight: 700, px: 3 }}
          >
            SYNC CSD FEED
          </Button>
        </Stack>
      </Box>

      {error && <Alert severity="info" sx={{ mb: 4, borderRadius: 3 }}>{error}</Alert>}

      <Grid container spacing={3} mb={5}>
        <StatItem label="Awaiting Match" value={instructions.filter(i => i.status === 'pending').length} suffix="PENDING" color="#F9B233" icon={Clock} />
        <StatItem label="Confirmed Trades" value={instructions.filter(i => i.status === 'matched').length} suffix="VERIFIED" color="#2e7d32" icon={ShieldCheck} />
        <StatItem label="Total Instructions" value={instructions.length} suffix="PIPELINE" color="#013399" icon={Activity} />
      </Grid>

      <Card sx={{ border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', borderRadius: 4, overflow: 'hidden' }}>
        <Box sx={{ px: 3, pt: 2, bgcolor: 'rgba(0,0,0,0.01)', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
          <Tabs value={tabIndex} onChange={(e, v) => { setTabIndex(v); setStatusFilter(v === 0 ? 'pending' : v === 1 ? 'matched' : 'all'); }} sx={{ minHeight: 48 }}>
            <Tab label="PENDING MATCH" sx={{ fontWeight: 800, fontSize: '0.75rem' }} />
            <Tab label="CONFIRMED" sx={{ fontWeight: 800, fontSize: '0.75rem' }} />
            <Tab label="ALL INSTRUCTIONS" sx={{ fontWeight: 800, fontSize: '0.75rem' }} />
          </Tabs>
        </Box>
        <Box sx={{ p: 3, display: 'flex', gap: 2 }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Search by Instruction ID, ISIN or Security name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={18} color="#013399" />
                </InputAdornment>
              ),
              sx: { borderRadius: 2, bgcolor: '#fff' }
            }}
          />
        </Box>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'rgba(0,0,0,0.01)' }}>
                <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase' }}>Instruction ID</TableCell>
                <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase' }}>Asset Details</TableCell>
                <TableCell align="right" sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase' }}>Quantity</TableCell>
                <TableCell align="right" sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase' }}>Value (₦)</TableCell>
                <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase' }}>Settlement Date</TableCell>
                <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase' }}>Status</TableCell>
                <TableCell align="right" sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase' }}>Audit</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow><TableCell colSpan={7} align="center" sx={{ py: 10, opacity: 0.5 }}>Pipeline clear.</TableCell></TableRow>
              ) : (
                filtered.map(inst => (
                  <TableRow key={inst.instructionId} hover>
                    <TableCell sx={{ py: 2 }}>
                      <Typography variant="body2" sx={{ fontWeight: 800, fontFamily: 'var(--font-mono)' }}>{inst.instructionId}</Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>REF: {inst.tradeId || 'Manual'}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 800 }}>{inst.securityName}</Typography>
                      <Typography variant="caption" sx={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'text.secondary' }}>ISIN: {inst.isin}</Typography>
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, fontFamily: 'var(--font-mono)' }}>{Number(inst.quantity).toLocaleString()}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 800, fontFamily: 'var(--font-mono)', color: inst.instructionType?.toLowerCase().includes('buy') ? '#d32f2f' : '#2e7d32' }}>
                      {currencyFormatter.format(inst.grossConsideration)}
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        {new Date(inst.settlementDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={inst.status.toUpperCase()}
                        size="small"
                        sx={{ height: 20, fontSize: '0.6rem', fontWeight: 900, bgcolor: statusConfig[inst.status]?.bg, color: statusConfig[inst.status]?.color }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <IconButton size="small" onClick={() => { setSelectedInstruction(inst); setViewDialogOpen(true); }} sx={{ color: '#013399' }}><Eye size={18} /></IconButton>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      <Dialog open={viewDialogOpen} onClose={() => setViewDialogOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 4, p: 1 } }}>
        <DialogTitle sx={{ fontWeight: 800, pb: 1 }}>SETTLEMENT AUDIT REPORT</DialogTitle>
        <DialogContent sx={{ py: 3 }}>
          {selectedInstruction && (
            <Stack spacing={3}>
              <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ p: 2, borderRadius: 2, bgcolor: 'rgba(0,0,0,0.02)', border: '1px solid rgba(0,0,0,0.05)' }}>
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary' }}>INSTRUCTION ID</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 800, fontFamily: 'var(--font-mono)' }}>{selectedInstruction.instructionId}</Typography>
                </Box>
                <Chip label={selectedInstruction.status.toUpperCase()} sx={{ fontWeight: 900, bgcolor: statusConfig[selectedInstruction.status]?.bg, color: statusConfig[selectedInstruction.status]?.color }} />
              </Box>

              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <DataField label="Security Name" value={selectedInstruction.securityName} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <DataField label="ISIN Code" value={selectedInstruction.isin} mono />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <DataField label="Instruction Type" value={selectedInstruction.instructionType} highlight />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <DataField label="Quantity" value={Number(selectedInstruction.quantity).toLocaleString()} mono />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <DataField label="Total Consideration" value={currencyFormatter.format(selectedInstruction.grossConsideration)} highlight />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <DataField label="Settlement Date" value={new Date(selectedInstruction.settlementDate).toLocaleDateString()} />
                </Grid>
              </Grid>

              <Divider sx={{ opacity: 0.1 }} />

              <Box sx={{ p: 2, borderRadius: 2, bgcolor: 'rgba(1, 51, 153, 0.03)', border: '1px solid rgba(1, 51, 153, 0.08)' }}>
                <Typography variant="caption" sx={{ fontWeight: 800, color: '#013399', display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Zap size={14} /> CSD NODE SIGNATURE
                </Typography>
                <Typography variant="body2" sx={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', wordBreak: 'break-all', opacity: 0.7 }}>
                  {selectedInstruction.cscsRef || 'SWIFT_MSG_ID_Pending_Broadcast'}
                </Typography>
              </Box>
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 2 }}>
          <Button onClick={() => setViewDialogOpen(false)} sx={{ fontWeight: 800 }}>CLOSE REPORT</Button>
          <Button variant="contained" sx={{ fontWeight: 900, borderRadius: 2, px: 3 }}>GENERATE STATEMENT</Button>
        </DialogActions>
      </Dialog>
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
          <Typography variant="h4" sx={{ fontWeight: 800, color: color, letterSpacing: '-0.02em' }}>{value}</Typography>
        </CardContent>
      </Card>
    </Grid>
  );
}

function DataField({ label, value, mono, highlight }) {
  return (
    <Box>
      <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase', display: 'block', mb: 0.5 }}>{label}</Typography>
      <Typography variant="body2" sx={{ fontWeight: highlight ? 900 : 700, fontFamily: mono ? 'var(--font-mono)' : 'inherit', color: highlight ? '#013399' : 'inherit' }}>{value}</Typography>
    </Box>
  );
}

function generateMockSettlements() {
  return Array.from({ length: 15 }, (_, i) => ({
    instructionId: `SET-INS-${204000 + i}`,
    tradeId: `TRD-${449000 + i}`,
    securityName: i % 2 === 0 ? 'FSDH Holdings Plc' : 'NGX Index Futures',
    isin: i % 2 === 0 ? 'NGFSDH000001' : 'NGNDEXFUT01',
    instructionType: i % 3 === 0 ? 'Delivery Free' : 'Receipt Free',
    quantity: 1250000 + (i * 10000),
    price: 12.5 + i,
    grossConsideration: 5000000 + (i * 100000),
    settlementDate: new Date(Date.now() + 86400000),
    status: i % 4 === 0 ? 'matched' : 'pending',
    cscsRef: `CSCS/REF/${Math.random().toString(36).slice(2, 10).toUpperCase()}`
  }));
}
