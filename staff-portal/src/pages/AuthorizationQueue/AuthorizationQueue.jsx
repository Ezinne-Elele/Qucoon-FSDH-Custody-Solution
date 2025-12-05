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
} from '@mui/material';
import {
  Search,
  CheckCircle2,
  XCircle,
  Eye,
  RefreshCw,
  Clock,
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
      setAuthorizations(response.authorizations || response.instructions || []);
    } catch (err) {
      if (err.response?.status === 403) {
        setError('Access denied. You need checker or admin role to view authorizations.');
      } else {
        setError(err.message || 'Failed to load pending authorizations');
      }
      console.error('Error fetching authorizations:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredAuthorizations = useMemo(() => {
    return authorizations.filter((auth) => {
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch =
        auth.instructionId?.toLowerCase().includes(searchLower) ||
        auth.clientId?.toLowerCase().includes(searchLower) ||
        auth.maker?.toLowerCase().includes(searchLower) ||
        auth.module?.toLowerCase().includes(searchLower) ||
        auth.action?.toLowerCase().includes(searchLower) ||
        auth.isin?.toLowerCase().includes(searchLower) ||
        auth.instrumentName?.toLowerCase().includes(searchLower) ||
        auth.status?.toLowerCase().includes(searchLower);
      return matchesSearch;
    });
  }, [authorizations, searchTerm]);

  const handleViewDetails = (auth) => {
    setSelectedAuth(auth);
    setViewDialogOpen(true);
    // Reset approval/rejection state when opening view
    setComments('');
    setRejectionReason('');
  };

  const handleApprove = () => {
    if (!selectedAuth) return;
    setViewDialogOpen(false); // Close view dialog
    setApproveDialogOpen(true);
  };

  const handleReject = () => {
    if (!selectedAuth) return;
    setViewDialogOpen(false); // Close view dialog
    setRejectDialogOpen(true);
  };

  const submitApproval = async () => {
    if (!selectedAuth) return;
    
    setActionLoading(true);
    try {
      const result = await authorizationService.approveAuthorization(selectedAuth.instructionId, comments);
      addNotification(
        `Instruction ${selectedAuth.instructionId} approved. Trade ${result.trade?.tradeId} created.`,
        'success'
      );
      setApproveDialogOpen(false);
      setViewDialogOpen(false);
      setSelectedAuth(null);
      setComments('');
      await fetchAuthorizations();
    } catch (err) {
      addNotification(`Failed to approve: ${err.message}`, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const submitRejection = async () => {
    if (!selectedAuth || !rejectionReason.trim()) {
      addNotification('Please provide a rejection reason', 'warning');
      return;
    }
    
    setActionLoading(true);
    try {
      await authorizationService.rejectAuthorization(selectedAuth.instructionId, rejectionReason);
      addNotification(`Instruction ${selectedAuth.instructionId} rejected`, 'info');
      setRejectDialogOpen(false);
      setViewDialogOpen(false);
      setSelectedAuth(null);
      setRejectionReason('');
      await fetchAuthorizations();
    } catch (err) {
      addNotification(`Failed to reject: ${err.message}`, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const addNotification = (message, severity = 'info') => {
    setNotifications((prev) => [{ id: Date.now(), message, severity, timestamp: new Date() }, ...prev].slice(0, 5));
  };

  const pendingCount = useMemo(() => authorizations.length, [authorizations]);

  if (loading && authorizations.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', md: 'center' }} gap={2} mb={3}>
        <Box>
          <Typography variant="h4" sx={{ fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700, color: 'hsl(222, 47%, 11%)' }}>
            Authorization Queue
          </Typography>
          <Typography variant="body2" sx={{ color: 'hsl(222, 20%, 40%)' }}>
            Review and approve client instructions. All system authorizations are processed here.
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<RefreshCw size={16} />}
          onClick={fetchAuthorizations}
          disabled={loading}
        >
          Refresh
        </Button>
      </Box>

      {notifications.length > 0 && (
        <Stack spacing={1} mb={2}>
          {notifications.map((note) => (
            <Alert
              key={note.id}
              severity={note.severity}
              onClose={() => setNotifications((prev) => prev.filter((n) => n.id !== note.id))}
            >
              {note.message}
            </Alert>
          ))}
        </Stack>
      )}

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="body2" sx={{ color: 'hsl(222, 20%, 40%)', mb: 1 }}>
                Pending Authorization
              </Typography>
              <Typography variant="h4" sx={{ fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700, color: 'hsl(38, 92%, 45%)' }}>
                {pendingCount}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card>
        <CardContent>
          <Box display="flex" gap={2} mb={2}>
            <TextField
              placeholder="Search by instruction ID, maker, module, action, status..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              size="small"
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search size={16} />
                  </InputAdornment>
                ),
              }}
            />
          </Box>

          <TableContainer component={Paper} sx={{ border: '1px solid hsl(214, 32%, 91%)' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Queue ID</TableCell>
                  <TableCell>Maker</TableCell>
                  <TableCell>Module</TableCell>
                  <TableCell>Action</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Created At</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredAuthorizations.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 4, color: 'hsl(222, 20%, 40%)' }}>
                      No pending authorizations
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAuthorizations.map((auth, index) => {
                    const statusStyle = statusColors[auth.status] || statusColors.pending_approval;
                    const createdAt = auth.createdAt
                      ? new Date(auth.createdAt).toLocaleDateString('en-GB', { 
                          day: '2-digit', 
                          month: '2-digit', 
                          year: 'numeric'
                        })
                      : '-';
                    
                    // Determine maker: if it's a client instruction, show clientId, otherwise show submittedBy/createdBy
                    const maker = auth.clientId || auth.submittedBy || auth.createdBy || 'N/A';
                    const module = 'Client Instruction Module';
                    const action = 'Instruction Approval';
                    
                    // Generate Queue ID based on index (1-based)
                    const queueId = `QUEUE-${String(index + 1).padStart(3, '0')}`;

                    return (
                      <TableRow key={auth.instructionId}>
                        <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>
                          {queueId}
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {maker}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ color: 'hsl(222, 20%, 40%)' }}>
                            {module}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ color: 'hsl(222, 20%, 40%)' }}>
                            {action}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={auth.status?.replace('_', ' ')}
                            size="small"
                            sx={{
                              background: statusStyle.bg,
                              color: statusStyle.color,
                              fontWeight: 600,
                              textTransform: 'capitalize',
                            }}
                          />
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.85rem', color: 'hsl(222, 20%, 40%)' }}>
                          {createdAt}
                        </TableCell>
                        <TableCell align="right">
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<Eye size={14} />}
                            onClick={() => handleViewDetails(auth)}
                          >
                            View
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

      {/* View Details Dialog */}
      <Dialog open={viewDialogOpen} onClose={() => setViewDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          <Typography variant="h6" sx={{ fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700 }}>
            Client Instruction Details
          </Typography>
          <Typography variant="caption" sx={{ color: 'hsl(222, 20%, 40%)', fontFamily: 'monospace' }}>
            {selectedAuth?.instructionId}
          </Typography>
        </DialogTitle>
        <DialogContent>
          {selectedAuth && (
            <Box sx={{ mt: 2 }}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" sx={{ color: 'hsl(222, 20%, 40%)', display: 'block', mb: 0.5 }}>
                    Client ID
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {selectedAuth.clientId}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" sx={{ color: 'hsl(222, 20%, 40%)', display: 'block', mb: 0.5 }}>
                    Instruction Type
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {selectedAuth.instructionType?.toUpperCase()}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" sx={{ color: 'hsl(222, 20%, 40%)', display: 'block', mb: 0.5 }}>
                    Security
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {selectedAuth.instrumentName || 'N/A'}
                  </Typography>
                  <Typography variant="caption" sx={{ fontFamily: 'monospace', color: 'hsl(222, 20%, 40%)' }}>
                    {selectedAuth.isin}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" sx={{ color: 'hsl(222, 20%, 40%)', display: 'block', mb: 0.5 }}>
                    Quantity
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {Number(selectedAuth.quantity || 0).toLocaleString()}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" sx={{ color: 'hsl(222, 20%, 40%)', display: 'block', mb: 0.5 }}>
                    Price
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {selectedAuth.price ? currencyFormatter.format(Number(selectedAuth.price)) : 'Market'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" sx={{ color: 'hsl(222, 20%, 40%)', display: 'block', mb: 0.5 }}>
                    Settlement Date
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {selectedAuth.settlementDate
                      ? new Date(selectedAuth.settlementDate).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric'
                        })
                      : 'T+2 (Default)'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" sx={{ color: 'hsl(222, 20%, 40%)', display: 'block', mb: 0.5 }}>
                    Priority
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500, textTransform: 'capitalize' }}>
                    {selectedAuth.priority || 'normal'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" sx={{ color: 'hsl(222, 20%, 40%)', display: 'block', mb: 0.5 }}>
                    Status
                  </Typography>
                  <Chip
                    label={selectedAuth.status?.replace('_', ' ')}
                    size="small"
                    sx={{
                      background: statusColors[selectedAuth.status]?.bg || statusColors.pending_approval.bg,
                      color: statusColors[selectedAuth.status]?.color || statusColors.pending_approval.color,
                      fontWeight: 600,
                      textTransform: 'capitalize',
                    }}
                  />
                </Grid>
                {selectedAuth.makerComments && (
                  <Grid item xs={12}>
                    <Typography variant="caption" sx={{ color: 'hsl(222, 20%, 40%)', display: 'block', mb: 0.5 }}>
                      Client Comments
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 0.5, color: 'hsl(222, 20%, 40%)' }}>
                      {selectedAuth.makerComments}
                    </Typography>
                  </Grid>
                )}
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={() => setViewDialogOpen(false)}>Close</Button>
          <Button
            variant="outlined"
            color="error"
            startIcon={<XCircle size={16} />}
            onClick={handleReject}
          >
            Reject
          </Button>
          <Button
            variant="contained"
            color="success"
            startIcon={<CheckCircle2 size={16} />}
            onClick={handleApprove}
          >
            Approve
          </Button>
        </DialogActions>
      </Dialog>

      {/* Approve Dialog */}
      <Dialog open={approveDialogOpen} onClose={() => setApproveDialogOpen(false)}>
        <DialogTitle>Approve Client Instruction</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2, color: 'hsl(222, 20%, 40%)' }}>
            Instruction ID: <strong>{selectedAuth?.instructionId}</strong>
          </Typography>
          <Typography variant="body2" sx={{ mb: 2, color: 'hsl(222, 20%, 40%)' }}>
            This will create a trade in draft status. The trade will need to be validated before settlement.
          </Typography>
          <TextField
            label="Comments (Optional)"
            multiline
            rows={4}
            fullWidth
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            placeholder="Add any comments about this approval..."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setApproveDialogOpen(false)} disabled={actionLoading}>
            Cancel
          </Button>
          <Button onClick={submitApproval} variant="contained" color="success" disabled={actionLoading}>
            {actionLoading ? <CircularProgress size={20} /> : 'Approve & Create Trade'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onClose={() => setRejectDialogOpen(false)}>
        <DialogTitle>Reject Client Instruction</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2, color: 'hsl(222, 20%, 40%)' }}>
            Instruction ID: <strong>{selectedAuth?.instructionId}</strong>
          </Typography>
          <TextField
            label="Rejection Reason *"
            multiline
            rows={4}
            fullWidth
            required
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Please provide a reason for rejecting this instruction..."
            error={!rejectionReason.trim()}
            helperText={!rejectionReason.trim() ? 'Rejection reason is required' : ''}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejectDialogOpen(false)} disabled={actionLoading}>
            Cancel
          </Button>
          <Button
            onClick={submitRejection}
            variant="contained"
            color="error"
            disabled={actionLoading || !rejectionReason.trim()}
          >
            {actionLoading ? <CircularProgress size={20} /> : 'Reject'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

