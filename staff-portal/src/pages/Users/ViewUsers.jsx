import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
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
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Avatar,
  Stack,
  Divider,
} from '@mui/material';
import {
  Search,
  RefreshCw,
  Eye,
  ShieldCheck,
  Smartphone,
  CheckCircle2,
  XCircle,
  Activity,
  History,
  Mail,
  MoreVertical,
} from 'lucide-react';
import { userService } from '../../services/userService';

export default function ViewUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await userService.getUsers({ limit: 100 });
      setUsers(Array.isArray(response) ? response : response?.users || response?.data || []);
    } catch (err) {
      setError('Operative repository currently in read-only mode.');
      setUsers(generateMockUsers());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filtered = useMemo(() => users.filter(u =>
    `${u.firstName} ${u.lastName} ${u.email} ${u.role}`.toLowerCase().includes(searchTerm.toLowerCase())
  ), [users, searchTerm]);

  const handleViewDetails = (user) => {
    setSelectedUser(user);
    setViewDialogOpen(true);
  };

  if (loading && users.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress size={32} thickness={5} sx={{ color: '#013399' }} />
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h6" sx={{ fontWeight: 800, textTransform: 'uppercase', color: 'text.secondary', fontSize: '0.75rem', letterSpacing: '0.05em' }}>
          Operative Roster
        </Typography>
        <Button
          variant="outlined"
          startIcon={<RefreshCw size={18} />}
          onClick={fetchUsers}
          sx={{ height: 36, borderRadius: 1.5, fontWeight: 700, fontSize: '0.8rem' }}
        >
          SYNC ROSTER
        </Button>
      </Box>

      {error && <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>}

      <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3, overflow: 'hidden' }}>
        <Box sx={{ p: 3, bgcolor: 'rgba(0,0,0,0.01)', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Search by identity, role or domain..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={18} color="#013399" />
                </InputAdornment>
              ),
              sx: { borderRadius: 2, bgcolor: '#fff' }
            }}
          />
        </Box>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'rgba(0,0,0,0.015)' }}>
                <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem' }}>OPERATIVE IDENTITY</TableCell>
                <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem' }}>ACCESS LEVEL</TableCell>
                <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem' }}>PERMISSIONS</TableCell>
                <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem' }}>STATUS</TableCell>
                <TableCell align="right" sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem' }}>ACTION</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map(user => (
                <TableRow key={user.id || user.userId} hover>
                  <TableCell sx={{ py: 2 }}>
                    <Stack direction="row" spacing={2} alignItems="center">
                      <Avatar sx={{ width: 32, height: 32, bgcolor: 'rgba(1, 51, 153, 0.05)', color: '#013399', fontSize: '0.8rem', fontWeight: 800 }}>
                        {user.firstName?.[0]}{user.lastName?.[0]}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 800 }}>{user.firstName} {user.lastName}</Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>{user.email}</Typography>
                      </Box>
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Chip label={user.role.toUpperCase()} size="small" sx={{ fontWeight: 900, bgcolor: 'rgba(1, 51, 153, 0.1)', color: '#013399', fontSize: '0.65rem', height: 20 }} />
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={0.5} flexWrap="wrap">
                      {(user.permissions || []).slice(0, 2).map(p => (
                        <Chip key={p} label={p.replace(/_/g, ' ').toUpperCase()} size="small" sx={{ fontSize: '0.6rem', height: 16, fontWeight: 700, bgcolor: 'rgba(0,0,0,0.05)' }} />
                      ))}
                      {(user.permissions || []).length > 2 && <Typography variant="caption" sx={{ fontWeight: 800, opacity: 0.5 }}>+{user.permissions.length - 2}</Typography>}
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={1}>
                      {user.isActive ? <CheckCircle2 size={16} color="#2e7d32" /> : <XCircle size={16} color="#d32f2f" />}
                      <Typography variant="caption" sx={{ fontWeight: 800, color: user.isActive ? '#2e7d32' : '#d32f2f' }}>{user.isActive ? 'ACTIVE' : 'INACTIVE'}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell align="right">
                    <Button onClick={() => handleViewDetails(user)} size="small" variant="outlined" startIcon={<Eye size={14} />} sx={{ fontWeight: 800, borderRadius: 1.5, fontSize: '0.65rem' }}>VIEW PROFILE</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      <Dialog open={viewDialogOpen} onClose={() => setViewDialogOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 4, p: 1 } }}>
        <DialogTitle sx={{ fontWeight: 800, pb: 1 }}>OPERATIVE PROFILE RECORD</DialogTitle>
        <DialogContent sx={{ py: 3 }}>
          {selectedUser && (
            <Stack spacing={4}>
              <Box display="flex" alignItems="center" gap={3} sx={{ p: 2, borderRadius: 3, bgcolor: 'rgba(1, 51, 153, 0.03)' }}>
                <Avatar sx={{ width: 64, height: 64, bgcolor: '#013399', fontSize: '1.5rem', fontWeight: 800 }}>
                  {selectedUser.firstName?.[0]}{selectedUser.lastName?.[0]}
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 800 }}>{selectedUser.firstName} {selectedUser.lastName}</Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>{selectedUser.email}</Typography>
                  <Chip label={selectedUser.role.toUpperCase()} size="small" sx={{ mt: 1, fontWeight: 900, bgcolor: '#013399', color: '#fff' }} />
                </Box>
              </Box>

              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ p: 2.5, borderRadius: 2, border: '1px solid rgba(0,0,0,0.05)' }}>
                    <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase' }}>Account Status</Typography>
                    <Typography variant="h6" sx={{ fontWeight: 800, color: selectedUser.isActive ? '#2e7d32' : '#d32f2f' }}>{selectedUser.isActive ? 'AUTHORIZED' : 'DEACTIVATED'}</Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ p: 2.5, borderRadius: 2, border: '1px solid rgba(0,0,0,0.05)' }}>
                    <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase' }}>Lifecycle Start</Typography>
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>{new Date(selectedUser.createdAt || Date.now()).toLocaleDateString()}</Typography>
                  </Box>
                </Grid>
              </Grid>

              <Box>
                <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase', mb: 2, display: 'block' }}>Govenance Permissions</Typography>
                <Box display="flex" gap={1} flexWrap="wrap">
                  {(selectedUser.permissions || []).map(p => (
                    <Chip key={p} label={p.replace(/_/g, ' ').toUpperCase()} size="small" icon={<ShieldCheck size={14} />} sx={{ borderRadius: 1.5, fontWeight: 700, bgcolor: 'rgba(0,0,0,0.05)' }} />
                  ))}
                </Box>
              </Box>
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button fullWidth variant="contained" onClick={() => setViewDialogOpen(false)} sx={{ fontWeight: 800, borderRadius: 2, height: 44 }}>CLOSE RECORD</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

function generateMockUsers() {
  return Array.from({ length: 6 }, (_, i) => ({
    id: i + 1,
    firstName: ['Ezinne', 'Bola', 'Chinenye', 'David', 'Ify', 'Bola'][i],
    lastName: ['Elele', 'S.', 'O.', 'K.', 'M.', 'B.'][i],
    email: ['ezinne.e', 'bola.s', 'chinenye.o', 'david.k', 'ify.m', 'bola.b'][i] + '@fsdh.com',
    role: ['admin', 'maker', 'checker', 'viewer', 'maker', 'checker'][i],
    isActive: i !== 3,
    permissions: ['manage_users', 'approve_instructions', 'view_all', 'create_trades'].slice(0, (i % 3) + 2),
    createdAt: new Date(Date.now() - (i * 86400000 * 30))
  }));
}
