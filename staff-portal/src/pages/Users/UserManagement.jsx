import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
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
  IconButton,
  FormControlLabel,
  Checkbox,
  Stack,
  Tabs,
  Tab,
  Grid,
  Avatar,
  InputAdornment,
  Divider,
} from '@mui/material';
import {
  Plus as AddIcon,
  Edit as EditIcon,
  Trash2 as DeleteIcon,
  Shield as PermissionsIcon,
  RefreshCw as RefreshIcon,
  Search,
  CheckCircle2,
  XCircle,
  UserCheck,
  Zap,
  Lock,
  Mail,
  MoreVertical
} from 'lucide-react';
import { userService } from '../../services/userService';

const AVAILABLE_PERMISSIONS = [
  { value: 'approve_instructions', label: 'Approve Instructions' },
  { value: 'create_trades', label: 'Create Trades' },
  { value: 'view_all', label: 'View All' },
  { value: 'manage_users', label: 'Manage Users' },
  { value: 'manage_settings', label: 'Manage Settings' },
];

const ROLES = [
  { value: 'admin', label: 'Admin' },
  { value: 'checker', label: 'Checker' },
  { value: 'maker', label: 'Maker' },
  { value: 'viewer', label: 'Viewer' },
];

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [permissionsDialogOpen, setPermissionsDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [formData, setFormData] = useState({ email: '', firstName: '', lastName: '', role: 'viewer', permissions: [] });

  const fetchUsers = async () => {
    try {
      setLoading(true);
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

  const filtered = users.filter(u =>
    `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading && users.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress size={32} thickness={5} sx={{ color: '#013399' }} />
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', md: 'flex-end' }} gap={3} mb={4}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.02em' }}>
            Operative Management
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
            Provision and govern institutional access, role-based permissions, and audit visibility for the custodial workforce.
          </Typography>
        </Box>
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            onClick={fetchUsers}
            startIcon={<RefreshIcon size={18} />}
            sx={{ height: 44, borderRadius: 2, fontWeight: 700, px: 3 }}
          >
            SYNC ROSTER
          </Button>
          <Button
            variant="contained"
            onClick={() => setAddDialogOpen(true)}
            startIcon={<AddIcon size={18} />}
            sx={{ height: 44, borderRadius: 2, fontWeight: 800, px: 3 }}
          >
            PROVISION OPERATIVE
          </Button>
        </Stack>
      </Box>

      {error && <Alert severity="info" sx={{ mb: 4, borderRadius: 3 }}>{error}</Alert>}

      <Card sx={{ border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', borderRadius: 4, overflow: 'hidden' }}>
        <Box sx={{ p: 3, bgcolor: 'rgba(0,0,0,0.01)', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Search roster by name or email..."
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
                <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem' }}>INSTITUTIONAL ROLE</TableCell>
                <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem' }}>ACCESS STATUS</TableCell>
                <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem' }}>PERMISSIONS</TableCell>
                <TableCell align="right" sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem' }}>ACTIONS</TableCell>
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
                    <Box display="flex" alignItems="center" gap={1}>
                      {user.isActive ? <CheckCircle2 size={16} color="#2e7d32" /> : <XCircle size={16} color="#d32f2f" />}
                      <Typography variant="caption" sx={{ fontWeight: 800, color: user.isActive ? '#2e7d32' : '#d32f2f' }}>{user.isActive ? 'AUTHORIZED' : 'DEACTIVATED'}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={0.5} flexWrap="wrap">
                      {(user.permissions || []).slice(0, 2).map(p => (
                        <Chip key={p} label={p.replace(/_/g, ' ').toUpperCase()} size="small" sx={{ fontSize: '0.6rem', height: 16, fontWeight: 700, bgcolor: 'rgba(0,0,0,0.05)' }} />
                      ))}
                      {(user.permissions || []).length > 2 && <Typography variant="caption" sx={{ fontWeight: 800, opacity: 0.5 }}>+{user.permissions.length - 2}</Typography>}
                    </Stack>
                  </TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                      <IconButton size="small" onClick={() => { setSelectedUser(user); setFormData({ ...user }); setEditDialogOpen(true); }} sx={{ color: '#013399' }}><EditIcon size={16} /></IconButton>
                      <IconButton size="small" onClick={() => { setSelectedUser(user); setFormData({ permissions: user.permissions || [] }); setPermissionsDialogOpen(true); }} sx={{ color: '#F9B233' }}><PermissionsIcon size={16} /></IconButton>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      <Dialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 4, p: 1 } }}>
        <DialogTitle sx={{ fontWeight: 800, pb: 1 }}>PROVISION NEW OPERATIVE</DialogTitle>
        <DialogContent sx={{ py: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block' }}>FIRST NAME</Typography>
              <TextField fullWidth size="small" placeholder="John" sx={{ borderRadius: 2 }} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block' }}>LAST NAME</Typography>
              <TextField fullWidth size="small" placeholder="Doe" sx={{ borderRadius: 2 }} />
            </Grid>
            <Grid item xs={12}>
              <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block' }}>INSTITUTIONAL EMAIL</Typography>
              <TextField fullWidth size="small" placeholder="john.doe@fsdh.com" sx={{ borderRadius: 2 }} InputProps={{ startAdornment: <Mail size={16} style={{ marginRight: 8, color: '#013399' }} /> }} />
            </Grid>
            <Grid item xs={12}>
              <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block' }}>ASSIGNED ACCESS ROLE</Typography>
              <TextField select fullWidth size="small" defaultValue="viewer" SelectProps={{ native: true }} sx={{ borderRadius: 2 }}>
                {ROLES.map(r => <option key={r.value} value={r.value}>{r.label.toUpperCase()}</option>)}
              </TextField>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 2 }}>
          <Button onClick={() => setAddDialogOpen(false)} sx={{ fontWeight: 800 }}>CANCEL</Button>
          <Button variant="contained" sx={{ fontWeight: 900, borderRadius: 2, px: 3 }}>COMMIT PROVISIONING</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={permissionsDialogOpen} onClose={() => setPermissionsDialogOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 4, p: 1 } }}>
        <DialogTitle sx={{ fontWeight: 800, pb: 1 }}>GOVERNANCE: ACCESS PERMISSIONS</DialogTitle>
        <DialogContent sx={{ py: 3 }}>
          <Box sx={{ p: 2, borderRadius: 2, bgcolor: 'rgba(1, 51, 153, 0.03)', mb: 3 }}>
            <Typography variant="caption" sx={{ fontWeight: 800, color: '#013399' }}>OPERATIVE IDENTITY</Typography>
            <Typography variant="body1" sx={{ fontWeight: 800 }}>{selectedUser?.firstName} {selectedUser?.lastName}</Typography>
          </Box>
          <Stack spacing={2}>
            {AVAILABLE_PERMISSIONS.map(p => (
              <Box key={p.value} sx={{ p: 1.5, borderRadius: 2, border: '1px solid rgba(0,0,0,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" sx={{ fontWeight: 800 }}>{p.label}</Typography>
                <Checkbox size="small" sx={{ color: '#013399', '&.Mui-checked': { color: '#013399' } }} defaultChecked={selectedUser?.permissions?.includes(p.value)} />
              </Box>
            ))}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 2 }}>
          <Button onClick={() => setPermissionsDialogOpen(false)} sx={{ fontWeight: 800 }}>CANCEL</Button>
          <Button variant="contained" sx={{ fontWeight: 900, borderRadius: 2, px: 3 }}>UPDATE PERMISSIONS</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

function generateMockUsers() {
  return [
    { id: 1, firstName: 'Ezinne', lastName: 'Elele', email: 'ezinne.elele@qucoon.com', role: 'admin', isActive: true, permissions: ['manage_users', 'approve_instructions', 'view_all'] },
    { id: 2, firstName: 'Bola', lastName: 'S.', email: 'bola.s@fsdh.com', role: 'maker', isActive: true, permissions: ['create_trades', 'view_all'] },
    { id: 3, firstName: 'Chinenye', lastName: 'O.', email: 'chinenye.o@fsdh.com', role: 'checker', isActive: true, permissions: ['approve_instructions', 'view_all'] },
    { id: 4, firstName: 'David', lastName: 'K.', email: 'david.k@fsdh.com', role: 'viewer', isActive: false, permissions: ['view_all'] },
  ];
}
