import React, { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  TableContainer,
} from '@mui/material';
import {
  ShieldCheck,
  UserCheck,
  Lock,
  History,
  Fingerprint,
  Activity,
  AlertTriangle,
} from 'lucide-react';
import { auditService } from '../../services/auditService';
import { exceptionService } from '../../services/exceptionService';

const StatCard = ({ title, value, subtitle, icon, color = 'primary' }) => (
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
      {subtitle && (
        <Typography variant="caption" sx={{ color: 'text.disabled', mt: 1, display: 'block' }}>
          {subtitle}
        </Typography>
      )}
    </CardContent>
  </Card>
);

export default function Compliance() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exceptionSummary, setExceptionSummary] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [auditLogs, exceptionStats] = await Promise.all([
        auditService.getAuditLogs({ limit: 50 }),
        exceptionService.getDashboardSummary(),
      ]);
      setLogs(auditLogs.logs || auditLogs.data || []);
      setExceptionSummary(exceptionStats);
    } catch (err) {
      setError('Failed to sync compliance stream');
    } finally {
      setLoading(false);
    }
  };

  const activeSessions = new Set(logs.map((log) => log.userId)).size;
  const failedLogins = logs.filter((log) => log.action?.toLowerCase().includes('login_failed')).length;
  const systemSecure = (exceptionSummary?.summary?.open || 0) === 0;

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress thickness={3} />
      </Box>
    );
  }

  return (
    <Box sx={{ animation: 'fadeIn 0.6s ease-out' }}>
      <Box sx={{ mb: 6 }}>
        <Typography variant="h2" sx={{ mb: 1 }}>Security Oversight</Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 500 }}>
          Real-time audit trails, session monitoring, and system integrity checks.
        </Typography>
      </Box>

      {error && <Alert severity="warning" sx={{ mb: 4, borderRadius: 3 }}>{error}</Alert>}

      <Grid container spacing={3} mb={6}>
        <Grid item xs={12} md={4}>
          <StatCard
            title="System Status"
            value={systemSecure ? 'Nominal' : 'Attention'}
            subtitle={`${exceptionSummary?.summary?.open || 0} Open Exceptions`}
            icon={<ShieldCheck size={22} />}
            color={systemSecure ? 'success' : 'warning'}
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Unique Participants"
            value={activeSessions}
            subtitle="Active in last 50 events"
            icon={<Fingerprint size={22} />}
            color="primary"
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Security Events"
            value={failedLogins}
            subtitle="Recent access retry attempts"
            icon={<Lock size={22} />}
            color="error"
          />
        </Grid>
      </Grid>

      <Card>
        <CardContent sx={{ p: 4 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
            <Box display="flex" alignItems="center" gap={1.5}>
              <History size={22} color="gray" />
              <Typography variant="h4" sx={{ fontWeight: 800 }}>Immutability Log</Typography>
            </Box>
            <Chip icon={<Activity size={14} />} label="Live Feed" color="success" variant="outlined" sx={{ fontWeight: 800 }} />
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Timestamp</TableCell>
                  <TableCell>Operation (Action)</TableCell>
                  <TableCell>Subject (User)</TableCell>
                  <TableCell>Role Context</TableCell>
                  <TableCell>IP Address</TableCell>
                  <TableCell align="right">Result State</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {logs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 6, color: 'text.disabled' }}>
                      No audit events recorded in this period.
                    </TableCell>
                  </TableRow>
                ) : (
                  logs.map((log) => (
                    <TableRow key={log._id || log.id} hover>
                      <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>
                        {log.timestamp ? new Date(log.timestamp).toLocaleTimeString() : '--'}
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem' }}>{log.action?.replace(/_/g, ' ')}</TableCell>
                      <TableCell sx={{ color: 'text.secondary' }}>{log.userId}</TableCell>
                      <TableCell>
                        <Chip label={log.userRole?.toUpperCase()} size="small" variant="outlined" sx={{ fontWeight: 800, fontSize: '0.6rem' }} />
                      </TableCell>
                      <TableCell sx={{ color: 'text.disabled', fontSize: '0.85rem' }}>{log.ipAddress || 'Internal'}</TableCell>
                      <TableCell align="right">
                        <Chip
                          label={log.responseStatus || 'PROCESSED'}
                          size="small"
                          sx={{
                            bgcolor: log.responseStatus === 'failure' ? 'hsla(1, 83%, 62%, 0.1)' : 'hsla(158, 64%, 42%, 0.1)',
                            color: log.responseStatus === 'failure' ? 'error.main' : 'success.main',
                            fontWeight: 800,
                            fontSize: '0.6rem'
                          }}
                        />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
}
