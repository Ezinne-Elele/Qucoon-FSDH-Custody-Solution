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
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Search,
  RefreshCw,
  Eye,
  UserPlus,
  Shield,
  Clock,
  CheckCircle2,
  X,
  Mail,
  UserCheck,
} from 'lucide-react';
import { userService } from '../../services/userService';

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

export default function ViewUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await userService.getUsers({ limit: 100 });
      const list = response?.users || response?.data || (Array.isArray(response) ? response : []);
      setUsers(list);
    } catch (err) {
      setError(err.message || 'Failed to load users');
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const searchLower = searchTerm.toLowerCase();
      return (
        !searchTerm ||
        user.email?.toLowerCase().includes(searchLower) ||
        user.firstName?.toLowerCase().includes(searchLower) ||
        user.lastName?.toLowerCase().includes(searchLower)
      );
    });
  }, [users, searchTerm]);

  if (loading && users.length === 0) {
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
          <Typography variant="h2" sx={{ mb: 1 }}>Access Management</Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 500 }}>
            Control system permissions, user roles, and security protocols.
          </Typography>
        </Box>
        <Stack direction="row" spacing={2}>
          <Button variant="outlined" startIcon={<RefreshCw size={16} />} onClick={fetchUsers}>
            Refresh Users
          </Button>
          <Button variant="contained" startIcon={<UserPlus size={16} />}>
            Invite Admin
          </Button>
        </Stack>
      </Box>

      <Grid container spacing={3} mb={6}>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Active Personnel"
            value={users.filter(u => u.isActive !== false).length}
            icon={<UserCheck size={22} />}
            color="success"
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard
            title="System Administrators"
            value={users.filter(u => u.role === 'admin').length}
            icon={<Shield size={22} />}
            color="primary"
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Recent Onboardings"
            value="12"
            icon={<Clock size={22} />}
            color="secondary"
          />
        </Grid>
      </Grid>

      <Card>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ mb: 4 }}>
            <TextField
              placeholder="Search by name, email, or role..."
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
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Full Name</TableCell>
                  <TableCell>Email Identity</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell>Security Level</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredUsers.map((user) => (
                  <TableRow key={user.userId || user.id} hover>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1.5}>
                        <Avatar sx={{ bgcolor: 'secondary.light', color: 'secondary.main', fontWeight: 700 }}>
                          {user.firstName?.[0]}
                        </Avatar>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>{`${user.firstName || ''} ${user.lastName || ''}`}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1} sx={{ color: 'text.secondary' }}>
                        <Mail size={14} />
                        <Typography variant="body2">{user.email}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={user.role || 'viewer'}
                        size="small"
                        sx={{
                          bgcolor: 'primary.light',
                          color: 'primary.main',
                          fontWeight: 700,
                          fontSize: '0.65rem',
                          textTransform: 'uppercase'
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.disabled' }}>
                        {(user.permissions || []).length} PERMISSIONS
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={user.isActive !== false ? 'ACTIVE' : 'INACTIVE'}
                        size="small"
                        sx={{
                          bgcolor: user.isActive !== false ? 'hsla(158, 64%, 42%, 0.1)' : 'hsla(1, 83%, 62%, 0.1)',
                          color: user.isActive !== false ? 'success.main' : 'error.main',
                          fontWeight: 800,
                          fontSize: '0.6rem'
                        }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <IconButton size="small" onClick={() => { setSelectedUser(user); setViewDialogOpen(true); }}>
                        <Eye size={16} />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Dialog open={viewDialogOpen} onClose={() => setViewDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h5" sx={{ fontWeight: 800 }}>User Profile</Typography>
          <IconButton onClick={() => setViewDialogOpen(false)} size="small"><X size={20} /></IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {selectedUser && (
            <Stack spacing={4} py={2}>
              <Box display="flex" alignItems="center" gap={3}>
                <Avatar sx={{ width: 64, height: 64, bgcolor: 'primary.main', fontSize: '1.5rem', fontWeight: 800 }}>
                  {selectedUser.firstName?.[0]}
                </Avatar>
                <Box>
                  <Typography variant="h4">{selectedUser.firstName} {selectedUser.lastName}</Typography>
                  <Typography variant="body1" color="text.secondary">{selectedUser.email}</Typography>
                </Box>
              </Box>

              <Grid container spacing={3}>
                <Grid item xs={6}>
                  <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 800 }}>SYSTEM ROLE</Typography>
                  <Typography variant="h6" sx={{ textTransform: 'capitalize' }}>{selectedUser.role}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 800 }}>ACCOUNT STATUS</Typography>
                  <Box display="flex" alignItems="center" gap={1} mt={0.5}>
                    <CheckCircle2 size={16} color="green" />
                    <Typography variant="h6">Active</Typography>
                  </Box>
                </Grid>
              </Grid>

              <Box>
                <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 800, mb: 1, display: 'block' }}>ASSIGNED PERMISSIONS</Typography>
                <Box display="flex" gap={1} flexWrap="wrap">
                  {selectedUser.permissions?.map(p => (
                    <Chip key={p} label={p.replace(/_/g, ' ')} size="small" variant="outlined" sx={{ fontWeight: 600 }} />
                  ))}
                </Box>
              </Box>
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button fullWidth variant="contained" onClick={() => setViewDialogOpen(false)}>Edit Access Scope</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
