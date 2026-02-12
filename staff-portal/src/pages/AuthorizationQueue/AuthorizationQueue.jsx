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
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Collapse,
  Avatar,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Search,
  CheckCircle2,
  XCircle,
  Eye,
  RefreshCw,
  Clock,
  Filter,
  X,
  MoreVertical,
  ShieldCheck,
  AlertCircle,
  User,
} from 'lucide-react';
import { authorizationService } from '../../services/authorizationService';

const statusColors = {
  submitted: { bg: 'hsla(221, 83%, 45%, 0.1)', color: 'primary.main' },
  pending_approval: { bg: 'hsla(43, 96%, 56%, 0.15)', color: 'warning.main' },
  approved: { bg: 'hsla(158, 64%, 42%, 0.15)', color: 'success.main' },
  rejected: { bg: 'hsla(1, 83%, 62%, 0.15)', color: 'error.main' },
};

const currencyFormatter = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  minimumFractionDigits: 2,
});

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
            boxShadow: `0 8px 16px -4px hsla(${color === 'primary' ? '221, 83%, 45%' : color === 'success' ? '158, 64%, 42%' : '43, 96%, 56%'}, 0.3)`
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

export default function AuthorizationQueue() {
  const [authorizations, setAuthorizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAuth, setSelectedAuth] = useState(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [comments, setComments] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchAuthorizations();
    const interval = setInterval(fetchAuthorizations, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchAuthorizations = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await authorizationService.getPendingAuthorizations({ page: 1, limit: 100 });
      const auths = response?.authorizations || response?.instructions || response || [];
      setAuthorizations(Array.isArray(auths) ? auths : []);
    } catch (err) {
      if (err.response?.status === 403) {
        setError('Access denied. Checker role required.');
      } else {
        setError(err.message || 'Failed to load queue');
      }
      setAuthorizations([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredAuthorizations = useMemo(() => {
    return authorizations.filter((auth) => {
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch = !searchTerm ||
        auth.instructionId?.toLowerCase().includes(searchLower) ||
        auth.clientName?.toLowerCase().includes(searchLower) ||
        auth.maker?.toLowerCase().includes(searchLower);
      const matchesStatus = statusFilter === 'all' || auth.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [authorizations, searchTerm, statusFilter]);

  const handleApprove = () => {
    setApproveDialogOpen(true);
  };

  const handleReject = () => {
    setRejectDialogOpen(true);
  };

  const submitApproval = async () => {
    if (!selectedAuth) return;
    setActionLoading(true);
    try {
      await authorizationService.approveAuthorization(
        selectedAuth.instructionId || selectedAuth.requestId,
        comments,
        selectedAuth.type
      );
      addNotification('Request approved successfully', 'success');
      setApproveDialogOpen(false);
      setViewDialogOpen(false);
      await fetchAuthorizations();
    } catch (err) {
      addNotification(`Approval failed: ${err.message}`, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const addNotification = (message, severity = 'info') => {
    setNotifications((prev) => [{ id: Date.now(), message, severity }, ...prev].slice(0, 3));
  };

  if (loading && authorizations.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress thickness={3} />
      </Box>
    );
  }

  return (
    <Box sx={{ animation: 'fadeIn 0.6s ease-out' }}>
      <Box sx={{ mb: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant="h2" sx={{ mb: 1 }}>Authorization Queue</Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 500 }}>
            Unified verification workspace for multi-level transaction security.
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<RefreshCw size={16} />}
          onClick={fetchAuthorizations}
          disabled={loading}
        >
          Sync Queue
        </Button>
      </Box>

      {notifications.map((note) => (
        <Alert key={note.id} severity={note.severity} sx={{ mb: 2, borderRadius: 2 }}>{note.message}</Alert>
      ))}

      <Grid container spacing={3} mb={6}>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Awaiting Review"
            value={authorizations.length}
            icon={<Clock size={22} />}
            color="warning"
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Maker Efficiency"
            value="98.2%"
            icon={<ShieldCheck size={22} />}
            color="primary"
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Avg. Verification Time"
            value="4.5m"
            icon={<AlertCircle size={22} />}
            color="success"
          />
        </Grid>
      </Grid>

      <Card>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ mb: 4, display: 'flex', gap: 2 }}>
            <TextField
              placeholder="Search instructions, makers, or clients..."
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
            <Button
              variant={filtersOpen ? 'contained' : 'outlined'}
              startIcon={<Filter size={18} />}
              onClick={() => setFiltersOpen(!filtersOpen)}
              sx={{ minWidth: 120 }}
            >
              Filters
            </Button>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Request ID / Type</TableCell>
                  <TableCell>Initiator (Maker)</TableCell>
                  <TableCell>Module</TableCell>
                  <TableCell>Action</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Submission Date</TableCell>
                  <TableCell align="right">Verification</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredAuthorizations.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 6, color: 'text.disabled' }}>
                      Authorization queue is clear. No pending items.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAuthorizations.map((auth) => {
                    const status = statusColors[auth.status] || statusColors.pending_approval;
                    return (
                      <TableRow key={auth.instructionId || auth.requestId} hover>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 800 }}>{auth.instructionId || auth.requestId}</Typography>
                          <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>{auth.type?.replace('_', ' ').toUpperCase()}</Typography>
                        </TableCell>
                        <TableCell>
                          <Box display="flex" alignItems="center" gap={1}>
                            <Avatar sx={{ width: 24, height: 24, fontSize: '0.65rem', bgcolor: 'secondary.light', color: 'secondary.main' }}>
                              {auth.maker?.[0] || 'U'}
                            </Avatar>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>{auth.maker || 'System'}</Typography>
                          </Box>
                        </TableCell>
                        <TableCell sx={{ textTransform: 'capitalize', fontSize: '0.85rem' }}>{auth.module}</TableCell>
                        <TableCell sx={{ textTransform: 'capitalize', fontSize: '0.85rem' }}>{auth.action}</TableCell>
                        <TableCell>
                          <Chip
                            label={auth.status?.replace('_', ' ')}
                            size="small"
                            sx={{
                              bgcolor: status.bg,
                              color: status.color,
                              fontWeight: 700,
                              fontSize: '0.6rem',
                              textTransform: 'uppercase'
                            }}
                          />
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.85rem' }}>
                          {auth.createdAt ? new Date(auth.createdAt).toLocaleDateString('en-GB') : '-'}
                        </TableCell>
                        <TableCell align="right">
                          <Button
                            variant="contained"
                            size="small"
                            onClick={() => { setSelectedAuth(auth); setViewDialogOpen(true); }}
                            sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 700 }}
                          >
                            Review
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* View Dialog */}
      <Dialog open={viewDialogOpen} onClose={() => setViewDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
          <Typography variant="h5" sx={{ fontWeight: 800 }}>Review Instruction</Typography>
          <IconButton onClick={() => setViewDialogOpen(false)} size="small"><X size={20} /></IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ bgcolor: 'background.default' }}>
          {selectedAuth && (
            <Stack spacing={3} py={2}>
              <Box sx={{ p: 2.5, bgcolor: 'white', border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
                <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 800, textTransform: 'uppercase', mb: 1, display: 'block' }}>Transaction Identity</Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">ID</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 800 }}>{selectedAuth.instructionId || selectedAuth.requestId}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">Entity</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 800 }}>{selectedAuth.clientId || 'Institutional'}</Typography>
                  </Grid>
                </Grid>
              </Box>

              <Box sx={{ p: 2.5, bgcolor: 'white', border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
                <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 800, textTransform: 'uppercase', mb: 1, display: 'block' }}>Financial Parameters</Typography>
                <Typography variant="body1" sx={{ fontWeight: 500, mb: 1 }}>{selectedAuth.instrumentName || 'N/A'}</Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">Quantity</Typography>
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>{Number(selectedAuth.quantity || 0).toLocaleString()}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">Estimated Value</Typography>
                    <Typography variant="h6" sx={{ fontWeight: 800, color: 'primary.main' }}>
                      {selectedAuth.price ? currencyFormatter.format(Number(selectedAuth.price) * (selectedAuth.quantity || 0)) : '--'}
                    </Typography>
                  </Grid>
                </Grid>
              </Box>
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 2 }}>
          <Button fullWidth variant="outlined" color="error" startIcon={<XCircle size={18} />} onClick={handleReject}>Reject Request</Button>
          <Button fullWidth variant="contained" color="success" startIcon={<CheckCircle2 size={18} />} onClick={handleApprove}>Approve Access</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
