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
  Paper,
  TextField,
  Typography,
  CircularProgress,
  Avatar,
  TableContainer,
} from '@mui/material';
import {
  ClipboardList,
  Layers3,
  RefreshCw,
  Search,
  ShieldCheck,
  UserPlus,
  Activity,
  UserCircle,
  ExternalLink,
  MoreVertical,
  Briefcase,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { clientService } from '../../services/clientService';

const currencyFormatter = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  minimumFractionDigits: 0,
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
            boxShadow: `0 8px 16px -4px hsla(${color === 'primary' ? '221, 83%, 45%' : color === 'success' ? '158, 64%, 42%' : '1, 83%, 62%'}, 0.3)`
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

export default function Clients() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [syncState, setSyncState] = useState({ lastRun: null, status: 'idle' });

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    try {
      setLoading(true);
      const response = await clientService.getClients({ limit: 100 });
      const list = response?.clients || response?.data?.clients || seedClients();
      setClients(list.map(normalizeClient));
    } catch (err) {
      setClients(seedClients().map(normalizeClient));
    } finally {
      setLoading(false);
    }
  };

  const filteredClients = useMemo(() => {
    return clients.filter((client) => {
      const matchesSearch =
        client.clientId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.clientName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' ? true : client.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [clients, searchTerm, statusFilter]);

  const handleSync = () => {
    setSyncState({ status: 'syncing', lastRun: syncState.lastRun });
    setTimeout(() => {
      setSyncState({ status: 'success', lastRun: new Date() });
    }, 1000);
  };

  if (loading && clients.length === 0) {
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
          <Typography variant="h2" sx={{ mb: 1 }}>Institutional Clients</Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 500 }}>
            Management of client portfolios, KYC profiles, and account status.
          </Typography>
        </Box>
        <Stack direction="row" spacing={2}>
          <Button variant="outlined" startIcon={<RefreshCw size={16} />} onClick={handleSync}>
            {syncState.status === 'syncing' ? 'Syncing...' : 'Flexcube Sync'}
          </Button>
          <Button variant="contained" startIcon={<UserPlus size={16} />} onClick={() => navigate('/clients/onboard')}>
            Onboard Client
          </Button>
        </Stack>
      </Box>

      <Grid container spacing={3} mb={6}>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Total Managed Assets"
            value={currencyFormatter.format(clients.reduce((sum, c) => sum + (c.portfolioValue || 0), 0))}
            icon={<Briefcase size={22} />}
            color="primary"
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Active Mandates"
            value={clients.filter(c => c.status === 'active').length}
            icon={<ShieldCheck size={22} />}
            color="success"
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Avg. Portfolio Size"
            value={currencyFormatter.format(clients.reduce((sum, c) => sum + (c.portfolioValue || 0), 0) / clients.length)}
            icon={<Activity size={22} />}
            color="secondary"
          />
        </Grid>
      </Grid>

      <Card>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ mb: 4, display: 'flex', gap: 2 }}>
            <TextField
              placeholder="Search by client name or account ID..."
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
            <TextField
              select
              SelectProps={{ native: true }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              sx={{ minWidth: 200 }}
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="pending_closure">Pending Closure</option>
              <option value="closed">Closed</option>
            </TextField>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Client Entity</TableCell>
                  <TableCell>Account ID</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Risk Rating</TableCell>
                  <TableCell align="right">Portfolio Valuation</TableCell>
                  <TableCell align="right">Cash Balance</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredClients.map((client) => (
                  <TableRow key={client.clientId} hover>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1.5}>
                        <Avatar sx={{ bgcolor: 'primary.light', color: 'primary.main', fontWeight: 800 }}>
                          {client.clientName?.[0]}
                        </Avatar>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>{client.clientName}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{client.clientId}</TableCell>
                    <TableCell>
                      <Chip
                        label={client.status}
                        size="small"
                        sx={{
                          bgcolor: client.status === 'active' ? 'hsla(158, 64%, 42%, 0.1)' : 'hsla(1, 83%, 62%, 0.1)',
                          color: client.status === 'active' ? 'success.main' : 'error.main',
                          fontWeight: 700,
                          fontSize: '0.65rem',
                          textTransform: 'uppercase'
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={client.kycStatus?.toUpperCase() || 'TIER 2'}
                        variant="outlined"
                        size="small"
                        sx={{ fontWeight: 600, fontSize: '0.6rem' }}
                      />
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>
                      {currencyFormatter.format(client.portfolioValue || 0)}
                    </TableCell>
                    <TableCell align="right" sx={{ color: 'text.secondary' }}>
                      {currencyFormatter.format(client.cashBalance || 0)}
                    </TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                        <Button
                          size="small"
                          variant="text"
                          startIcon={<ExternalLink size={14} />}
                          onClick={() => navigate(`/clients/${client.clientId}`)}
                        >
                          Details
                        </Button>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
}

function normalizeClient(client) {
  return {
    ...client,
    clientId: client.clientId || 'N/A',
    clientName: client.clientName || 'Unnamed Entity',
    status: client.status || 'active',
  };
}

function seedClients() {
  return [
    { clientId: 'CL-0012', clientName: 'Zenith Pensions Nominees', status: 'active', portfolioValue: 1250000000, cashBalance: 45000000, kycStatus: 'tier3' },
    { clientId: 'CL-0045', clientName: 'Standard Chartered Fund', status: 'active', portfolioValue: 840000000, cashBalance: 12000000, kycStatus: 'tier2' },
    { clientId: 'CL-0091', clientName: 'Leadway Assurance', status: 'active', portfolioValue: 3200000000, cashBalance: 180000000, kycStatus: 'tier3' },
    { clientId: 'CL-0112', clientName: 'First Bank Asset Mgmt', status: 'pending_closure', portfolioValue: 120000000, cashBalance: 500000, kycStatus: 'tier2' },
  ];
}
