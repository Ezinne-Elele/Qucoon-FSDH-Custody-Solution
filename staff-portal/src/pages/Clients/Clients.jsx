import React, { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  InputAdornment,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
  CircularProgress,
} from '@mui/material';
import { ClipboardList, Layers3, RefreshCw, Search, ShieldCheck, UserPlus, Users2 } from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip as RechartsTooltip,
  Legend
} from 'recharts';
import { useAuth } from '../../contexts/AuthContext';
import { clientService } from '../../services/clientService';

const currencyFormatter = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  minimumFractionDigits: 2,
});

export default function Clients() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const canOnboard = ['admin', 'maker'].includes(user?.role);
  const canApproveClosure = ['admin', 'checker'].includes(user?.role);

  const [clients, setClients] = useState([]);
  const [loadingClients, setLoadingClients] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [amlStatus, setAmlStatus] = useState({ checking: false, result: null });
  const [formState, setFormState] = useState(getInitialFormState());
  const [formOpen, setFormOpen] = useState(false);
  const [clientType, setClientType] = useState(null); // 'existing' or 'new'
  const [syncState, setSyncState] = useState({ lastRun: null, status: 'idle' });
  const [closureDialog, setClosureDialog] = useState({
    open: false,
    clientId: null,
    reason: '',
    submitting: false,
    error: '',
  });
  const [banner, setBanner] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    const loadClients = async () => {
      try {
        setLoadingClients(true);
        const response = await clientService.getClients({ limit: 100 });
        const list = response?.clients || response?.data?.clients || [];
        if (list.length) {
          setClients(list.map(normalizeClient));
        } else {
          setClients(seedClients().map(normalizeClient));
          setBanner({
            open: true,
            message: 'No clients returned from server; showing sample data.',
            severity: 'warning',
          });
        }
      } catch (err) {
        console.error('Failed to fetch clients', err);
        setClients(seedClients().map(normalizeClient));
        setBanner({
          open: true,
          message: 'Could not reach backend; showing sample clients.',
          severity: 'warning',
        });
      } finally {
        setLoadingClients(false);
      }
    };

    loadClients();
    runFlexcubeSync();
    const timer = setInterval(runFlexcubeSync, 60000);
    return () => clearInterval(timer);
  }, []);

  const filteredClients = useMemo(() => {
    return clients.filter((client) => {
      const matchesSearch =
        client.clientId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.clientName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' ? true : client.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [clients, searchTerm, statusFilter]);

  const handleFormChange = (field, value) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const handleValidateKYC = () => {
    setAmlStatus({ checking: true, result: null });
    setTimeout(() => {
      const passed = Math.random() > 0.2;
      setAmlStatus({
        checking: false,
        result: passed
          ? { level: formState.riskRating, message: 'AML/KYC validation passed (mock).' }
          : { level: 'critical', message: 'Potential match found. Manual review required.' },
      });
    }, 1200);
  };

  const handleOpenForm = (type) => {
    setClientType(type);
    setFormOpen(true);
    setFormState(getInitialFormState());
    setAmlStatus({ checking: false, result: null });
  };

  const handleCloseForm = () => {
    setFormOpen(false);
    setClientType(null);
    setFormState(getInitialFormState());
    setAmlStatus({ checking: false, result: null });
  };

  const handleOnboard = () => {
    const newClient = buildClientFromForm(formState, amlStatus.result, clientType === 'existing');
    setClients((prev) => [newClient, ...prev]);
    handleCloseForm();
  };

  const handleOpenClosureDialog = (clientId) => {
    setClosureDialog({ open: true, clientId, reason: '', submitting: false, error: '' });
  };

  const handleSubmitClosure = async () => {
    if (!closureDialog.reason.trim()) {
      setBanner({ open: true, message: 'Please provide a reason for closure.', severity: 'warning' });
      return;
    }

    setClosureDialog((prev) => ({ ...prev, submitting: true, error: '' }));
    try {
      const { client } = await clientService.requestClosure(closureDialog.clientId, closureDialog.reason);

      // Update local list with latest status
      setClients((prev) =>
        prev.map((c) => (c.clientId === client.clientId ? { ...c, ...client } : c))
      );

      setBanner({
        open: true,
        message: `Account closure request for ${closureDialog.clientId} sent to Authorization Queue.`,
        severity: 'success',
      });
      setClosureDialog({ open: false, clientId: null, reason: '', submitting: false });
    } catch (err) {
      const message = err?.response?.data?.error || err?.message || 'Failed to submit closure request.';
      setBanner({
        open: true,
        message,
        severity: 'error',
      });
      setClosureDialog((prev) => ({ ...prev, submitting: false, error: message }));
      console.error('Request closure failed', err);
    }
  };

  function runFlexcubeSync() {
    setSyncState((prev) => ({ lastRun: prev.lastRun, status: 'syncing' }));
    setTimeout(() => {
      setSyncState({ lastRun: new Date(), status: 'success' });
    }, 800);
  }

  return (
    <Box>
      {banner.open && (
        <Alert
          severity={banner.severity}
          variant="outlined"
          onClose={() => setBanner({ ...banner, open: false })}
          sx={{ mb: 3, borderRadius: 2 }}
        >
          {banner.message}
        </Alert>
      )}

      <Grid container spacing={3} mb={5}>
        <Grid item xs={12} md={8}>
          <Card className="hover-lift" sx={{ height: 380, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.04)' }}>
            <CardContent sx={{ p: 3 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    Client Ecosystem Analytics
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Market segmentation across institutional and corporate verticals
                  </Typography>
                </Box>
                <Layers3 size={20} color="#013399" />
              </Box>
              <Box sx={{ width: '100%', height: 260 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Institutional', value: filteredClients.filter(c => c.clientType === 'institutional').length || 10 },
                        { name: 'Pension Funds', value: filteredClients.filter(c => c.clientType === 'pension').length || 15 },
                        { name: 'Corporates', value: filteredClients.filter(c => c.clientType === 'corporate').length || 8 },
                      ]}
                      cx="50%"
                      cy="50%"
                      innerRadius={70}
                      outerRadius={90}
                      paddingAngle={8}
                      dataKey="value"
                      strokeWidth={0}
                    >
                      <Cell fill="#013399" />
                      <Cell fill="#F9B233" />
                      <Cell fill="#E2E8F0" />
                    </Pie>
                    <RechartsTooltip
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.1)' }}
                    />
                    <Legend
                      verticalAlign="bottom"
                      height={36}
                      iconType="circle"
                      formatter={(value) => <span style={{ fontWeight: 600, fontSize: '0.8rem', color: 'hsl(222, 20%, 40%)' }}>{value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card
            className="hover-lift"
            sx={{
              height: 380,
              display: 'flex',
              flexDirection: 'column',
              bgcolor: '#013399',
              color: '#ffffff',
              position: 'relative',
              overflow: 'hidden',
              border: 'none'
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                top: -20,
                right: -20,
                width: 150,
                height: 150,
                borderRadius: '50%',
                bgcolor: 'rgba(255,255,255,0.05)'
              }}
            />
            <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', px: 4 }}>
              <Users2 size={52} style={{ marginBottom: 24, opacity: 0.9, color: '#F9B233' }} />
              <Typography variant="h2" sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.02em' }}>
                {filteredClients.length}
              </Typography>
              <Typography variant="h6" sx={{ opacity: 0.9, fontWeight: 500, mb: 3 }}>
                Managed Mandates
              </Typography>
              <Box display="flex" alignItems="center" gap={1}>
                <TrendingUp size={16} color="#F9B233" />
                <Typography variant="caption" sx={{ fontWeight: 700, letterSpacing: '0.05em', color: '#F9B233' }}>
                  +12.5% GROWTH YOY
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>


      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Header syncState={syncState} onSync={runFlexcubeSync} />
        {canOnboard && (
          <Button
            variant="contained"
            startIcon={<UserPlus size={18} />}
            onClick={() => setFormOpen(true)}
            sx={{ height: 44, px: 3 }}
          >
            Register New Mandate
          </Button>
        )}
      </Box>

      <Box mb={4}>
        <FilterBar
          searchTerm={searchTerm}
          statusFilter={statusFilter}
          onSearchChange={setSearchTerm}
          onStatusChange={setStatusFilter}
        />
      </Box>

      {loadingClients ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="240px">
          <CircularProgress />
        </Box>
      ) : (
        <Card sx={{ border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.04)', borderRadius: 3 }}>
          <CardContent sx={{ p: 0 }}>
            <Box sx={{ px: 3, py: 3, borderBottom: '1px solid rgba(0,0,0,0.04)' }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                Mandate Registry
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Comprehensive list of active institutional and retail client profiles
              </Typography>
            </Box>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase', py: 2, pl: 3 }}>Mandate Holder</TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase', py: 2 }}>System ID</TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase', py: 2 }}>Workflow Status</TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase', py: 2 }}>Compliance Tier</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase', py: 2 }}>Total Net Asset (TNA)</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase', py: 2, pr: 3 }}>Operations</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredClients.map((client) => (
                  <TableRow key={client.clientId} hover sx={{ '&:last-child td': { border: 0 } }}>
                    <TableCell sx={{ py: 2, pl: 3 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>{client.clientName}</Typography>
                    </TableCell>
                    <TableCell sx={{ py: 2 }}>
                      <Typography variant="caption" sx={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'primary.main' }}>
                        {client.clientId}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 2 }}>
                      <Chip
                        label={client.status?.replace('_', ' ').toUpperCase()}
                        size="small"
                        sx={{
                          height: 20,
                          fontSize: '0.65rem',
                          fontWeight: 800,
                          backgroundColor:
                            client.status === 'active'
                              ? 'rgba(46, 125, 50, 0.1)'
                              : client.status === 'pending_closure'
                                ? 'rgba(249, 178, 51, 0.1)'
                                : 'rgba(211, 47, 47, 0.1)',
                          color:
                            client.status === 'active'
                              ? '#2e7d32'
                              : client.status === 'pending_closure'
                                ? '#F9B233'
                                : '#d32f2f',
                        }}
                      />
                    </TableCell>
                    <TableCell sx={{ py: 2 }}>
                      <Chip
                        label={client.kycStatus?.toUpperCase()}
                        size="small"
                        variant="outlined"
                        sx={{ height: 20, fontSize: '0.65rem', fontWeight: 700, borderColor: 'rgba(0,0,0,0.1)' }}
                      />
                    </TableCell>
                    <TableCell align="right" sx={{ py: 2 }}>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#013399' }}>
                        {currencyFormatter.format(client.portfolioValue || 0)}
                      </Typography>
                    </TableCell>
                    <TableCell align="center" sx={{ py: 2, pr: 3 }}>
                      <Stack direction="row" spacing={1} justifyContent="center">
                        <Button
                          size="small"
                          variant="text"
                          onClick={() => navigate(`/clients/${client.clientId}`)}
                          sx={{ fontWeight: 700, fontSize: '0.7rem' }}
                        >
                          PROFILE
                        </Button>
                        {canOnboard && client.status === 'active' && (
                          <Button
                            size="small"
                            variant="text"
                            color="error"
                            onClick={() => handleOpenClosureDialog(client.clientId)}
                            sx={{ fontWeight: 700, fontSize: '0.7rem' }}
                          >
                            OFFBOARD
                          </Button>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}


      {/* Client Creation Dialog */}
      {formOpen && (
        <ClientCreationDialog
          open={formOpen}
          onClose={handleCloseForm}
          onSelectType={setClientType}
          clientType={clientType}
          formState={formState}
          onChange={handleFormChange}
          amlStatus={amlStatus}
          onValidate={handleValidateKYC}
          onSubmit={handleOnboard}
          disabled={clientType === 'new' && (!amlStatus.result?.level || amlStatus.result?.message?.includes('manual'))}
        />
      )}

      <Dialog
        open={closureDialog.open}
        onClose={() => setClosureDialog({ open: false, clientId: null, reason: '' })}
        fullWidth
        maxWidth="sm"
        PaperProps={{ sx: { borderRadius: 3, p: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: 800 }}>MANDATE OFFBOARDING</DialogTitle>
        <DialogContent dividers sx={{ borderTop: '1px solid rgba(0,0,0,0.06)' }}>
          <Stack spacing={3} sx={{ mt: 1 }}>
            <Box sx={{ p: 2, bgcolor: 'rgba(211, 47, 47, 0.03)', borderRadius: 2, border: '1px solid rgba(211, 47, 47, 0.1)' }}>
              <Typography variant="body2" sx={{ color: '#d32f2f', fontWeight: 600 }}>
                This action initiates the termination of the custody mandate for <strong>{closureDialog.clientId}</strong>. This request will be routed to the Compliance & Authorization Queue for final verification.
              </Typography>
            </Box>
            <TextField
              label="JUSTIFICATION FOR OFFBOARDING"
              value={closureDialog.reason}
              onChange={(e) => setClosureDialog((prev) => ({ ...prev, reason: e.target.value }))}
              multiline
              minRows={4}
              placeholder="Provide a detailed audit trail for this closure request..."
              required
              InputProps={{ sx: { borderRadius: 2 } }}
            />
            {closureDialog.error && (
              <Alert severity="error" variant="outlined" sx={{ borderRadius: 2 }}>
                {closureDialog.error}
              </Alert>
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 2 }}>
          <Button
            onClick={() => setClosureDialog({ open: false, clientId: null, reason: '', submitting: false, error: '' })}
            sx={{ fontWeight: 700, color: 'text.secondary' }}
          >
            DISMISS
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleSubmitClosure}
            disabled={closureDialog.submitting}
            sx={{ fontWeight: 800, borderRadius: 2, px: 3 }}
          >
            {closureDialog.submitting ? 'TERMINATING...' : 'CONFIRM OFFBOARDING'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

function Header({ syncState, onSync }) {
  return (
    <Box
      display="flex"
      flexDirection={{ xs: 'column', md: 'row' }}
      justifyContent="space-between"
      alignItems={{ xs: 'flex-start', md: 'center' }}
      gap={3}
      mb={3}
      sx={{ width: '100%' }}
    >
      <Box>
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.02em', color: 'hsl(222, 47%, 11%)' }}>
          Mandate Administration
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
          Manage institutional KYC profiles and core system integrations.
        </Typography>
      </Box>
      <Stack direction="row" spacing={2} alignItems="center">
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            px: 2,
            py: 1,
            borderRadius: 2,
            bgcolor: 'rgba(1, 51, 153, 0.05)',
            border: '1px solid rgba(1, 51, 153, 0.1)'
          }}
        >
          <RefreshCw size={14} color="#013399" className={syncState.status === 'syncing' ? 'animate-spin' : ''} />
          <Typography variant="caption" sx={{ fontWeight: 700, color: '#013399', letterSpacing: '0.02em' }}>
            {syncState.status === 'syncing'
              ? 'SYNCHRONIZING...'
              : syncState.lastRun
                ? `LAST SYNC: ${syncState.lastRun.toLocaleTimeString()}`
                : 'NO SYNC RECORDED'}
          </Typography>
        </Box>
        <Button
          variant="outlined"
          size="small"
          onClick={onSync}
          startIcon={<RefreshCw size={14} />}
          sx={{ fontWeight: 700, height: 36, borderRadius: 2 }}
        >
          FORCE SYNC
        </Button>
      </Stack>
    </Box>
  );
}

function FilterBar({ searchTerm, statusFilter, onSearchChange, onStatusChange }) {
  return (
    <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 2 }}>
      <CardContent sx={{ py: 2, '&:last-child': { pb: 2 } }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
          <TextField
            placeholder="Search by mandate name or system identity..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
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
                '& fieldset': { border: 'none' },
                '&:hover fieldset': { border: 'none' },
                '&.Mui-focused fieldset': { border: 'none' }
              }
            }}
          />
          <TextField
            select
            SelectProps={{ native: true }}
            size="small"
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value)}
            sx={{
              width: { md: 240 },
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                bgcolor: 'rgba(0,0,0,0.02)',
                '& fieldset': { border: 'none' }
              }
            }}
          >
            <option value="all">ANY WORKFLOW STATUS</option>
            <option value="active">ACTIVE MANDATES</option>
            <option value="pending_closure">OFFBOARDING IN PROGRESS</option>
            <option value="closed">ARCHIVED / CLOSED</option>
          </TextField>
        </Stack>
      </CardContent>
    </Card>
  );
}

