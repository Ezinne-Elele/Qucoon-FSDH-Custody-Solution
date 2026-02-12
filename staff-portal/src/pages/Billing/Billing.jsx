import React, { useEffect, useMemo, useState } from 'react';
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
  Paper,
  IconButton,
  CircularProgress,
} from '@mui/material';
import {
  Calculator,
  DollarSign,
  Mail,
  Receipt,
  ShieldCheck,
  Upload,
  ArrowRight,
  TrendingUp,
  History,
  CheckCircle2,
  FileText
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

export default function Billing() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 500);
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
          <Typography variant="h4" sx={{ mb: 0.5 }}>Revenue Management</Typography>
          <Typography variant="body2">Merchant Bank Fee Schedules • Institutional Billing Repository</Typography>
        </Box>
        <Stack direction="row" spacing={1.5}>
          <Button variant="outlined" startIcon={<Calculator size={14} />} size="small">Re-compute Period</Button>
          <Button variant="contained" endIcon={<ArrowRight size={18} />} size="small">Dispatch Invoices</Button>
        </Stack>
      </Box>

      <Grid container spacing={3} mb={6}>
        <Grid item xs={12} md={4}>
          <StatCard title="Projected Revenue" value="₦45.2M" icon={<TrendingUp size={22} />} />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard title="Invoiced Volume" value="₦38.1M" icon={<FileText size={22} />} color="success" />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard title="Accrued Pending" value="₦7.1M" icon={<History size={22} />} color="secondary" />
        </Grid>
      </Grid>

      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent sx={{ p: 4 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
                <Typography variant="h4" sx={{ fontWeight: 800 }}>Fee Schedules</Typography>
                <Chip label="Active Cycles" color="primary" size="small" sx={{ fontWeight: 800 }} />
              </Box>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Client Entity</TableCell>
                      <TableCell>Product Hub</TableCell>
                      <TableCell align="right">Basis Points</TableCell>
                      <TableCell align="right">Projected Fee</TableCell>
                      <TableCell align="right">Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {[
                      { name: 'Zenith Pensions', product: 'Custody', bps: 12.5, projected: 12500000, status: 'Active' },
                      { name: 'Unity Insurance', product: 'FX Settlement', bps: 8.0, projected: 4200000, status: 'Draft' },
                      { name: 'Sterling Asset', product: 'Lending', bps: 15.0, projected: 8750000, status: 'Active' },
                    ].map((row, i) => (
                      <TableRow key={i} hover>
                        <TableCell sx={{ fontWeight: 800 }}>{row.name}</TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>{row.product}</Typography>
                        </TableCell>
                        <TableCell align="right">{row.bps} bps</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 800 }}>₦{row.projected.toLocaleString()}</TableCell>
                        <TableCell align="right">
                          <Chip label={row.status} size="small" sx={{
                            bgcolor: row.status === 'Active' ? 'hsla(158, 64%, 42%, 0.1)' : 'divider',
                            color: row.status === 'Active' ? 'success.main' : 'text.disabled',
                            fontWeight: 800, fontSize: '0.6rem'
                          }} />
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
                  <DollarSign size={24} />
                  <Typography variant="h5" sx={{ fontWeight: 800 }}>GL Integration</Typography>
                </Box>
                <Stack spacing={2}>
                  <Box sx={{ p: 2, bgcolor: 'rgba(255,255,255,0.1)', borderRadius: 2 }}>
                    <Typography variant="caption" sx={{ fontWeight: 800, opacity: 0.8 }}>ACC-3101: Custody Income</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>₦25,400,000 Linked</Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>

            <Card>
              <CardContent sx={{ p: 3 }}>
                <Box display="flex" alignItems="center" gap={1.5} mb={3}>
                  <ShieldCheck size={20} color="gray" />
                  <Typography variant="h5" sx={{ fontWeight: 800 }}>Override Queue</Typography>
                </Box>
                <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                  <Typography variant="body2" sx={{ fontWeight: 800, mb: 0.5 }}>Fee Waiver Request</Typography>
                  <Typography variant="caption" sx={{ display: 'block', mb: 1 }}>Nova Capital • ₦45,000</Typography>
                  <Stack direction="row" spacing={1}>
                    <Button size="small" variant="contained">Approve</Button>
                    <Button size="small" variant="text">Decline</Button>
                  </Stack>
                </Box>
              </CardContent>
            </Card>
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
}
