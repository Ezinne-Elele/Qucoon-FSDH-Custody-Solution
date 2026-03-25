import React, { useState, useEffect } from 'react';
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
  CircularProgress,
  Alert,
  Chip,
  Stack,
  Button,
  InputAdornment,
  TextField,
} from '@mui/material';
import {
  Shield,
  Search,
  Download,
  RefreshCw,
  Clock,
  User as UserIcon,
  Activity,
  FileText
} from 'lucide-react';
import { auditService } from '../../services/auditService';

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const response = await auditService.getAuditLogs();
      setLogs(response.logs || response.data || []);
    } catch (err) {
      setError('System audit feed currently unavailable');
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = logs.filter(log =>
    log.userId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.action?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.resource?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading && logs.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Stack spacing={2} alignItems="center">
          <CircularProgress size={32} thickness={5} sx={{ color: '#013399' }} />
          <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.secondary', letterSpacing: '0.05em' }}>SYNCHRONIZING SECURITY LOGS...</Typography>
        </Stack>
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', md: 'flex-end' }} gap={3} mb={4}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.02em' }}>
            System Audit Trail
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
            Immutable immutable record of all custodial operations and security events.
          </Typography>
        </Box>
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            onClick={fetchLogs}
            startIcon={<RefreshCw size={16} className={loading ? 'animate-spin' : ''} />}
            sx={{ height: 44, borderRadius: 2, fontWeight: 700, px: 3 }}
          >
            REFRESH
          </Button>
          <Button
            variant="contained"
            startIcon={<Download size={18} />}
            sx={{ height: 44, borderRadius: 2, fontWeight: 800, px: 3 }}
          >
            EXPORT LOGS
          </Button>
        </Stack>
      </Box>

      {error && <Alert severity="info" sx={{ mb: 3, borderRadius: 3, fontWeight: 600 }}>{error}</Alert>}

      <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3, overflow: 'hidden' }}>
        <Box sx={{ p: 3, bgcolor: 'rgba(0,0,0,0.01)', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Search by operative, action or resource pool..."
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
              <TableRow sx={{ bgcolor: 'rgba(0,0,0,0.01)' }}>
                <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Event Timestamp</TableCell>
                <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Operative</TableCell>
                <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Action Performed</TableCell>
                <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Resource Target</TableCell>
                <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Outcome</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 10 }}>
                    <Box sx={{ opacity: 0.3, textAlign: 'center' }}>
                      <Shield size={48} style={{ marginBottom: 16 }} />
                      <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>AUDIT REPOSITORY CLEAR</Typography>
                      <Typography variant="body2">No matching security events detected in this cycle.</Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                filteredLogs.map((log) => (
                  <TableRow key={log.logId || log.id} hover>
                    <TableCell sx={{ py: 2 }}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Clock size={14} color="#64748b" />
                        <Typography variant="body2" sx={{ fontWeight: 700, fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>
                          {log.timestamp ? new Date(log.timestamp).toLocaleString('en-GB') : '-'}
                        </Typography>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <UserIcon size={14} color="#013399" />
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>{log.userId || 'SYSTEM_DAEMON'}</Typography>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Activity size={14} color="#013399" />
                        <Typography variant="body2" sx={{ fontWeight: 600, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.02em' }}>
                          {log.action?.replace(/_/g, ' ') || '-'}
                        </Typography>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <FileText size={14} color="#F9B233" />
                        <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.secondary' }}>{log.resource || '-'}</Typography>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={log.status?.toUpperCase() || 'SUCCESS'}
                        size="small"
                        sx={{
                          height: 20,
                          fontSize: '0.65rem',
                          fontWeight: 900,
                          bgcolor: log.status === 'failure' ? 'rgba(211, 47, 47, 0.1)' : 'rgba(46, 125, 50, 0.1)',
                          color: log.status === 'failure' ? '#d32f2f' : '#2e7d32',
                        }}
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
}