function KycForm({ formState, onChange, amlStatus, onValidate, onSubmit, disabled, isExisting = false }) {
  return (
    <Box sx={{ p: 1 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          {isExisting ? 'System Migration: Existing Client' : 'Mandate Enrollment: KYC/AML'}
        </Typography>
        {!isExisting && (
          <Chip
            label={formState.kycTier.toUpperCase()}
            size="small"
            sx={{ fontWeight: 800, bgcolor: '#013399', color: '#fff' }}
          />
        )}
      </Stack>
      {isExisting && (
        <Alert severity="info" variant="outlined" sx={{ mb: 3, borderRadius: 2 }}>
          Account verification bypass enabled. This entity already maintains a verified KYC record in the global perimeter.
        </Alert>
      )}
      <Grid container spacing={2.5}>
        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Legal Entity Name"
            placeholder="Full registered corporate name"
            value={formState.clientName}
            onChange={(e) => onChange('clientName', e.target.value)}
            InputProps={{ sx: { borderRadius: 2 } }}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Client Categorization"
            select
            SelectProps={{ native: true }}
            value={formState.clientType}
            onChange={(e) => onChange('clientType', e.target.value)}
            InputProps={{ sx: { borderRadius: 2 } }}
          >
            <option value="institutional">Institutional Asset Manager</option>
            <option value="pension">Pension Fund Administrator</option>
            <option value="corporate">Commercial Corporate</option>
          </TextField>
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="RC / Certificate Number"
            placeholder="RC-XXXXXX"
            value={formState.rcNumber}
            onChange={(e) => onChange('rcNumber', e.target.value)}
            InputProps={{ sx: { borderRadius: 2 } }}
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Registered Operational Address"
            multiline
            minRows={2}
            value={formState.address}
            onChange={(e) => onChange('address', e.target.value)}
            InputProps={{ sx: { borderRadius: 2 } }}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Primary Contact Email"
            type="email"
            placeholder="ops@client.com"
            value={formState.email}
            onChange={(e) => onChange('email', e.target.value)}
            InputProps={{ sx: { borderRadius: 2 } }}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Primary Phone"
            placeholder="+234..."
            value={formState.phone}
            onChange={(e) => onChange('phone', e.target.value)}
            InputProps={{ sx: { borderRadius: 2 } }}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Compliance Tier"
            select
            SelectProps={{ native: true }}
            value={formState.kycTier}
            onChange={(e) => onChange('kycTier', e.target.value)}
            InputProps={{ sx: { borderRadius: 2 } }}
          >
            <option value="tier1">Tier 1 – Basic Coverage</option>
            <option value="tier2">Tier 2 – Standard Mandate</option>
            <option value="tier3">Tier 3 – High-Risk / Enhanced</option>
          </TextField>
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Risk Vector Rating"
            select
            SelectProps={{ native: true }}
            value={formState.riskRating}
            onChange={(e) => onChange('riskRating', e.target.value)}
            InputProps={{ sx: { borderRadius: 2 } }}
          >
            <option value="low">Low Exposure</option>
            <option value="medium">Medium Exposure</option>
            <option value="high">High Exposure</option>
          </TextField>
        </Grid>
        {!isExisting && (
          <Grid item xs={12}>
            <Box
              sx={{
                mt: 1,
                p: 2.5,
                borderRadius: 2,
                bgcolor: 'rgba(0,0,0,0.02)',
                border: '1px dashed rgba(0,0,0,0.1)'
              }}
            >
              <Stack direction="row" spacing={2} alignItems="center">
                <Button
                  variant="contained"
                  startIcon={<ShieldCheck size={18} />}
                  onClick={onValidate}
                  disabled={amlStatus.checking || !formState.clientName}
                  sx={{ borderRadius: 2, fontWeight: 700 }}
                >
                  {amlStatus.checking ? 'INITIATING SCAN...' : 'EXECUTE AML VERIFICATION'}
                </Button>
                {amlStatus.result && (
                  <Box display="flex" alignItems="center" gap={1}>
                    <ShieldCheck size={20} color={amlStatus.result.message.includes('manual') ? '#F9B233' : '#2e7d32'} />
                    <Typography variant="caption" sx={{ fontWeight: 700, color: amlStatus.result.message.includes('manual') ? '#F9B233' : '#2e7d32' }}>
                      {amlStatus.result.message.toUpperCase()}
                    </Typography>
                  </Box>
                )}
              </Stack>
            </Box>
          </Grid>
        )}
      </Grid>
    </Box>
  );
}

function HierarchyDetails({ client, canRequestClosure, onRequestClosure }) {
  return (
    <Box>
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} md={4}>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Portfolio Valuation
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: 800, color: '#013399' }}>
            {currencyFormatter.format(client.portfolioValue)}
          </Typography>
        </Grid>
        <Grid item xs={12} md={4}>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Settled Cash Pool
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: 800, color: '#013399' }}>
            {currencyFormatter.format(client.cashBalance)}
          </Typography>
        </Grid>
        <Grid item xs={12} md={4}>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Account Manager
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: 800 }}>
            {client.accountManager || 'UNASSIGNED'}
          </Typography>
        </Grid>
        <Grid item xs={12} md={4}>
          <Typography variant="caption" color="text.secondary">Mandate Established</Typography>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {client.createdAt ? new Date(client.createdAt).toLocaleDateString() : 'N/A'}
          </Typography>
        </Grid>
        <Grid item xs={12} md={4}>
          <Typography variant="caption" color="text.secondary">Verified Email</Typography>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>{client.email || 'N/A'}</Typography>
        </Grid>
        <Grid item xs={12} md={4}>
          <Typography variant="caption" color="text.secondary">Primary Contact</Typography>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>{client.phone || 'N/A'}</Typography>
        </Grid>
      </Grid>

      <Divider sx={{ my: 3, opacity: 0.6 }} />

      <Stack direction="row" spacing={1} alignItems="center" mb={2}>
        <Layers3 size={18} color="#013399" />
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Institutional Hierarchy</Typography>
      </Stack>

      <Table size="small" sx={{ border: '1px solid rgba(0,0,0,0.04)', borderRadius: 2 }}>
        <TableHead>
          <TableRow sx={{ bgcolor: 'rgba(0,0,0,0.02)' }}>
            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase' }}>Sub-Portfolio</TableCell>
            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase' }}>Sub-Accounts</TableCell>
            <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase' }}>Assets Under Mgmt</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {client.portfolios.map((portfolio) => (
            <TableRow key={portfolio.portfolioId} hover>
              <TableCell sx={{ fontWeight: 600 }}>{portfolio.name}</TableCell>
              <TableCell>
                {portfolio.subAccounts.map((sub) => (
                  <Chip
                    key={sub.accountId}
                    label={sub.accountName}
                    size="small"
                    sx={{
                      mr: 0.5,
                      mb: 0.5,
                      height: 18,
                      fontSize: '0.6rem',
                      fontWeight: 700,
                      bgcolor: 'rgba(0,0,0,0.04)'
                    }}
                  />
                ))}
              </TableCell>
              <TableCell align="right" sx={{ fontWeight: 700 }}>{currencyFormatter.format(portfolio.aum)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Divider sx={{ my: 4, opacity: 0.6 }} />

      <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>Asset Composition</Typography>

      <Table size="small" sx={{ border: '1px solid rgba(0,0,0,0.04)', borderRadius: 2 }}>
        <TableHead>
          <TableRow sx={{ bgcolor: 'rgba(0,0,0,0.02)' }}>
            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase' }}>Security / Instrument</TableCell>
            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase' }}>Classification</TableCell>
            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase' }}>Global ISIN</TableCell>
            <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase' }}>Current Valuation</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {client.assets?.map((asset, idx) => (
            <TableRow key={`${client.clientId}-asset-${idx}`} hover>
              <TableCell sx={{ fontWeight: 600 }}>{asset.name}</TableCell>
              <TableCell>
                <Chip
                  label={asset.assetType?.toUpperCase()}
                  size="small"
                  sx={{ height: 18, fontSize: '0.6rem', fontWeight: 800 }}
                />
              </TableCell>
              <TableCell sx={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', fontWeight: 500 }}>{asset.isin}</TableCell>
              <TableCell align="right" sx={{ fontWeight: 700, color: '#013399' }}>{currencyFormatter.format(asset.value || 0)}</TableCell>
            </TableRow>
          ))}
          <TableRow sx={{ bgcolor: 'rgba(1, 51, 153, 0.02)' }}>
            <TableCell colSpan={3} align="right" sx={{ fontWeight: 800, fontSize: '0.75rem', textTransform: 'uppercase' }}>
              Aggregate Asset Value
            </TableCell>
            <TableCell align="right" sx={{ fontWeight: 800, color: '#013399' }}>
              {currencyFormatter.format(client.assets?.reduce((sum, a) => sum + (a.value || 0), 0))}
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>

      {canRequestClosure && (
        <Button
          variant="outlined"
          color="error"
          size="small"
          sx={{ mt: 4, fontWeight: 700, borderRadius: 2 }}
          onClick={() => onRequestClosure(client.clientId)}
        >
          FORCE MANDATE TERMINATION
        </Button>
      )}
    </Box>
  );
}



