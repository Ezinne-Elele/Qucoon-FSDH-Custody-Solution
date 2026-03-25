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
} from 'lucide-react';
import { authorizationService } from '../../services/authorizationService';

const statusColors = {
  submitted: { bg: 'hsla(221, 83%, 53%, 0.1)', color: 'hsl(221, 83%, 53%)' },
  pending_approval: { bg: 'hsla(38, 92%, 50%, 0.15)', color: 'hsl(38, 92%, 45%)' },
  approved: { bg: 'hsla(142, 52%, 45%, 0.15)', color: 'hsl(142, 52%, 35%)' },
  rejected: { bg: 'hsla(0, 65%, 55%, 0.15)', color: 'hsl(0, 65%, 45%)' },
};

const currencyFormatter = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  minimumFractionDigits: 2,
});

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

  // Filter states
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [moduleFilter, setModuleFilter] = useState('all');
  const [actionFilter, setActionFilter] = useState('all');
  const [makerFilter, setMakerFilter] = useState('');

  useEffect(() => {
    fetchAuthorizations();
    const interval = setInterval(fetchAuthorizations, 30000); // Auto-refresh every 30s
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
      console.error('Error fetching authorizations:', err);
      if (err.response?.status === 403) {
        setError('Verification Access Denied: Requires Checker/Admin Privileges');
      } else {
        setError(err.message || 'Failed to sync verification queue');
      }
      setAuthorizations([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredAuthorizations = useMemo(() => {
    if (!Array.isArray(authorizations)) return [];
    return authorizations.filter((auth) => {
      if (!auth) return false;
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch =
        !searchTerm ||
        auth.instructionId?.toLowerCase().includes(searchLower) ||
        auth.requestId?.toLowerCase().includes(searchLower) ||
        auth.clientId?.toLowerCase().includes(searchLower) ||
        auth.clientName?.toLowerCase().includes(searchLower) ||
        auth.maker?.toLowerCase().includes(searchLower);

      const matchesStatus = statusFilter === 'all' || auth.status === statusFilter;
      const matchesModule = moduleFilter === 'all' || auth.module === moduleFilter;
      const matchesAction = actionFilter === 'all' || auth.action === actionFilter;
      const matchesMaker = !makerFilter || (auth.maker || '').toLowerCase().includes(makerFilter.toLowerCase());

      return matchesSearch && matchesStatus && matchesModule && matchesAction && matchesMaker;
    });
  }, [authorizations, searchTerm, statusFilter, moduleFilter, actionFilter, makerFilter]);

  const uniqueStatuses = useMemo(() => [...new Set(authorizations.map(auth => auth?.status).filter(Boolean))].sort(), [authorizations]);
  const uniqueModules = useMemo(() => [...new Set(authorizations.map(auth => auth?.module).filter(Boolean))].sort(), [authorizations]);
  const uniqueActions = useMemo(() => [...new Set(authorizations.map(auth => auth?.action).filter(Boolean))].sort(), [authorizations]);

  const clearFilters = () => {
    setStatusFilter('all');
    setModuleFilter('all');
    setActionFilter('all');
    setMakerFilter('');
    setSearchTerm('');
  };

  const hasActiveFilters = statusFilter !== 'all' || moduleFilter !== 'all' || actionFilter !== 'all' || makerFilter || searchTerm;

  const handleViewDetails = (auth) => {
    setSelectedAuth(auth);
    setViewDialogOpen(true);
    setComments('');
    setRejectionReason('');
  };

  const handleApprove = () => { setViewDialogOpen(false); setApproveDialogOpen(true); };
  const handleReject = () => { setViewDialogOpen(false); setRejectDialogOpen(true); };

  const submitApproval = async () => {
    if (!selectedAuth) return;
    setActionLoading(true);
    try {
      await authorizationService.approveAuthorization(
        selectedAuth.instructionId || selectedAuth.requestId,
        comments,
        selectedAuth.type
      );
      addNotification(`Mandate Verified & Approved: ${selectedAuth.instructionId || selectedAuth.requestId}`, 'success');
      setApproveDialogOpen(false);
      setSelectedAuth(null);
      await fetchAuthorizations();
    } catch (err) {
      addNotification(`Verification Error: ${err.message}`, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const submitRejection = async () => {
    if (!selectedAuth || !rejectionReason.trim()) return;
    setActionLoading(true);
    try {
      await authorizationService.rejectAuthorization(
        selectedAuth.instructionId || selectedAuth.requestId,
        rejectionReason,
        selectedAuth.type
      );
      addNotification(`Mandate Deployment Rejected: ${selectedAuth.instructionId || selectedAuth.requestId}`, 'info');
      setRejectDialogOpen(false);
      setSelectedAuth(null);
      await fetchAuthorizations();
    } catch (err) {
      addNotification(`Rejection Failed: ${err.message}`, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const addNotification = (message, severity = 'info') => {
    setNotifications((prev) => [{ id: Date.now(), message, severity, timestamp: new Date() }, ...prev].slice(0, 5));
  };

  const pendingCount = authorizations.filter(a => ['pending', 'pending_approval', 'submitted'].includes(a.status)).length;

  return (
    <Box>
      <Box
        display="flex"
        flexDirection={{ xs: 'column', md: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', md: 'flex-end' }}
        gap={3}
        mb={4}
      >
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.02em', color: 'hsl(222, 47%, 11%)' }}>
            Compliance & Verification Queue
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
            Multi-signature authorization workflow for client directives, account closures, and trade validations.
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<RefreshCw size={16} className={loading ? 'animate-spin' : ''} />}
          onClick={fetchAuthorizations}
          disabled={loading}
          sx={{ height: 44, px: 3, fontWeight: 700, borderRadius: 2 }}
        >
          {loading ? 'SYNCING...' : 'SYNC QUEUE'}
        </Button>
      </Box>

      {notifications.length > 0 && (
        <Stack spacing={1.5} mb={4}>
          {notifications.map((note) => (
            <Alert
              key={note.id}
              severity={note.severity}
              variant="outlined"
              onClose={() => setNotifications((prev) => prev.filter((n) => n.id !== note.id))}
              sx={{
                borderRadius: 2,
                bgcolor: note.severity === 'success' ? 'rgba(46, 125, 50, 0.05)' : 'rgba(211, 47, 47, 0.05)',
                border: '1px solid',
                borderColor: note.severity === 'success' ? 'rgba(46, 125, 50, 0.1)' : 'rgba(211, 47, 47, 0.1)',
                fontWeight: 600
              }}
            >
              {note.message}
            </Alert>
          ))}
        </Stack>
      )}

      {error && (
        <Alert severity="error" variant="filled" sx={{ mb: 4, borderRadius: 2, fontWeight: 600 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3} mb={5}>
        <Grid item xs={12} sm={6} md={4}>
          <Card className="hover-lift" sx={{ border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', position: 'relative', overflow: 'hidden' }}>
            <Box sx={{ position: 'absolute', right: -20, top: -20, p: 4, borderRadius: '50%', bgcolor: 'rgba(249, 178, 51, 0.05)' }}>
              <Clock size={64} color="rgba(249, 178, 51, 0.1)" />
            </Box>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.1em', display: 'block', mb: 1 }}>
                Pending Review
              </Typography>
              <Typography variant="h2" sx={{ fontWeight: 800, color: '#F9B233', lineHeight: 1 }}>
                {pendingCount}
              </Typography>
              <Typography variant="caption" sx={{ mt: 1, display: 'block', fontWeight: 600, color: 'text.secondary' }}>
                ITEMS AWAITING CHECKER
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3 }}>
        <CardContent sx={{ p: 0 }}>
          <Box sx={{ p: 3, borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
            <Stack direction="row" spacing={2} alignItems="center">
              <TextField
                placeholder="Search by ID, Maker, Module or Action..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                size="small"
                fullWidth
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search size={18} color="#013399" />
                    </InputAdornment>
                  ),
                  sx: {
                    borderRadius: 2,
                    bgcolor: 'rgba(0,0,0,0.02)',
                    '& fieldset': { border: 'none' }
                  }
                }}
              />
              <Button
                variant={filtersOpen ? 'contained' : 'outlined'}
                startIcon={<Filter size={16} />}
                onClick={() => setFiltersOpen(!filtersOpen)}
                sx={{ borderRadius: 2, height: 40, px: 3, fontWeight: 700 }}
              >
                FILTERS
              </Button>
            </Stack>

            <Collapse in={filtersOpen}>
              <Box sx={{ mt: 3, p: 3, bgcolor: 'rgba(0,0,0,0.015)', borderRadius: 2, border: '1px solid rgba(0,0,0,0.05)' }}>
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6} md={3}>
                    <FormControl fullWidth size="small">
                      <InputLabel sx={{ fontWeight: 700, fontSize: '0.75rem', transform: 'translate(14px, -9px) scale(0.75)' }}>WORKFLOW STATE</InputLabel>
                      <Select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        sx={{ borderRadius: 2, bgcolor: '#fff' }}
                      >
                        <MenuItem value="all">Global Portfolio</MenuItem>
                        {uniqueStatuses.map((status) => (
                          <MenuItem key={status} value={status}>
                            {status.replace('_', ' ').toUpperCase()}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  {/* ... other filters ... */}
                </Grid>
                {hasActiveFilters && (
                  <Button
                    variant="text"
                    color="error"
                    size="small"
                    onClick={clearFilters}
                    sx={{ mt: 2, fontWeight: 700 }}
                  >
                    RESET ALL FILTERS
                  </Button>
                )}
              </Box>
            </Collapse>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'rgba(0,0,0,0.01)' }}>
                  <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'text.secondary' }}>Queue ID</TableCell>
                  <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'text.secondary' }}>Initiating Maker</TableCell>
                  <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'text.secondary' }}>Business Unit</TableCell>
                  <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'text.secondary' }}>Mandate Action</TableCell>
                  <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'text.secondary' }}>Workflow Status</TableCell>
                  <TableCell align="right" sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'text.secondary' }}>Operations</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredAuthorizations.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 10 }}>
                      <Box sx={{ opacity: 0.3, textAlign: 'center' }}>
                        <CheckCircle2 size={48} style={{ marginBottom: 16 }} />
                        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>VERIFICATION QUEUE CLEAR</Typography>
                        <Typography variant="body2">Synchronize to check for new directives</Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAuthorizations.map((auth, index) => {
                    const queueId = `V-${String(index + 1).padStart(3, '0')}`;
                    return (
                      <TableRow key={auth.instructionId || auth.requestId} hover sx={{ '&:last-child td': { border: 0 } }}>
                        <TableCell sx={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#013399' }}>{queueId}</TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>{auth.requestedByUsername || auth.maker || 'SYSTEM'}</Typography>
                          <Typography variant="caption" color="text.secondary">{auth.instructionId || auth.requestId}</Typography>
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>{auth.module || 'Global'}</TableCell>
                        <TableCell sx={{ fontWeight: 600, textTransform: 'capitalize' }}>{auth.action || 'Manual Audit'}</TableCell>
                        <TableCell>
                          <Chip
                            label={auth.status?.replace('_', ' ').toUpperCase() || 'PENDING'}
                            size="small"
                            sx={{
                              height: 20,
                              fontSize: '0.654rem',
                              fontWeight: 800,
                              minWidth: 80,
                              bgcolor: auth.status === 'approved' ? 'rgba(46, 125, 50, 0.1)' :
                                auth.status === 'rejected' ? 'rgba(211, 47, 47, 0.1)' : 'rgba(249, 178, 51, 0.1)',
                              color: auth.status === 'approved' ? '#2e7d32' :
                                auth.status === 'rejected' ? '#d32f2f' : '#F9B233',
                            }}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Button
                            variant="text"
                            onClick={() => handleViewDetails(auth)}
                            sx={{ fontWeight: 800, fontSize: '0.7rem', color: '#013399' }}
                          >
                            REVIEW DETAIL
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

      {/* Review Dialog */}
      <Dialog
        open={viewDialogOpen}
        onClose={() => setViewDialogOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3, p: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: 800 }}>MANDATE AUDIT REVIEW</DialogTitle>
        <DialogContent dividers sx={{ borderTop: '1px solid rgba(0,0,0,0.06)' }}>
          {selectedAuth && (
            <Box sx={{ py: 2 }}>
              <Grid container spacing={4}>
                <Grid item xs={12} md={6}>
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', color: 'text.secondary', display: 'block', mb: 0.5 }}>Directive Type</Typography>
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>{selectedAuth.action?.toUpperCase() || 'GENERAL INSTRUCTION'}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', color: 'text.secondary', display: 'block', mb: 0.5 }}>Reference Identity</Typography>
                    <Typography sx={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: '#013399' }}>{selectedAuth.instructionId || selectedAuth.requestId}</Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Card sx={{ bgcolor: 'rgba(0,0,0,0.02)', border: 'none', p: 2 }}>
                    <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', color: 'text.secondary', display: 'block', mb: 1.5 }}>Submission Integrity</Typography>
                    <Stack spacing={1.5}>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="caption" sx={{ fontWeight: 600 }}>Initiated By:</Typography>
                        <Typography variant="caption" sx={{ fontWeight: 700 }}>{selectedAuth.maker || 'SYSTEM'}</Typography>
                      </Box>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="caption" sx={{ fontWeight: 600 }}>System Module:</Typography>
                        <Typography variant="caption" sx={{ fontWeight: 700 }}>{selectedAuth.module || 'Global'}</Typography>
                      </Box>
                    </Stack>
                  </Card>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ p: 2.5, borderRadius: 2, bgcolor: 'rgba(1, 51, 153, 0.03)', border: '1px solid rgba(1, 51, 153, 0.08)' }}>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: '#013399', textTransform: 'uppercase', display: 'block', mb: 1 }}>Audit trail / Justification</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500, lineHeight: 1.6 }}>
                      {selectedAuth.reason || 'No automated justification provided for this directive.'}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 2 }}>
          <Button onClick={() => setViewDialogOpen(false)} sx={{ fontWeight: 700, color: 'text.secondary' }}>DISMISS</Button>
          <Box flexGrow={1} />
          <Button
            variant="outlined"
            color="error"
            onClick={handleReject}
            sx={{ fontWeight: 800, borderRadius: 2 }}
          >
            DECLINE
          </Button>
          <Button
            variant="contained"
            onClick={handleApprove}
            sx={{ fontWeight: 800, borderRadius: 2, px: 4 }}
          >
            AUTHORIZE MANDATE
          </Button>
        </DialogActions>
      </Dialog>

      {/* Approve Dialog */}
      <Dialog open={approveDialogOpen} onClose={() => setApproveDialogOpen(false)} PaperProps={{ sx: { borderRadius: 3, p: 1 } }}>
        <DialogTitle sx={{ fontWeight: 800 }}>AUTHORIZATION CONFIRMATION</DialogTitle>
        <DialogContent>
          <Alert severity="success" variant="outlined" sx={{ mb: 3, borderRadius: 2, fontWeight: 600 }}>
            You are executing a binding financial directive. This will initiate automated settlement processes.
          </Alert>
          <TextField
            fullWidth
            multiline
            rows={3}
            placeholder="Document audit notes for this verification..."
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            InputProps={{ sx: { borderRadius: 2 } }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 2 }}>
          <Button onClick={() => setApproveDialogOpen(false)} sx={{ fontWeight: 700 }}>CANCEL</Button>
          <Button
            variant="contained"
            onClick={submitApproval}
            disabled={actionLoading}
            sx={{ fontWeight: 800, borderRadius: 2, px: 4 }}
          >
            {actionLoading ? 'EXECUTING...' : 'COMPLETE AUTHORIZATION'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onClose={() => setRejectDialogOpen(false)} PaperProps={{ sx: { borderRadius: 3, p: 1 } }}>
        <DialogTitle sx={{ fontWeight: 800, color: 'error.main' }}>DECLINE DIRECTIVE</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 3, fontWeight: 500 }}>
            Rejecting this item will halt the lifecycle of this mandate and notify the initiating maker.
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={3}
            label="REJECTION JUSTIFICATION"
            placeholder="Explain why this directive was declined..."
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            required
            error={!rejectionReason.trim()}
            InputProps={{ sx: { borderRadius: 2 } }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 2 }}>
          <Button onClick={() => setRejectDialogOpen(false)} sx={{ fontWeight: 700 }}>CANCEL</Button>
          <Button
            variant="contained"
            color="error"
            onClick={submitRejection}
            disabled={actionLoading || !rejectionReason.trim()}
            sx={{ fontWeight: 800, borderRadius: 2, px: 4 }}
          >
            {actionLoading ? 'PROCESSING...' : 'CONFIRM REJECTION'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
