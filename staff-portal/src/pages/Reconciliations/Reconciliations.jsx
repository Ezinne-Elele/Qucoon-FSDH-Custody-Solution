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
  Tooltip,
} from '@mui/material';
import {
  FileUp,
  RefreshCw,
  AlertTriangle,
  Mail,
  CheckCircle2,
  ClipboardList,
  ArrowRight,
  Database,
  History,
  Zap,
  Globe,
  Plus
} from 'lucide-react';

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

export default function Reconciliations() {
  const [loading, setLoading] = useState(true);
  const [emailStatus, setEmailStatus] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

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
          <Typography variant="h4" sx={{ mb: 0.5 }}>Asset Reconciliation</Typography>
          <Typography variant="body2">Merchant Bank Position Parity • CSD vs. Internal Ledger Sync</Typography>
        </Box>
        <Stack direction="row" spacing={1.5}>
          <Button variant="outlined" startIcon={<RefreshCw size={14} />} size="small">Sync Ledgers</Button>
          <Button variant="contained" endIcon={<ArrowRight size={18} />} size="small">Process Breaks</Button>
        </Stack>
      </Box>

      <Grid container spacing={3} mb={6}>
        <Grid item xs={12} md={3}>
          <StatCard title="Total Positions" value="1,245" icon={<Database size={22} />} />
        </Grid>
        <Grid item xs={12} md={3}>
          <StatCard title="Matched Records" value="1,212" icon={<CheckCircle2 size={22} />} color="success" />
        </Grid>
        <Grid item xs={12} md={3}>
          <StatCard title="Open Breaks" value="33" icon={<AlertTriangle size={22} />} color="error" />
        </Grid>
        <Grid item xs={12} md={3}>
          <StatCard title="Cash Variance" value="₦4.2M" icon={<ClipboardList size={22} />} color="warning" />
        </Grid>
      </Grid>

      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent sx={{ p: 4 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
                <Typography variant="h4" sx={{ fontWeight: 800 }}>Position Parity</Typography>
                <Chip label="MTN564 SYNC • OK" size="small" color="success" sx={{ fontWeight: 800 }} />
              </Box>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Client Subject</TableCell>
                      <TableCell>ISIN / Security</TableCell>
                      <TableCell align="right">CSCS Ledger</TableCell>
                      <TableCell align="right">Internal Qty</TableCell>
                      <TableCell align="right">Variance</TableCell>
                      <TableCell align="right">State</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {[
                      { name: 'Zenith Pensions', isin: 'NGZENITH001', cscs: 500000, internal: 500000, variance: 0, status: 'MATCH' },
                      { name: 'Unity Insurance', isin: 'NGUNITY002', cscs: 250000, internal: 248000, variance: -2000, status: 'BREAK' },
                      { name: 'Sterling Asset', isin: 'NGSTERL003', cscs: 750000, internal: 750000, variance: 0, status: 'MATCH' },
                    ].map((row, i) => (
                      <TableRow key={i} hover>
                        <TableCell sx={{ fontWeight: 700 }}>{row.name}</TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{row.isin}</Typography>
                          <Typography variant="caption" sx={{ color: 'text.disabled' }}>NGX MAIN BOARD</Typography>
                        </TableCell>
                        <TableCell align="right">{row.cscs.toLocaleString()}</TableCell>
                        <TableCell align="right">{row.internal.toLocaleString()}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 800, color: row.variance === 0 ? 'success.main' : 'error.main' }}>
                          {row.variance === 0 ? '--' : row.variance.toLocaleString()}
                        </TableCell>
                        <TableCell align="right">
                          <Chip
                            label={row.status}
                            size="small"
                            sx={{
                              bgcolor: row.status === 'MATCH' ? 'hsla(158, 64%, 42%, 0.1)' : 'hsla(1, 83%, 62%, 0.1)',
                              color: row.status === 'MATCH' ? 'success.main' : 'error.main',
                              fontWeight: 800,
                              fontSize: '0.6rem'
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
        </Grid>

        <Grid item xs={12} md={4}>
          <Stack spacing={4}>
            <Card sx={{ bgcolor: 'primary.main', color: 'white' }}>
              <CardContent sx={{ p: 3 }}>
                <Box display="flex" alignItems="center" gap={1.5} mb={2}>
                  <Globe size={24} />
                  <Typography variant="h5" sx={{ fontWeight: 800 }}>Source Ingestion</Typography>
                </Box>
                <Stack spacing={2}>
                  <Box sx={{ p: 2, bgcolor: 'rgba(255,255,255,0.1)', borderRadius: 2 }}>
                    <Typography variant="caption" sx={{ fontWeight: 800, opacity: 0.8 }}>NGX_POSITIONS_DAILY.CSV</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>1,245 Records Loaded</Typography>
                  </Box>
                  <Box sx={{ p: 2, bgcolor: 'rgba(255,255,255,0.1)', borderRadius: 2 }}>
                    <Typography variant="caption" sx={{ fontWeight: 800, opacity: 0.8 }}>CSCS_MEMBER_BAL.TXT</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>Sync Pending • Last 24h</Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>

            <Card>
              <CardContent sx={{ p: 3 }}>
                <Box display="flex" alignItems="center" gap={1.5} mb={3}>
                  <History size={20} color="gray" />
                  <Typography variant="h5" sx={{ fontWeight: 800 }}>Audit Pipeline</Typography>
                </Box>
                <Stack spacing={2}>
                  <Box sx={{ p: 2, borderLeft: '4px solid', borderColor: 'primary.main', bgcolor: 'background.default' }}>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>Break Discovered</Typography>
                    <Typography variant="caption" color="text.secondary">Unity Insurance • ISIN-202 • 10:45</Typography>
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
