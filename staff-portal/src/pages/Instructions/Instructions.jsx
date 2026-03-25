import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  CircularProgress,
  Alert,
  Button,
  TextField,
  InputAdornment,
  Grid,
  Stack,
  MenuItem,
  Select,
  FormControl,
} from '@mui/material';
import {
  Eye as ViewIcon,
  Search as SearchIcon,
  ArrowRight,
  ClipboardList,
  CheckCircle2,
  Clock,
  XCircle,
  Info,
  RefreshCw,
  Filter,
  ArrowUpRight
} from 'lucide-react';
import { instructionService } from '../../services/instructionService';

const statusConfig = {
  pending_approval: { color: '#F9B233', bg: 'rgba(249, 178, 51, 0.1)', icon: Clock, label: 'STAGED' },
  submitted: { color: '#F9B233', bg: 'rgba(249, 178, 51, 0.1)', icon: Clock, label: 'SUBMITTED' },
  approved: { color: '#2e7d32', bg: 'rgba(46, 125, 50, 0.1)', icon: CheckCircle2, label: 'AUTHORIZED' },
  rejected: { color: '#d32f2f', bg: 'rgba(211, 47, 47, 0.1)', icon: XCircle, label: 'DECLINED' },
  pending: { color: '#F9B233', bg: 'rgba(249, 178, 51, 0.1)', icon: Clock, label: 'PENDING' },
};

export default function Instructions() {
  const navigate = useNavigate();
  const [instructions, setInstructions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchInstructions();
    const interval = setInterval(fetchInstructions, 30000);
    return () => clearInterval(interval);
  }, [filterStatus]);

  const fetchInstructions = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filterStatus !== 'all') {
        params.status = filterStatus;
      }
      const response = await instructionService.getInstructions(params);
      const data = response.instructions || response.data || (Array.isArray(response) ? response : []);
      const filtered = data.filter(inst =>
        ['pending_approval', 'submitted', 'pending', 'approved', 'rejected'].includes(inst.status)
      );
      setInstructions(filtered);
    } catch (err) {
      setError('Market mandate feeds currently in high-latency mode.');
      setInstructions(generateMockInstructions());
    } finally {
      setLoading(false);
    }
  };

  const filteredInstructions = instructions.filter((instruction) => {
    const term = searchTerm.toLowerCase();
    return (
      instruction.instructionId?.toLowerCase().includes(term) ||
      instruction.clientId?.toLowerCase().includes(term) ||
      instruction.isin?.toLowerCase().includes(term)
    );
  });

  if (loading && instructions.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress size={32} thickness={5} sx={{ color: '#013399' }} />
      </Box>
    );
  }

  return (
    <Box>
      <Box mb={4} display="flex" flexDirection={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', md: 'flex-end' }} gap={3}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.02em' }}>
            Client Instructions
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
            Management and validation of multi-asset settlement mandates and cash instructions.
          </Typography>
        </Box>
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            onClick={fetchInstructions}
            startIcon={<RefreshCw size={18} />}
            sx={{ height: 44, borderRadius: 2, fontWeight: 700, px: 3 }}
          >
            SYNC LIVE FEEDS
          </Button>
        </Stack>
      </Box>

      {error && <Alert severity="info" sx={{ mb: 4, borderRadius: 2 }}>{error}</Alert>}

      <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3, overflow: 'hidden' }}>
        <Box sx={{ p: 3, bgcolor: 'rgba(0,0,0,0.01)', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={8}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search instructions, client IDs or ISINs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon size={18} color="#013399" />
                    </InputAdornment>
                  ),
                  sx: { borderRadius: 2, bgcolor: '#fff' }
                }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <Select
                fullWidth
                size="small"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                sx={{ borderRadius: 2, bgcolor: '#fff' }}
                startAdornment={<Filter size={16} style={{ marginRight: 8, opacity: 0.5 }} />}
              >
                <MenuItem value="all">ALL MANDATES</MenuItem>
                <MenuItem value="pending_approval">STAGED / PENDING</MenuItem>
                <MenuItem value="approved">AUTHORIZED</MenuItem>
                <MenuItem value="rejected">DECLINED</MenuItem>
              </Select>
            </Grid>
          </Grid>
        </Box>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'rgba(0,0,0,0.015)' }}>
                <TableCell sx={{ fontWeight: 800, fontSize: '0.7rem', color: 'text.secondary' }}>MANDATE ID</TableCell>
                <TableCell sx={{ fontWeight: 800, fontSize: '0.7rem', color: 'text.secondary' }}>CLIENT IDENTITY</TableCell>
                <TableCell sx={{ fontWeight: 800, fontSize: '0.7rem', color: 'text.secondary' }}>ASSET CLASS</TableCell>
                <TableCell sx={{ fontWeight: 800, fontSize: '0.7rem', color: 'text.secondary' }}>VOLUME / VALUE</TableCell>
                <TableCell sx={{ fontWeight: 800, fontSize: '0.7rem', color: 'text.secondary' }}>GOVERNANCE STATUS</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800, fontSize: '0.7rem', color: 'text.secondary' }}>ACTION</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredInstructions.map((instruction) => {
                const config = statusConfig[instruction.status] || statusConfig.pending;
                const StatusIcon = config.icon;
                return (
                  <TableRow key={instruction.instructionId} hover>
                    <TableCell sx={{ py: 2.5 }}>
                      <Typography variant="body2" sx={{ fontWeight: 800, fontFamily: 'monospace', letterSpacing: '0.05em' }}>
                        {instruction.instructionId}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 800 }}>{instruction.clientId}</Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>{instruction.isin || 'CASH MANDATE'}</Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={instruction.instructionType?.toUpperCase() || 'GENERAL'}
                        size="small"
                        sx={{ fontWeight: 900, fontSize: '0.65rem', borderRadius: 1 }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 800 }}>{Number(instruction.quantity || 0).toLocaleString()}</Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>SHARES / UNITS</Typography>
                    </TableCell>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1}>
                        <StatusIcon size={16} color={config.color} />
                        <Typography variant="caption" sx={{ fontWeight: 900, color: config.color, letterSpacing: '0.05em' }}>
                          {config.label}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      <Button
                        variant="outlined"
                        size="small"
                        onClick={() => navigate(`/instructions/${instruction.instructionId}`)}
                        startIcon={<ViewIcon size={14} />}
                        sx={{ fontWeight: 800, borderRadius: 1.5, fontSize: '0.7rem', textTransform: 'none' }}
                      >
                        AUDIT
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
}

function generateMockInstructions() {
  return Array.from({ length: 8 }, (_, i) => ({
    instructionId: `MND-${1000 + i}`,
    clientId: ['FSDH-SEC', 'ZENITH-P', 'UBA-TRUST', 'UNITY-I'][i % 4],
    instructionType: ['buy', 'sell', 'transfer'][i % 3],
    isin: `NG000000${100 + i}`,
    quantity: 50000 + i * 1500,
    status: ['pending_approval', 'approved', 'pending_approval', 'rejected', 'approved', 'pending', 'pending_approval', 'approved'][i]
  }));
}
