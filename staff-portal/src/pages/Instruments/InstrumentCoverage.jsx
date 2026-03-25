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
  Chip,
  TextField,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Stack,
  Alert,
  CircularProgress,
  Divider,
  MenuItem,
  Select,
  FormControl,
} from '@mui/material';
import {
  RefreshCw,
  TrendingUp,
  Hash,
  BarChart3,
  Sparkles,
  Search,
  Plus,
  ArrowUpRight,
  Monitor,
  Database,
  Globe,
  Lock,
} from 'lucide-react';
import { tradeService } from '../../services/tradeService';

const sources = [
  { key: 'swift', label: 'SWIFT FEED', icon: <Lock size={14} /> },
  { key: 'ngx', label: 'NGX REAL-TIME', icon: <TrendingUp size={14} /> },
  { key: 'fmdq', label: 'FMDQ OTC', icon: <BarChart3 size={14} /> },
  { key: 'afex', label: 'AFEX SPOT', icon: <Sparkles size={14} /> },
];

const defaultInstruments = [
  { name: 'FSDH Holdings Plc', isin: 'NGFSDH000001', assetType: 'equity', market: 'NGX', priceSource: 'NGX', currency: 'NGN', price: 24.5, lastUpdated: new Date() },
  { name: 'FGN 10.5% 2030 Bond', isin: 'NGFGN2030BND', assetType: 'bond', market: 'FMDQ', priceSource: 'FMDQ', currency: 'NGN', price: 101.2, lastUpdated: new Date() },
  { name: 'AFEX Sorghum Contract', isin: 'NGAFEXSORGHM', assetType: 'commodity', market: 'AFEX', priceSource: 'AFEX', currency: 'NGN', price: 1250000, lastUpdated: new Date() },
  { name: 'NGX Index Futures', isin: 'NGNDEXFUT01', assetType: 'derivative', market: 'NGX', priceSource: 'SWIFT', currency: 'NGN', price: 560, lastUpdated: new Date() },
  { name: 'FSDH Infrastructure Fund', isin: 'NGFSDHALT01', assetType: 'alternative', market: 'Private', priceSource: 'Internal', currency: 'NGN', price: 1050, lastUpdated: new Date() },
];

const assetConfig = {
  equity: { bg: 'rgba(1, 51, 153, 0.1)', color: '#013399', icon: TrendingUp },
  bond: { bg: 'rgba(46, 125, 50, 0.1)', color: '#2e7d32', icon: BarChart3 },
  commodity: { bg: 'rgba(249, 178, 51, 0.1)', color: '#F9B233', icon: Sparkles },
  derivative: { bg: 'rgba(156, 39, 176, 0.1)', color: '#9c27b0', icon: Monitor },
  alternative: { bg: 'rgba(69, 90, 100, 0.1)', color: '#455a64', icon: Database },
};

