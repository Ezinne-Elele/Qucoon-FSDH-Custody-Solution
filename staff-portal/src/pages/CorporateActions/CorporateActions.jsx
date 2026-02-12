import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Stack,
  TextField,
  Typography,
  IconButton,
} from '@mui/material';
import {
  Bell,
  Calendar,
  CheckCircle2,
  Download,
  ArrowRight,
  History,
  Info,
  Layers,
  Zap
} from 'lucide-react';
import { generateMockCorporateAction, generateMockCorporateActions } from '../../mocks/corporateActions';

const statusColors = {
  pending: { bg: 'hsla(38, 92%, 50%, 0.1)', color: 'warning.main' },
  active: { bg: 'hsla(221, 83%, 45%, 0.1)', color: 'primary.main' },
  closed: { bg: 'hsla(158, 64%, 42%, 0.1)', color: 'success.main' },
  cancelled: { bg: 'hsla(1, 83%, 62%, 0.1)', color: 'error.main' },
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

export default function CorporateActionsPage() {
  const [actions, setActions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [openElection, setOpenElection] = useState(null);
  const [electionChoice, setElectionChoice] = useState('cash');

  useEffect(() => {
    const timer = setTimeout(() => {
      setActions(generateMockCorporateActions());
      setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const stats = useMemo(() => {
    return actions.reduce((acc, a) => {
      acc.total++;
      acc[a.status] = (acc[a.status] || 0) + 1;
      return acc;
    }, { total: 0, pending: 0, active: 0, closed: 0 });
  }, [actions]);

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
          <Typography variant="h4" sx={{ mb: 0.5 }}>Corporate Mandates</Typography>
          <Typography variant="body2">Merchant Bank Event Tracking • Mandatory Elective Repository</Typography>
        </Box>
        <Stack direction="row" spacing={1.5}>
          <Button variant="outlined" startIcon={<Download size={14} />} size="small">Export Schedule</Button>
          <Button variant="contained" startIcon={<Zap size={14} />} size="small">SWIFT Sync</Button>
        </Stack>
      </Box>

      <Grid container spacing={3} mb={6}>
        <Grid item xs={12} md={3}>
          <StatCard title="Total Events" value={stats.total} icon={<Layers size={22} />} />
        </Grid>
        <Grid item xs={12} md={3}>
          <StatCard title="Awaiting Allocation" value={stats.pending} icon={<Zap size={22} />} color="warning" />
        </Grid>
        <Grid item xs={12} md={3}>
          <StatCard title="Live Distributions" value={stats.active} icon={<History size={22} />} color="secondary" />
        </Grid>
        <Grid item xs={12} md={3}>
          <StatCard title="Settled Actions" value={stats.closed} icon={<CheckCircle2 size={22} />} color="success" />
        </Grid>
      </Grid>

      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          <Typography variant="h6" sx={{ mb: 3 }}>Mandatory Event Feed</Typography>
          <Stack spacing={2}>
            {actions.map((action) => {
              const status = statusColors[action.status] || statusColors.pending;
              return (
                <Card key={action.actionId} sx={{ position: 'relative' }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                      <Box>
                        <Chip label={action.actionType?.replace('_', ' ')} color="primary" size="small" sx={{ fontWeight: 800, textTransform: 'uppercase', mb: 1 }} />
                        <Typography variant="h5" sx={{ fontWeight: 800 }}>{action.title}</Typography>
                        <Typography variant="body2" sx={{ color: 'text.disabled', fontFamily: 'monospace' }}>ISIN: {action.isin}</Typography>
                      </Box>
                      <Chip label={action.status} sx={{ bgcolor: status.bg, color: status.color, fontWeight: 800, textTransform: 'uppercase', fontSize: '0.65rem' }} />
                    </Box>
                    <Grid container spacing={2} mb={3}>
                      <Grid item xs={4}>
                        <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 800 }}>EX-DATE</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>{new Date(action.exDate).toLocaleDateString()}</Typography>
                      </Grid>
                      <Grid item xs={4}>
                        <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 800 }}>PAYMENT DATE</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>{new Date(action.paymentDate).toLocaleDateString()}</Typography>
                      </Grid>
                      <Grid item xs={4}>
                        <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 800 }}>SOURCE</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>{action.source || 'SWIFT MT564'}</Typography>
                      </Grid>
                    </Grid>
                    <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>Election Status: <strong>{action.electionStatus || 'Required'}</strong></Typography>
                      <Button size="small" variant="contained" endIcon={<ArrowRight size={14} />}>Process Election</Button>
                    </Box>
                  </CardContent>
                </Card>
              );
            })}
          </Stack>
        </Grid>

        <Grid item xs={12} md={4}>
          <Stack spacing={4}>
            <Card>
              <CardContent sx={{ p: 3 }}>
                <Box display="flex" alignItems="center" gap={1.5} mb={3}>
                  <Bell size={20} color="gray" />
                  <Typography variant="h5" sx={{ fontWeight: 800 }}>Live Notifications</Typography>
                </Box>
                <Stack spacing={2}>
                  <Box sx={{ p: 2, bgcolor: 'primary.light', borderRadius: 2, color: 'primary.main' }}>
                    <Typography variant="body2" sx={{ fontWeight: 800 }}>New Dividend: MT-2045</Typography>
                    <Typography variant="caption">Source: Nigeria Stock Exchange</Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>

            <Card>
              <CardContent sx={{ p: 3 }}>
                <Box display="flex" alignItems="center" gap={1.5} mb={3}>
                  <Info size={20} color="gray" />
                  <Typography variant="h5" sx={{ fontWeight: 800 }}>Audit Log</Typography>
                </Box>
                <Stack spacing={1.5}>
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <Box sx={{ height: 10, width: 10, borderRadius: '50%', bgcolor: 'success.main', mt: 0.5 }} />
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>Election Submission</Typography>
                      <Typography variant="caption" color="text.secondary">Asset: Zenith Bank Plc • 09:25</Typography>
                    </Box>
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