function seedClients() {
  return Array.from({ length: 5 }, (_, idx) => ({
    clientId: `CL-${200 + idx}`,
    clientName: ['Zenith Pensions', 'Unity Insurance', 'Sterling Asset', 'Nova Capital', 'Fidelity Custody'][idx],
    status: idx === 3 ? 'pending_closure' : 'active',
    kycStatus: idx % 2 === 0 ? 'tier2' : 'tier3',
    portfolioValue: 500000000 + idx * 120000000,
    cashBalance: 90000000 + idx * 15000000,
    accountManager: ['Ade Onu', 'Chi Okafor', 'Bola Ajayi', 'Timi Bada', 'Lara Eze'][idx],
    email: ['zenith@fsdh.com', 'unity@fsdh.com', 'sterling@fsdh.com', 'nova@fsdh.com', 'fidelity@fsdh.com'][idx],
    phone: ['+234 801 000 0001', '+234 801 000 0002', '+234 801 000 0003', '+234 801 000 0004', '+234 801 000 0005'][idx],
    address: ['Lagos, Nigeria', 'Abuja, Nigeria', 'PH, Nigeria', 'Ibadan, Nigeria', 'Lagos, Nigeria'][idx],
    createdAt: new Date(Date.now() - (idx + 3) * 86400000),
    portfolios: Array.from({ length: 2 }, (_, pIdx) => ({
      portfolioId: `PF-${idx}${pIdx}`,
      name: pIdx === 0 ? 'Core Holdings' : 'Liquidity Sleeve',
      aum: 250000000 + pIdx * 80000000,
      subAccounts: ['NGX-CUSTODY', 'CSCS-SETTLEMENT', 'FX-ALT'].map((code, sIdx) => ({
        accountId: `${code}-${idx}${pIdx}${sIdx}`,
        accountName: `${code}-${sIdx + 1}`,
      })),
    })),
    assets: [
      {
        name: 'FGN 2030 Bond',
        isin: `NGFGN2030BND-${idx}`,
        assetType: 'bond',
        value: 200000000 + idx * 20000000,
      },
      {
        name: 'FSDH Holdings Plc',
        isin: `NGFSDH00000${idx}`,
        assetType: 'equity',
        value: 180000000 + idx * 15000000,
      },
      {
        name: 'Liquidity Fund',
        isin: `NGFUNDLQ${idx}`,
        assetType: 'fund',
        value: 120000000 + idx * 10000000,
      },
    ],
  }));
}