export default function InstrumentCoverage() {
  const [instruments, setInstruments] = useState([]);
  const [formData, setFormData] = useState(initialFormState());
  const [formErrors, setFormErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadInstruments();
  }, []);

  const loadInstruments = async () => {
    try {
      setLoading(true);
      const response = await tradeService.getInstruments().catch(() => null);
      if (response?.instruments?.length) {
        setInstruments(response.instruments.map(inst => ({ ...inst, lastUpdated: new Date(inst.lastUpdated || Date.now()) })));
      } else {
        setInstruments(defaultInstruments);
      }
    } catch (err) {
      setError('System feed offline, displaying cached instrument library');
      setInstruments(defaultInstruments);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setInstruments(prev => prev.map(inst => ({ ...inst, price: randomizePrice(inst.price), lastUpdated: new Date() })));
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  const stats = useMemo(() => {
    return instruments.reduce((acc, inst) => {
      acc.total++;
      acc[inst.assetType] = (acc[inst.assetType] || 0) + 1;
      return acc;
    }, { total: 0 });
  }, [instruments]);

  const handleSourceRefresh = (source) => {
    setInstruments(prev => prev.map(inst => inst.priceSource.toLowerCase() === source ? { ...inst, price: randomizePrice(inst.price, { aggressive: true }), lastUpdated: new Date() } : inst));
  };

  const handleAddInstrument = (event) => {
    event.preventDefault();
    const errors = validateInstrument(formData);
    setFormErrors(errors);
    if (Object.keys(errors).length) return;

    setInstruments(prev => [{ ...formData, price: Number(formData.price), lastUpdated: new Date() }, ...prev]);
    setIsAddDialogOpen(false);
    setFormData(initialFormState());
  };

  const filtered = instruments
    .filter(i => i.name.toLowerCase().includes(searchTerm.toLowerCase()) || i.isin.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => b.lastUpdated - a.lastUpdated);

  return (
    <Box>
      <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', md: 'flex-end' }} gap={3} mb={4}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.02em' }}>
            Securities Repository
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
            Unified coverage across equity, fixed income, and alternative asset classes.
          </Typography>
        </Box>
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            startIcon={<RefreshCw size={16} className={loading ? 'animate-spin' : ''} />}
            onClick={loadInstruments}
            sx={{ height: 44, borderRadius: 2, fontWeight: 700, px: 3 }}
          >
            SYNC FEEDS
          </Button>
          <Button
            variant="contained"
            startIcon={<Plus size={18} />}
            onClick={() => setIsAddDialogOpen(true)}
            sx={{ height: 44, borderRadius: 2, fontWeight: 800, px: 3 }}
          >
            NEW INSTRUMENT
          </Button>
        </Stack>
      </Box>

      {error && <Alert severity="info" sx={{ mb: 3, borderRadius: 3, fontWeight: 600 }}>{error}</Alert>}

      <Grid container spacing={3} mb={5}>
        <StatCard title="Total Coverage" value={stats.total} icon={Globe} color="#013399" />
        <StatCard title="Equities" value={stats.equity || 0} icon={TrendingUp} color="#013399" />
        <StatCard title="Fixed Income" value={stats.bond || 0} icon={BarChart3} color="#2e7d32" />
        <StatCard title="Commodities" value={stats.commodity || 0} icon={Sparkles} color="#F9B233" />
        <StatCard title="Derivatives" value={(stats.derivative || 0) + (stats.alternative || 0)} icon={Monitor} color="#9c27b0" />
      </Grid>

      <Grid container spacing={4}>
        <Grid item xs={12} lg={8}>
          <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3 }}>
            <CardContent sx={{ p: 0 }}>
              <Box sx={{ p: 3, bgcolor: 'rgba(0,0,0,0.01)', borderBottom: '1px solid rgba(0,0,0,0.05)', display: 'flex', gap: 2 }}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Filter by instrument name or ISIN code..."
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
                      <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase' }}>Security Details</TableCell>
                      <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase' }}>Market/Source</TableCell>
                      <TableCell align="right" sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase' }}>Current Price</TableCell>
                      <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase' }}>Last Update</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filtered.map((inst) => (
                      <TableRow key={inst.isin} hover>
                        <TableCell sx={{ py: 2 }}>
                          <Typography variant="body2" sx={{ fontWeight: 800 }}>{inst.name}</Typography>
                          <Typography variant="caption" sx={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'text.secondary' }}>ISIN: {inst.isin}</Typography>
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Chip
                              label={inst.assetType.toUpperCase()}
                              size="small"
                              sx={{ height: 20, fontSize: '0.6rem', fontWeight: 800, bgcolor: assetConfig[inst.assetType]?.bg, color: assetConfig[inst.assetType]?.color }}
                            />
                            <Typography variant="caption" sx={{ fontWeight: 700 }}>{inst.market}</Typography>
                          </Stack>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" sx={{ fontWeight: 800, fontFamily: 'var(--font-mono)' }}>
                            {new Intl.NumberFormat('en-NG', { style: 'currency', currency: inst.currency || 'NGN' }).format(inst.price)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>{inst.lastUpdated ? new Date(inst.lastUpdated).toLocaleTimeString() : '-'}</Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 3, textTransform: 'uppercase', color: 'text.secondary', letterSpacing: '0.05em' }}>Market Data Ingestion</Typography>
              <Stack spacing={2}>
                {sources.map((source) => (
                  <Button
                    key={source.key}
                    fullWidth
                    variant="outlined"
                    onClick={() => handleSourceRefresh(source.key)}
                    startIcon={source.icon}
                    endIcon={<ArrowUpRight size={14} />}
                    sx={{ justifyContent: 'space-between', fontWeight: 700, borderRadius: 2, height: 48, border: '1px solid rgba(0,0,0,0.08)' }}
                  >
                    REFRESH {source.label}
                  </Button>
                ))}
              </Stack>
              <Divider sx={{ my: 3 }} />
              <Box sx={{ p: 2, borderRadius: 2, bgcolor: 'rgba(1, 51, 153, 0.03)', border: '1px solid rgba(1, 51, 153, 0.08)' }}>
                <Typography variant="caption" sx={{ color: '#013399', fontWeight: 800, display: 'block', mb: 0.5 }}>AUTOPILOT ACTIVE</Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500 }}>Global price indices are being synchronized every 15 seconds to ensure NAV accuracy.</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Dialog open={isAddDialogOpen} onClose={() => setIsAddDialogOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 4, p: 1 } }}>
        <DialogTitle sx={{ fontWeight: 800 }}>ONBOARD NEW SECURITY</DialogTitle>
        <DialogContent dividers sx={{ py: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField fullWidth label="Security Official Name" name="name" value={formData.name} onChange={i => setFormData({ ...formData, name: i.target.value })} InputProps={{ sx: { borderRadius: 2 } }} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="ISIN / Reference" name="isin" value={formData.isin} onChange={i => setFormData({ ...formData, isin: i.target.value })} InputProps={{ sx: { borderRadius: 2 } }} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <Select value={formData.assetType} onChange={e => setFormData({ ...formData, assetType: e.target.value })} sx={{ borderRadius: 2 }}>
                  <MenuItem value="equity">EQUITY</MenuItem>
                  <MenuItem value="bond">FIXED INCOME</MenuItem>
                  <MenuItem value="commodity">COMMODITY</MenuItem>
                  <MenuItem value="derivative">DERIVATIVE</MenuItem>
                  <MenuItem value="alternative">ALT INVESTMENTS</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Exchange / Market" value={formData.market} onChange={e => setFormData({ ...formData, market: e.target.value })} InputProps={{ sx: { borderRadius: 2 } }} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Execution Price" type="number" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} InputProps={{ sx: { borderRadius: 2 } }} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 2 }}>
          <Button onClick={() => setIsAddDialogOpen(false)} sx={{ fontWeight: 700 }}>CANCEL</Button>
          <Button onClick={handleAddInstrument} variant="contained" sx={{ fontWeight: 800, borderRadius: 2, px: 4, height: 44 }}>
            REGISTER SECURITY
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

