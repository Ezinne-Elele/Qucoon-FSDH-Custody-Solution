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
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  RefreshCw,
  Factory,
  TrendingUp,
  Hash,
  BarChart3,
  Sparkles,
  Search,
  Plus,
  Globe,
  Zap,
  HardDrive,
} from 'lucide-react';
import { tradeService } from '../../services/tradeService';

const sources = [
  { key: 'swift', label: 'SWIFT', icon: <Globe size={16} /> },
  { key: 'ngx', label: 'NGX', icon: <TrendingUp size={16} /> },
  { key: 'fmdq', label: 'FMDQ', icon: <BarChart3 size={16} /> },
  { key: 'afex', label: 'AFEX', icon: <Sparkles size={16} /> },
];

const StatCard = ({ title, value, icon, color = 'primary' }) => (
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
            boxShadow: `0 8px 16px -4px hsla(${color === 'primary' ? '221, 83%, 45%' : color === 'success' ? '158, 64%, 42%' : color === 'warning' ? '43, 96%, 56%' : '1, 83%, 62%'}, 0.3)`
          }}
        >
          {icon}
        </Box>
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

export default function InstrumentCoverage() {
  const [instruments, setInstruments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadInstruments();
  }, []);

  const loadInstruments = async () => {
    try {
      setLoading(true);
      const response = await tradeService.getInstruments().catch(() => null);
      const list = response?.instruments || seedInstruments();
      setInstruments(list);
    } catch (err) {
      setInstruments(seedInstruments());
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => {
    return instruments.filter(i =>
      i.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.isin.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [instruments, searchTerm]);

  return (
    <Box sx={{ animation: 'fadeIn 0.6s ease-out' }}>
      <Box sx={{ mb: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant="h2" sx={{ mb: 1 }}>Asset Coverage</Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 500 }}>
            Unified view of tradable securities, market prices, and liquidity sources.
          </Typography>
        </Box>
        <Stack direction="row" spacing={2}>
          <Button variant="outlined" startIcon={<RefreshCw size={16} />} onClick={loadInstruments}>
            Sync Markets
          </Button>
          <Button variant="contained" startIcon={<Plus size={16} />}>
            New Instrument
          </Button>
        </Stack>
      </Box>

      <Grid container spacing={3} mb={6}>
        <Grid item xs={12} md={3}>
          <StatCard title="Total Securities" value={instruments.length} icon={<HardDrive size={22} />} />
        </Grid>
        <Grid item xs={12} md={3}>
          <StatCard title="Active Markets" value="4" icon={<Globe size={22} />} color="secondary" />
        </Grid>
        <Grid item xs={12} md={3}>
          <StatCard title="Equities Tracked" value={instruments.filter(i => i.assetType === 'equity').length} icon={<TrendingUp size={22} />} color="success" />
        </Grid>
        <Grid item xs={12} md={3}>
          <StatCard title="Price Volatility" value="Low" icon={<Zap size={22} />} color="warning" />
        </Grid>
      </Grid>

      <Box sx={{ mb: 4, display: 'flex', gap: 3, p: 3, bgcolor: 'background.paper', borderRadius: 4, border: '1px solid', borderColor: 'divider' }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'text.disabled', textTransform: 'uppercase', alignSelf: 'center', mr: 2 }}>
          Market Feeds:
        </Typography>
        {sources.map(s => (
          <Button key={s.key} size="small" startIcon={s.icon} sx={{ fontWeight: 700, px: 2, borderRadius: 2 }}>
            {s.label}
          </Button>
        ))}
      </Box>

      <Card>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ mb: 4 }}>
            <TextField
              placeholder="Search by security name or ISIN..."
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
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Security / ISIN</TableCell>
                  <TableCell>Asset Class</TableCell>
                  <TableCell>Primary Exchange</TableCell>
                  <TableCell>Price Source</TableCell>
                  <TableCell align="right">Current Valuation</TableCell>
                  <TableCell>Last Sync</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((inst) => (
                  <TableRow key={inst.isin} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 800 }}>{inst.name}</Typography>
                      <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: 'monospace' }}>{inst.isin}</Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={inst.assetType}
                        size="small"
                        sx={{
                          bgcolor: 'secondary.light',
                          color: 'secondary.main',
                          fontWeight: 700,
                          fontSize: '0.6rem',
                          textTransform: 'uppercase'
                        }}
                      />
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: '0.85rem' }}>{inst.market}</TableCell>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'success.main' }} />
                        <Typography variant="body2">{inst.priceSource}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 800, color: 'primary.main' }}>
                      {new Intl.NumberFormat('en-NG', { style: 'currency', currency: inst.currency || 'NGN' }).format(inst.price)}
                    </TableCell>
                    <TableCell sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
                      Today, {new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
}

function seedInstruments() {
  return [
    { name: 'FSDH Holdings Plc', isin: 'NGFSDH000001', assetType: 'equity', market: 'NGX', priceSource: 'NGX', currency: 'NGN', price: 24.5 },
    { name: 'FGN 10.5% 2030 Bond', isin: 'NGFGN2030BND', assetType: 'bond', market: 'FMDQ', priceSource: 'FMDQ', currency: 'NGN', price: 101.2 },
    { name: 'AFEX Sorghum Contract', isin: 'NGAFEXSORGHM', assetType: 'commodity', market: 'AFEX', priceSource: 'AFEX', currency: 'NGN', price: 1250000 },
    { name: 'NGX Index Futures', isin: 'NGNDEXFUT01', assetType: 'derivative', market: 'NGX', priceSource: 'SWIFT', currency: 'NGN', price: 560 },
    { name: 'FSDH Infrastructure Fund', isin: 'NGFSDHALT01', assetType: 'alternative', market: 'Private', priceSource: 'Internal', currency: 'NGN', price: 1050 },
  ];
}