function normalizeClient(client) {
  // Ensure assets exist and sum to portfolioValue
  const ensuredAssets =
    client.assets && client.assets.length
      ? client.assets
      : createAssetsFromValue(client.portfolioValue || 0, client.clientId);

  const assetsTotal = ensuredAssets.reduce((sum, a) => sum + (a.value || 0), 0);
  let adjustedAssets = ensuredAssets;

  // If totals don't match portfolioValue, adjust last asset to close the gap
  const gap = (client.portfolioValue || 0) - assetsTotal;
  if (Math.abs(gap) > 1) {
    adjustedAssets = ensuredAssets.map((a, idx) =>
      idx === ensuredAssets.length - 1 ? { ...a, value: (a.value || 0) + gap } : a
    );
  }

  // Normalize portfolios: map portfolioName to name, ensure subAccounts structure
  const normalizedPortfolios = (client.portfolios || []).map((portfolio) => ({
    ...portfolio,
    name: portfolio.name || portfolio.portfolioName || 'Unnamed Portfolio',
    portfolioId: portfolio.portfolioId || `PF-${Date.now()}`,
    aum: portfolio.aum || 0,
    subAccounts: (portfolio.subAccounts || []).map((sub) => ({
      accountId: sub.accountId || sub.subAccountId || `SUB-${Date.now()}`,
      accountName: sub.accountName || sub.subAccountName || 'Unnamed Account',
    })),
  }));

  return {
    ...client,
    assets: adjustedAssets,
    accountManager: client.accountManager || client.kycData?.accountManager || 'Unassigned',
    email: client.email || client.kycData?.email || client.contactEmail || 'unknown@client.com',
    phone: client.phone || client.kycData?.phone || client.contactPhone || '+234 800 000 0000',
    address: client.address || client.kycData?.address || 'Not provided',
    createdAt: client.createdAt || new Date(),
    portfolios: normalizedPortfolios,
  };
}

