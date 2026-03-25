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
  Divider,
  MenuItem,
  Select,
  FormControl,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Bell,
  Calendar,
  CheckCircle2,
  Download,
  Filter,
  RefreshCw,
  Send,
  AlertCircle,
  Zap,
  ArrowRight,
  TrendingUp,
  Activity,
  ChevronRight,
  ShieldCheck,
  FileText
} from 'lucide-react';
import { generateMockCorporateAction, generateMockCorporateActions } from '../../mocks/corporateActions';

const statusColors = {
  pending: { bg: 'rgba(249, 178, 51, 0.1)', color: '#F9B233' },
  active: { bg: 'rgba(1, 51, 153, 0.1)', color: '#013399' },
  closed: { bg: 'rgba(46, 125, 50, 0.1)', color: '#2e7d32' },
  cancelled: { bg: 'rgba(211, 47, 47, 0.1)', color: '#d32f2f' },
};

export default function CorporateActionsPage() {
  const [actions, setActions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [openElection, setOpenElection] = useState(null);
  const [electionChoice, setElectionChoice] = useState('cash');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchActions();
  }, []);

  const fetchActions = () => {
    setLoading(true);
    setError('');
    const timer = setTimeout(() => {
      try {
        setActions(generateMockCorporateActions());
      } catch (err) {
        setError('Failed to synchronize market event feeds');
      } finally {
        setLoading(false);
      }
    }, 800);
    return () => clearTimeout(timer);
  };

  const stats = useMemo(
    () =>
      actions.reduce(
        (acc, action) => {
          acc.total += 1;
          acc[action.status] = (acc[action.status] || 0) + 1;
          return acc;
        },
        { total: 0, pending: 0, active: 0, closed: 0 }
      ),
    [actions]
  );

  const addNotification = (message, severity = 'info') => {
    setNotifications((prev) => [{ id: randomId(), message, severity, timestamp: new Date() }, ...prev].slice(0, 5));
  };

  const recordAudit = (action, targetId, notes) => {
    setAuditLogs((prev) => [{ id: randomId(), action, targetId, notes, timestamp: new Date() }, ...prev].slice(0, 10));
  };

  const handleGenerateEvent = () => {
    const action = generateMockCorporateAction();
    setActions((prev) => [action, ...prev]);
    addNotification(`Manual Event Injected: ${action.actionType} (${action.actionId})`, 'success');
    recordAudit('manual_generate', action.actionId, 'User triggered manual SWIFT mock injection');
  };

  const handleNotify = (action, channel) => {
    const message = `Dispatched client advisory via ${channel.toUpperCase()} for ${action.actionId}`;
    addNotification(message, 'success');
    recordAudit('notification', action.actionId, message);
  };

  const handleReconcile = (action) => {
    const matched = Math.random() > 0.2;
    if (matched) {
      addNotification(`Entitlements matched for ${action.actionId}`, 'success');
      recordAudit('reconciled', action.actionId, 'Sub-ledger validation successful');
    } else {
      addNotification(`Variance detected in entitlements for ${action.actionId}`, 'error');
      recordAudit('reconcile_failure', action.actionId, 'Variance identified against sub-ledger');
    }
  };

  if (loading && actions.length === 0) {
    return (
      <Box display="flex" alignItems="center" justifyContent="center" minHeight="400px">
        <Stack spacing={3} alignItems="center">
          <CircularProgress size={32} thickness={5} sx={{ color: '#013399' }} />
          <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.secondary', letterSpacing: '0.05em' }}>SYNCHRONIZING EVENT REPOSITORY...</Typography>
        </Stack>
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', md: 'flex-end' }} gap={3} mb={4}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.02em' }}>
            Corporate Actions Hub
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
            Unified orchestration of market events, entitlement processing, and client distributions.
          </Typography>
        </Box>
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            onClick={fetchActions}
            startIcon={<RefreshCw size={18} />}
            sx={{ height: 44, borderRadius: 2, fontWeight: 700, px: 3 }}
          >
            SYNC LIVE FEEDS
          </Button>
          <Button
            variant="contained"
            onClick={handleGenerateEvent}
            startIcon={<Zap size={18} />}
            sx={{ height: 44, borderRadius: 2, fontWeight: 800, px: 3, bgcolor: '#013399' }}
          >
            INJECT EVENT
          </Button>
        </Stack>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 4, borderRadius: 3 }}>{error}</Alert>}

      <Grid container spacing={3} mb={5}>
        <StatItem label="Total Lifecycle Events" value={stats.total} suffix="MANDATES" color="#013399" icon={Activity} />
        <StatItem label="Active Distributions" value={stats.active} suffix="PROCESSING" color="#2196f3" icon={TrendingUp} />
        <StatItem label="Pending Validation" value={stats.pending} suffix="STAGED" color="#F9B233" icon={ShieldCheck} />
      </Grid>

      <Grid container spacing={4}>
        <Grid item xs={12} lg={8}>
          <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 3, textTransform: 'uppercase', color: 'text.secondary', display: 'flex', alignItems: 'center', gap: 1 }}>
            <Calendar size={18} /> Market Event Timeline
          </Typography>
          <Stack spacing={3}>
            {actions.map((action) => (
              <EventCard
                key={action.actionId}
                action={action}
                onNotify={handleNotify}
                onReconcile={handleReconcile}
                onElect={() => setOpenElection(action)}
              />
            ))}
          </Stack>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Stack spacing={4}>
            <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3 }}>
              <CardContent sx={{ p: 3 }}>
                <Box display="flex" alignItems="center" gap={1.5} mb={3}>
                  <Bell size={20} color="#013399" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, textTransform: 'uppercase' }}>Recent Advisories</Typography>
                </Box>
                <Stack spacing={2}>
                  {notifications.map((notif) => (
                    <Box key={notif.id} sx={{ p: 2, borderRadius: 2, bgcolor: notif.severity === 'success' ? 'rgba(46, 125, 50, 0.04)' : 'rgba(1, 51, 153, 0.03)', borderLeft: '3px solid', borderColor: notif.severity === 'success' ? '#2e7d32' : '#013399' }}>
                      <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.8rem' }}>{notif.message}</Typography>
                      <Typography variant="caption" sx={{ opacity: 0.6, fontWeight: 500 }}>{notif.timestamp.toLocaleTimeString()}</Typography>
                    </Box>
                  ))}
                  {notifications.length === 0 && <Typography variant="caption" sx={{ opacity: 0.5, textAlign: 'center' }}>No recent dispatch alerts.</Typography>}
                </Stack>
              </CardContent>
            </Card>

            <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3, bgcolor: '#013399', color: '#fff' }}>
              <CardContent sx={{ p: 3 }}>
                <Box display="flex" alignItems="center" gap={1.5} mb={3}>
                  <Download size={20} />
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, textTransform: 'uppercase' }}>Export & Reporting</Typography>
                </Box>
                <Stack spacing={2}>
                  <Button variant="contained" fullWidth sx={{ bgcolor: 'rgba(255,255,255,0.1)', '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' }, fontWeight: 700, textTransform: 'none' }}>Event Master List (XLS)</Button>
                  <Button variant="contained" fullWidth sx={{ bgcolor: 'rgba(255,255,255,0.1)', '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' }, fontWeight: 700, textTransform: 'none' }}>Client Entitlements Report</Button>
                </Stack>
              </CardContent>
            </Card>

            <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 3, textTransform: 'uppercase', color: 'text.secondary' }}>Governance Trail</Typography>
                <Stack spacing={1.5}>
                  {auditLogs.map((log) => (
                    <Box key={log.id} sx={{ p: 1, borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                      <Typography variant="caption" sx={{ fontWeight: 800, textTransform: 'uppercase', color: '#013399', display: 'block' }}>{log.action.replace('_', ' ')}</Typography>
                      <Typography variant="body2" sx={{ fontSize: '0.75rem', fontWeight: 500 }}>{log.notes}</Typography>
                      <Typography variant="caption" sx={{ opacity: 0.5 }}>{log.timestamp.toLocaleTimeString()}</Typography>
                    </Box>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </Grid>
      </Grid>

      <ElectionDialog open={!!openElection} action={openElection} onClose={() => setOpenElection(null)} choice={electionChoice} onChoiceChange={setElectionChoice} />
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
          <Typography variant="h4" sx={{ fontWeight: 800, color: color, letterSpacing: '-0.02em' }}>{value.toLocaleString()}</Typography>
        </CardContent>
      </Card>
    </Grid>
  );
}

function EventCard({ action, onNotify, onReconcile, onElect }) {
  const status = statusColors[action.status] || statusColors.pending;

  return (
    <Card className="hover-lift" sx={{ border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.02)', borderRadius: 4, overflow: 'hidden' }}>
      <Box sx={{ bgcolor: status.bg, p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <Box sx={{ p: 1, borderRadius: 2, bgcolor: '#fff', display: 'flex' }}>
            {action.actionType === 'DIVIDEND' ? <TrendingUp size={18} color={status.color} /> : <Zap size={18} color={status.color} />}
          </Box>
          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 900, color: status.color, letterSpacing: '0.05em' }}>{action.actionId}</Typography>
            <Typography variant="caption" sx={{ fontWeight: 600, color: status.color, opacity: 0.8 }}>{action.title}</Typography>
          </Box>
        </Stack>
        <Chip label={action.status.toUpperCase()} size="small" sx={{ fontWeight: 900, bgcolor: '#fff', color: status.color, fontSize: '0.65rem' }} />
      </Box>
      <CardContent sx={{ p: 3 }}>
        <Grid container spacing={4}>
          <Grid item xs={12} md={3}>
            <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', display: 'block', mb: 0.5 }}>ANNOUNCEMENT</Typography>
            <Typography variant="body2" sx={{ fontWeight: 800 }}>{new Date(action.announcementDate).toDateString()}</Typography>
          </Grid>
          <Grid item xs={12} md={3}>
            <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', display: 'block', mb: 0.5 }}>RECORD DATE</Typography>
            <Typography variant="body2" sx={{ fontWeight: 800 }}>{new Date(action.recordDate).toDateString()}</Typography>
          </Grid>
          <Grid item xs={12} md={3}>
            <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', display: 'block', mb: 0.5 }}>PAYMENT DATE</Typography>
            <Typography variant="body2" sx={{ fontWeight: 800, color: '#013399' }}>{new Date(action.paymentDate).toDateString()}</Typography>
          </Grid>
          <Grid item xs={12} md={3} sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
            <Stack direction="row" spacing={1}>
              <Tooltip title="Dispatch Advisories">
                <IconButton size="small" onClick={() => onNotify(action, 'email')} sx={{ color: '#013399', bgcolor: 'rgba(1, 51, 153, 0.05)' }}><Send size={16} /></IconButton>
              </Tooltip>
              <Tooltip title="Reconcile Entitlements">
                <IconButton size="small" onClick={() => onReconcile(action)} sx={{ color: '#2e7d32', bgcolor: 'rgba(46, 125, 50, 0.05)' }}><CheckCircle2 size={16} /></IconButton>
              </Tooltip>
              {action.actionType === 'CHOICE_DIVIDEND' && (
                <Button size="small" variant="contained" onClick={onElect} sx={{ fontWeight: 800, textTransform: 'none', bgcolor: '#F9B233', '&:hover': { bgcolor: '#e0a02e' } }}>ELECTION</Button>
              )}
            </Stack>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
}

function ElectionDialog({ open, action, onClose, choice, onChoiceChange }) {
  if (!action) return null;
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 4, p: 1 } }}>
      <DialogTitle sx={{ fontWeight: 800 }}>Client Election: {action.actionId}</DialogTitle>
      <DialogContent>
        <Typography variant="body2" sx={{ mb: 3, fontWeight: 500, color: 'text.secondary' }}>Choose the distribution method for the selected choice dividend event.</Typography>
        <FormControl fullWidth>
          <Select value={choice} onChange={(e) => onChoiceChange(e.target.value)} size="small" sx={{ borderRadius: 2 }}>
            <MenuItem value="cash">CASH DISTRIBUTION</MenuItem>
            <MenuItem value="stock">SCRIP / STOCK OPTION</MenuItem>
            <MenuItem value="mixed">MIXED ENTITLEMENT</MenuItem>
          </Select>
        </FormControl>
      </DialogContent>
      <DialogActions sx={{ p: 3 }}>
        <Button onClick={onClose} sx={{ fontWeight: 800 }}>CANCEL</Button>
        <Button variant="contained" fullWidth onClick={onClose} sx={{ bgcolor: '#013399', fontWeight: 900, borderRadius: 2 }}>COMMIT ELECTION</Button>
      </DialogActions>
    </Dialog>
  );
}

function randomId() { return Math.random().toString(36).substring(2, 9).toUpperCase(); }
