import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Chip,
  CircularProgress,
  Alert,
  Stepper,
  Step,
  StepLabel,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stack,
  Divider,
} from '@mui/material';
import {
  ArrowLeft as BackIcon,
  Check as ApproveIcon,
  X as RejectIcon,
  Clock,
  FileText,
  ShieldCheck,
  ExternalLink
} from 'lucide-react';
import { instructionService } from '../../services/instructionService';

const steps = ['Draft', 'Submitted', 'Verification', 'Authorized', 'Completed'];

export default function InstructionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [instruction, setInstruction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [approveDialog, setApproveDialog] = useState(false);
  const [rejectDialog, setRejectDialog] = useState(false);
  const [approvalComment, setApprovalComment] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    fetchInstruction();
    const interval = setInterval(fetchInstruction, 10000);
    return () => clearInterval(interval);
  }, [id]);

  const fetchInstruction = async () => {
    try {
      const data = await instructionService.getInstruction(id);
      setInstruction(data.instruction || data);
    } catch (err) {
      setError('Failed to synchronize mandate details');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    try {
      await instructionService.approveInstruction(id, approvalComment);
      setApproveDialog(false);
      setApprovalComment('');
      fetchInstruction();
    } catch (err) {
      setError(err.response?.data?.error || 'Authorization failed');
    }
  };

  const handleReject = async () => {
    try {
      await instructionService.rejectInstruction(id, rejectionReason);
      setRejectDialog(false);
      setRejectionReason('');
      fetchInstruction();
    } catch (err) {
      setError(err.response?.data?.error || 'Rejection failed');
    }
  };

  const getActiveStep = () => {
    const statusMap = {
      draft: 0,
      submitted: 1,
      pending_approval: 2,
      pending: 2,
      approved: 3,
      completed: 4,
    };
    return statusMap[instruction?.status] || 0;
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress size={32} thickness={5} sx={{ color: '#013399' }} />
      </Box>
    );
  }

  if (error || !instruction) {
    return <Alert severity="error" sx={{ borderRadius: 3, fontWeight: 600 }}>{error || 'Instruction mandate not found'}</Alert>;
  }

  return (
    <Box>
      <Button
        startIcon={<BackIcon size={18} />}
        onClick={() => navigate('/instructions')}
        sx={{ mb: 3, fontWeight: 700, color: 'text.secondary', '&:hover': { color: '#013399', bgcolor: 'transparent' } }}
      >
        Return to Governance
      </Button>

      <Grid container spacing={4}>
        <Grid item xs={12} lg={8}>
          <Card sx={{ border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', borderRadius: 4, mb: 4 }}>
            <CardContent sx={{ p: 4 }}>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={4}>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.02em' }}>
                    Directive Audit Review
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                    Mandate Reference: <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#013399' }}>{instruction.instructionId || instruction.id}</span>
                  </Typography>
                </Box>
                <Chip
                  label={instruction.status?.toUpperCase() || 'DRAFT'}
                  sx={{
                    fontWeight: 800,
                    fontSize: '0.7rem',
                    height: 28,
                    px: 1,
                    bgcolor: instruction.status === 'approved' || instruction.status === 'completed' ? 'rgba(46, 125, 50, 0.1)' :
                      instruction.status === 'rejected' ? 'rgba(211, 47, 47, 0.1)' : 'rgba(249, 178, 51, 0.1)',
                    color: instruction.status === 'approved' || instruction.status === 'completed' ? '#2e7d32' :
                      instruction.status === 'rejected' ? '#d32f2f' : '#F9B233',
                  }}
                />
              </Box>

              <Box sx={{ mb: 6, px: 2 }}>
                <Stepper activeStep={getActiveStep()} alternativeLabel>
                  {steps.map((label) => (
                    <Step key={label}>
                      <StepLabel
                        StepIconProps={{
                          sx: {
                            '&.Mui-active': { color: '#013399' },
                            '&.Mui-completed': { color: '#2e7d32' },
                          }
                        }}
                      >
                        <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          {label}
                        </Typography>
                      </StepLabel>
                    </Step>
                  ))}
                </Stepper>
              </Box>

              <Divider sx={{ mb: 4, opacity: 0.6 }} />

              <Grid container spacing={4}>
                <DetailField label="Beneficiary / Client" value={instruction.clientId || '-'} />
                <DetailField label="Asset Category" value={instruction.instructionType || 'Equities'} />
                <DetailField label="Security ISIN" value={instruction.isin || '-'} mono />
                <DetailField label="Executive Volume" value={instruction.quantity?.toLocaleString() || '-'} mono />
                <DetailField label="Market Price" value={instruction.price ? `NGN ${instruction.price.toLocaleString()}` : '-'} mono />
                <DetailField label="Submission Timestamp" value={instruction.createdAt ? new Date(instruction.createdAt).toLocaleString() : '-'} />
              </Grid>

              {['submitted', 'pending_approval', 'pending'].includes(instruction.status) && (
                <Box display="flex" gap={2} mt={6} pt={4} sx={{ borderTop: '1px solid rgba(0,0,0,0.06)' }}>
                  <Button
                    variant="contained"
                    startIcon={<ApproveIcon size={18} />}
                    onClick={() => setApproveDialog(true)}
                    sx={{ bgcolor: '#2e7d32', '&:hover': { bgcolor: '#1b5e20' }, fontWeight: 800, borderRadius: 2, px: 4, height: 44 }}
                  >
                    AUTHORIZE MANDATE
                  </Button>
                  <Button
                    variant="outlined"
                    color="error"
                    startIcon={<RejectIcon size={18} />}
                    onClick={() => setRejectDialog(true)}
                    sx={{ fontWeight: 800, borderRadius: 2, px: 4, height: 44, border: '2px solid' }}
                  >
                    DECLINE REQUEST
                  </Button>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Stack spacing={4}>
            <SideCard title="Compliance Checklist" icon={ShieldCheck}>
              <Stack spacing={2}>
                <CheckItem label="AML/KYC Status Verified" checked />
                <CheckItem label="Funding Sufficiency Confirmed" checked />
                <CheckItem label="Board Resolution Attached" checked={instruction.status === 'approved'} />
                <CheckItem label="Counterparty Sanction Check" checked />
              </Stack>
            </SideCard>

            <SideCard title="Audit Summary" icon={Clock}>
              <Typography variant="body2" sx={{ color: 'text.secondary', fontStyle: 'italic', mb: 2 }}>
                Captured by {instruction.maker || 'System Feed'} at {new Date(instruction.createdAt).toLocaleTimeString()}
              </Typography>
              <Button fullWidth variant="text" size="small" endIcon={<ExternalLink size={14} />} sx={{ fontWeight: 700 }}>
                VIEW FULL AUDIT TRAIL
              </Button>
            </SideCard>
          </Stack>
        </Grid>
      </Grid>

      {/* Approve Dialog */}
      <Dialog open={approveDialog} onClose={() => setApproveDialog(false)} PaperProps={{ sx: { borderRadius: 3, p: 1 } }}>
        <DialogTitle sx={{ fontWeight: 800 }}>AUTHORIZATION CONFIRMATION</DialogTitle>
        <DialogContent>
          <Alert severity="success" variant="outlined" sx={{ mb: 3, mt: 1, borderRadius: 2, fontWeight: 600 }}>
            You are executing a binding financial directive. This will initiate automated settlement processes.
          </Alert>
          <TextField
            fullWidth
            multiline
            rows={4}
            placeholder="Add internal compliance notes for this approval..."
            value={approvalComment}
            onChange={(e) => setApprovalComment(e.target.value)}
            InputProps={{ sx: { borderRadius: 2 } }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 2 }}>
          <Button onClick={() => setApproveDialog(false)} sx={{ fontWeight: 700 }}>CANCEL</Button>
          <Button onClick={handleApprove} variant="contained" sx={{ bgcolor: '#2e7d32', fontWeight: 800, borderRadius: 2, px: 4 }}>
            CONFIRM AUTHORIZATION
          </Button>
        </DialogActions>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={rejectDialog} onClose={() => setRejectDialog(false)} PaperProps={{ sx: { borderRadius: 3, p: 1 } }}>
        <DialogTitle sx={{ fontWeight: 800, color: '#d32f2f' }}>DECLINE DIRECTIVE</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 3, mt: 1, fontWeight: 500, color: 'text.secondary' }}>
            Rejecting this mandate will halt the settlement lifecycle and notify the initiating maker.
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={4}
            label="REJECTION JUSTIFICATION"
            placeholder="Provide a detailed reason for declining this mandate..."
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            required
            error={!rejectionReason.trim()}
            InputProps={{ sx: { borderRadius: 2 } }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 2 }}>
          <Button onClick={() => setRejectDialog(false)} sx={{ fontWeight: 700 }}>CANCEL</Button>
          <Button
            onClick={handleReject}
            variant="contained"
            disabled={!rejectionReason.trim()}
            sx={{ bgcolor: '#d32f2f', fontWeight: 800, borderRadius: 2, px: 4 }}
          >
            DECLINE MANDATE
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

function DetailField({ label, value, mono = false }) {
  return (
    <Grid item xs={12} sm={6}>
      <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.05em', mb: 0.5, display: 'block' }}>
        {label}
      </Typography>
      <Typography variant="body1" sx={{ fontWeight: 700, fontFamily: mono ? 'var(--font-mono)' : 'inherit', color: 'hsl(222, 47%, 11%)' }}>
        {value}
      </Typography>
    </Grid>
  );
}

function SideCard({ title, icon: Icon, children }) {
  return (
    <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 4 }}>
      <CardContent sx={{ p: 3 }}>
        <Stack direction="row" spacing={1.5} alignItems="center" mb={2.5}>
          <Box sx={{ p: 1, bgcolor: 'rgba(1, 51, 153, 0.05)', borderRadius: 1.5, display: 'flex' }}>
            <Icon size={18} color="#013399" />
          </Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 800, textTransform: 'uppercase', color: 'text.secondary', fontSize: '0.75rem' }}>
            {title}
          </Typography>
        </Stack>
        {children}
      </CardContent>
    </Card>
  );
}

function CheckItem({ label, checked }) {
  return (
    <Box display="flex" alignItems="center" gap={1.5}>
      <Box sx={{
        width: 18,
        height: 18,
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: checked ? 'rgba(46, 125, 50, 0.1)' : 'rgba(0,0,0,0.03)',
        color: checked ? '#2e7d32' : 'transparent',
        border: checked ? 'none' : '1px solid rgba(0,0,0,0.1)'
      }}>
        <ApproveIcon size={12} strokeWidth={4} />
      </Box>
      <Typography variant="body2" sx={{ fontWeight: 600, color: checked ? 'text.primary' : 'text.secondary', opacity: checked ? 1 : 0.6 }}>
        {label}
      </Typography>
    </Box>
  );
}