function createAssetsFromValue(value, seed) {
  const base = value || 0;
  const split = [0.4, 0.35, 0.25];
  return [
    {
      name: 'FGN Bond',
      isin: `NG-FGN-${seed || 'X'}-01`,
      assetType: 'bond',
      value: Math.round(base * split[0]),
    },
    {
      name: 'Blue Chip Equity',
      isin: `NG-EQT-${seed || 'X'}-02`,
      assetType: 'equity',
      value: Math.round(base * split[1]),
    },
    {
      name: 'Liquidity Fund',
      isin: `NG-FND-${seed || 'X'}-03`,
      assetType: 'fund',
      value: Math.max(0, Math.round(base * split[2])),
    },
  ];
}

function getInitialFormState() {
  return {
    clientName: '',
    clientType: 'institutional',
    rcNumber: '',
    address: '',
    email: '',
    phone: '',
    kycTier: 'tier2',
    riskRating: 'medium',
  };
}

function buildClientFromForm(formState, amlResult, isExisting = false) {
  const basePortfolioValue = 0;
  const newClient = {
    clientId: `CL-${Math.floor(Math.random() * 900 + 100)}`,
    clientName: formState.clientName,
    status: 'active',
    kycStatus: isExisting ? 'approved' : formState.kycTier, // Existing clients don't need KYC
    portfolioValue: basePortfolioValue,
    cashBalance: 0,
    portfolios: [
      {
        portfolioId: 'PF-NEW',
        name: 'Primary Portfolio',
        aum: 0,
        subAccounts: [
          { accountId: 'NGX-NEW', accountName: 'NGX Settlement' },
          { accountId: 'CSCS-NEW', accountName: 'CSCS Custody' },
        ],
      },
    ],
    email: formState.email,
    phone: formState.phone,
    address: formState.address,
    accountManager: 'Unassigned',
    createdAt: new Date(),
    amlResult,
  };
  return normalizeClient(newClient);
}

