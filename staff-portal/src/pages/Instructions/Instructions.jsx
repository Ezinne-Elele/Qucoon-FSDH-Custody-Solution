import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  CircularProgress,
  Alert,
  Button,
  TextField,
  InputAdornment,
  Grid,
  Stack,
  Tooltip,
} from '@mui/material';
import {
  Eye as ViewIcon,
  Search as SearchIcon,
  ClipboardList,
  FileCheck,
  FileX,
  ArrowRight,
  Info
} from 'lucide-react';
import { instructionService } from '../../services/instructionService';
import { useAuth } from '../../contexts/AuthContext';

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
            boxShadow: `0 8px 16px -4px hsla(${color === 'primary' ? '221, 83%, 45%' : color === 'success' ? '158, 64%, 42%' : color === 'warning' ? '43, 96%, 56%' : '1, 83%, 62%'}, 0.3)`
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

export default function Instructions() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [instructions, setInstructions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchInstructions();
    const interval = setInterval(fetchInstructions, 30000);
    return () => clearInterval(interval);
  }, [filterStatus]);

  const fetchInstructions = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filterStatus !== 'all') params.status = filterStatus;

      const response = await instructionService.getInstructions(params);
      const data = response.instructions || response.data || (Array.isArray(response) ? response : []);

      const filtered = data.filter(inst =>
        ['pending_approval', 'submitted', 'pending', 'approved', 'rejected'].includes(inst.status)
      );
      setInstructions(filtered);
    } catch (err) {
      setError('Failed to load instructions');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const statusMap = {
      approved: { bg: 'hsla(158, 64%, 42%, 0.1)', color: 'success.main' },
      rejected: { bg: 'hsla(1, 83%, 62%, 0.1)', color: 'error.main' },
      pending_approval: { bg: 'hsla(43, 96%, 56%, 0.1)', color: 'warning.main' },
      pending: { bg: 'hsla(43, 96%, 56%, 0.1)', color: 'warning.main' },
      submitted: { bg: 'hsla(221, 83%, 45%, 0.1)', color: 'primary.main' },
    };
    return statusMap[status] || { bg: 'hsla(210, 20%, 45%, 0.1)', color: 'text.secondary' };
  };

  const filteredInstructions = instructions.filter((instruction) => {
    const term = searchTerm.toLowerCase();
    return (
      instruction.instructionId?.toLowerCase().includes(term) ||
      instruction.clientId?.toLowerCase().includes(term) ||
      instruction.isin?.toLowerCase().includes(term)
    );
  });

  if (loading && instructions.length === 0) {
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
          <Typography variant="h2" sx={{ mb: 1 }}>Client Instructions</Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 500 }}>
            Management and tracking of client-initiated asset movements.
          </Typography>
        </Box>
        <Button
          variant="contained"
          endIcon={<ArrowRight size={18} />}
          onClick={() => navigate('/authorization-queue')}
          sx={{ px: 4 }}
        >
          Authorization Queue
        </Button>
      </Box>

      <Alert
        severity="info"
        icon={<Info size={20} />}
        sx={{
          mb: 6,
          borderRadius: 3,
          bgcolor: 'hsla(221, 83%, 45%, 0.05)',
          border: '1px solid hsla(221, 83%, 45%, 0.1)',
          color: 'primary.main',
          '& .MuiAlert-icon': { color: 'primary.main' }
        }}
      >
        Instructions with status <strong>"Pending"</strong> are awaiting review in the Authorization Queue.
      </Alert>

      <Grid container spacing={3} mb={6}>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Pending Approval"
            value={instructions.filter((i) => ['pending_approval', 'submitted', 'pending'].includes(i.status)).length}
            icon={<ClipboardList size={22} />}
            color="warning"
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Total Approved"
            value={instructions.filter((i) => i.status === 'approved').length}
            icon={<FileCheck size={22} />}
            color="success"
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Total Rejected"
            value={instructions.filter((i) => i.status === 'rejected').length}
            icon={<FileX size={22} />}
            color="error"
          />
        </Grid>
      </Grid>

      <Card>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ mb: 4, display: 'flex', gap: 2 }}>
            <TextField
              placeholder="Search by ID, Client, or ISIN..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon size={18} color="gray" />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              select
              SelectProps={{ native: true }}
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              sx={{ minWidth: 200 }}
            >
              <option value="all">All Statuses</option>
              <option value="pending_approval">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </TextField>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Instruction ID</TableCell>
                  <TableCell>Client Reference</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>ISIN / Security</TableCell>
                  <TableCell align="right">Amount / Qty</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Timestamp</TableCell>
                  <TableCell align="right">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredInstructions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 6, color: 'text.disabled' }}>
                      No matching instructions found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredInstructions.map((instruction) => {
                    const statusStyle = getStatusColor(instruction.status);
                    return (
                      <TableRow key={instruction.instructionId} hover>
                        <TableCell sx={{ fontWeight: 700 }}>{instruction.instructionId}</TableCell>
                        <TableCell sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>{instruction.clientId}</TableCell>
                        <TableCell sx={{ textTransform: 'capitalize' }}>{instruction.instructionType || 'Trade'}</TableCell>
                        <TableCell sx={{ fontFamily: 'monospace' }}>{instruction.isin}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>{instruction.quantity?.toLocaleString()}</TableCell>
                        <TableCell>
                          <Chip
                            label={instruction.status?.replace('_', ' ')}
                            size="small"
                            sx={{
                              bgcolor: statusStyle.bg,
                              color: statusStyle.color,
                              fontWeight: 700,
                              fontSize: '0.65rem',
                              textTransform: 'uppercase'
                            }}
                          />
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.85rem', color: 'text.secondary' }}>
                          {instruction.createdAt ? new Date(instruction.createdAt).toLocaleDateString('en-GB') : '-'}
                        </TableCell>
                        <TableCell align="right">
                          <Tooltip title="View Details">
                            <IconButton
                              size="small"
                              onClick={() => navigate(`/instructions/${instruction.instructionId}`)}
                              sx={{ bgcolor: 'background.default' }}
                            >
                              <ViewIcon size={16} color="gray" />
                            </IconButton>
                          </Tooltip>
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
    </Box>
  );
}
