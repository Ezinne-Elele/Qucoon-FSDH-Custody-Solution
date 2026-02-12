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
} from '@mui/material';
import {
  Search,
  CheckCircle2,
  Clock,
  Eye,
  RefreshCw,
  Plus,
  ArrowRight,
  ShieldCheck,
  Globe,
  Database,
  X,
} from 'lucide-react';
import { settlementInstructionService } from '../../services/settlementInstructionService';

const statusColors = {
  pending: { bg: 'hsla(38, 92%, 50%, 0.1)', color: 'warning.main' },
  matched: { bg: 'hsla(158, 64%, 42%, 0.1)', color: 'success.main' },
  settled: { bg: 'hsla(158, 64%, 42%, 0.1)', color: 'success.main' },
  failed: { bg: 'hsla(1, 83%, 62%, 0.1)', color: 'error.main' },
  cancelled: { bg: 'hsla(222, 20%, 40%, 0.1)', color: 'text.disabled' },
};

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

export default function SettlementAuthorization() {
  const [instructions, setInstructions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedInstruction, setSelectedInstruction] = useState(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [tabValue, setTabValue] = useState(0);

  useEffect(() => {
    fetchInstructions();
  }, [statusFilter]);

  const fetchInstructions = async () => {
    setLoading(true);
    try {
      const response = await settlementInstructionService.getSettlementInstructions({
        status: statusFilter === 'all' ? undefined : statusFilter,
        page: 1,
        limit: 100,
      });
      setInstructions(response.instructions || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => {
    return instructions.filter(i =>
      i.securityName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.instructionId?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [instructions, searchTerm]);

  if (loading && instructions.length === 0) {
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
          <Typography variant="h4" sx={{ mb: 0.5 }}>Clearing & Settlement Gateway</Typography>
          <Typography variant="body2">Merchant Bank Operations • Live CSD Matching Interface</Typography>
        </Box>
        <Stack direction="row" spacing={1.5}>
          <Button variant="outlined" startIcon={<RefreshCw size={14} />} size="small" onClick={fetchInstructions}>CSD Re-sync</Button>
          <Button variant="contained" startIcon={<Plus size={14} />} size="small">Manual Entry</Button>
        </Stack>
      </Box>

      <Grid container spacing={3} mb={6}>
        <Grid item xs={12} md={4}>
          <StatCard title="Awaiting Matching" value={instructions.filter(i => i.status === 'pending').length} icon={<Clock size={22} />} color="warning" />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard title="Live CSD Matches" value={instructions.filter(i => i.status === 'matched').length} icon={<ShieldCheck size={22} />} color="success" />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard title="Total Volume" value={instructions.length} icon={<Database size={22} />} color="primary" />
        </Grid>
      </Grid>

      <Card>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Tabs value={tabValue} onChange={(e, v) => { setTabValue(v); setStatusFilter(v === 0 ? 'pending' : v === 1 ? 'matched' : 'all'); }}>
              <Tab label="PENDING CSD" sx={{ fontWeight: 800 }} />
              <Tab label="MATCHED" sx={{ fontWeight: 800 }} />
              <Tab label="ALL TRAFFIC" sx={{ fontWeight: 800 }} />
            </Tabs>
            <Box display="flex" gap={2}>
              <TextField
                placeholder="Filter by security or ID..."
                size="small"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                InputProps={{ startAdornment: <InputAdornment position="start"><Search size={16} /></InputAdornment> }}
              />
            </Box>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Instruction / Trade ID</TableCell>
                  <TableCell>Security Context</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell align="right">Amount (NGN)</TableCell>
                  <TableCell>Settlement Date</TableCell>
                  <TableCell align="right">Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((inst) => (
                  <TableRow key={inst.instructionId} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 800 }}>{inst.instructionId}</Typography>
                      <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: 'monospace' }}>TRD: {inst.tradeId}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>{inst.securityName}</Typography>
                      <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: 'monospace' }}>ISIN: {inst.isin}</Typography>
                    </TableCell>
                    <TableCell>
                      <Chip label={inst.instructionType} size="small" sx={{ bgcolor: 'secondary.light', color: 'secondary.main', fontWeight: 800, fontSize: '0.6rem' }} />
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 800 }}>
                      ₦{Number(inst.grossConsideration || 0).toLocaleString()}
                    </TableCell>
                    <TableCell sx={{ fontSize: '0.85rem', color: 'text.secondary' }}>
                      {new Date(inst.settlementDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                    </TableCell>
                    <TableCell align="right">
                      <Chip
                        label={inst.status?.toUpperCase()}
                        size="small"
                        sx={{
                          bgcolor: statusColors[inst.status]?.bg || 'divider',
                          color: statusColors[inst.status]?.color || 'text.disabled',
                          fontWeight: 800, fontSize: '0.6rem'
                        }}
                      />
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