function ClientCreationDialog({
  open,
  onClose,
  onSelectType,
  clientType,
  formState,
  onChange,
  amlStatus,
  onValidate,
  onSubmit,
  disabled
}) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{ sx: { borderRadius: 3, p: 1 } }}
    >
      <DialogTitle sx={{ fontWeight: 800, pb: 1 }}>SYSTEM ONBOARDING</DialogTitle>
      <DialogContent sx={{ px: 3, py: 2 }}>
        {!clientType ? (
          <Box sx={{ py: 2 }}>
            <Typography variant="body2" sx={{ mb: 4, color: 'text.secondary', fontWeight: 500 }}>
              Initiate global mandate enrollment. Select the appropriate classification for the target entity:
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Card
                  onClick={() => onSelectType('existing')}
                  sx={{
                    cursor: 'pointer',
                    p: 1.5,
                    height: '100%',
                    transition: 'all 0.2s',
                    border: '1px solid rgba(0,0,0,0.08)',
                    '&:hover': { bgcolor: 'rgba(1, 51, 153, 0.03)', borderColor: '#013399' }
                  }}
                >
                  <Box sx={{ p: 2 }}>
                    <Layers3 size={32} color="#013399" style={{ marginBottom: 16 }} />
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
                      Existing Mandate Migration
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      For entities with pre-verified KYC records within the financial perimeter.
                    </Typography>
                  </Box>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Card
                  onClick={() => onSelectType('new')}
                  sx={{
                    cursor: 'pointer',
                    p: 1.5,
                    height: '100%',
                    transition: 'all 0.2s',
                    border: '1px solid rgba(0,0,0,0.08)',
                    '&:hover': { bgcolor: 'rgba(1, 51, 153, 0.03)', borderColor: '#013399' }
                  }}
                >
                  <Box sx={{ p: 2 }}>
                    <UserPlus size={32} color="#013399" style={{ marginBottom: 16 }} />
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
                      New Mandate Enrollment
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Requires full regulatory compliance checks and AML/KYC primary screening.
                    </Typography>
                  </Box>
                </Card>
              </Grid>
            </Grid>
          </Box>
        ) : (
          <Box sx={{ mt: 1 }}>
            <KycForm
              formState={formState}
              onChange={onChange}
              amlStatus={amlStatus}
              onValidate={onValidate}
              onSubmit={onSubmit}
              disabled={clientType === 'new' && disabled}
              isExisting={clientType === 'existing'}
            />
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, pt: 1, gap: 2 }}>
        <Button
          onClick={onClose}
          sx={{ fontWeight: 700, color: 'text.secondary' }}
        >
          DISMISS
        </Button>
        {clientType && (
          <Button
            variant="contained"
            onClick={onSubmit}
            disabled={clientType === 'new' && disabled}
            sx={{ fontWeight: 800, borderRadius: 2, px: 4, height: 44 }}
          >
            COMPLETE ENROLLMENT
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