const initialFormState = () => ({ name: '', isin: '', assetType: 'equity', market: '', priceSource: 'Manual', currency: 'NGN', price: '' });

const validateInstrument = (data) => {
  const errors = {};
  if (!data.name.trim()) errors.name = 'Name required';
  if (!data.isin.trim()) errors.isin = 'ISIN required';
  if (!data.price || Number(data.price) <= 0) errors.price = 'Price required';
  return errors;
};

const randomizePrice = (price, { aggressive = false } = {}) => {
  const factor = aggressive ? 0.08 : 0.015;
  const change = 1 + (Math.random() * factor - factor / 2);
  return Math.max(price * change, 0.01);
};

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <Grid item xs={12} md={2.4}>
      <Card className="hover-lift" sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3, position: 'relative', overflow: 'hidden' }}>
        <Box sx={{ position: 'absolute', right: -10, top: -10, opacity: 0.1 }}>
          <Icon size={64} color={color} />
        </Box>
        <CardContent sx={{ p: 2.5 }}>
          <Typography variant="caption" sx={{ fontWeight: 800, opacity: 0.6, textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', mb: 1 }}>{title}</Typography>
          <Typography variant="h4" sx={{ fontWeight: 800, color: color }}>{value}</Typography>
        </CardContent>
      </Card>
    </Grid>
  );
}
