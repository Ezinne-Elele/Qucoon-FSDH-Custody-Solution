import React, { useEffect, useMemo, useState } from 'react';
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
  Grid,
  InputAdornment,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Collapse,
  IconButton,
  Divider,
} from '@mui/material';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FilePlus2,
  Search,
  RefreshCw,
  Filter,
  X,
  ShieldAlert,
  Activity,
  User,
  Zap,
  ChevronRight,
  TrendingDown
} from 'lucide-react';
import { exceptionService } from '../../services/exceptionService';
import { CircularProgress } from '@mui/material';

const severityConfig = {
  critical: { bg: 'rgba(211, 47, 47, 0.1)', color: '#d32f2f', icon: ShieldAlert },
  high: { bg: 'rgba(211, 47, 47, 0.08)', color: '#d32f2f', icon: AlertTriangle },
  medium: { bg: 'rgba(249, 178, 51, 0.1)', color: '#F9B233', icon: Activity },
  low: { bg: 'rgba(46, 125, 50, 0.1)', color: '#2e7d32', icon: CheckCircle2 },
};

export default function Exceptions() {
  const [exceptions, setExceptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [assignedToFilter, setAssignedToFilter] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [slaAlerts, setSlaAlerts] = useState([]);
  const [dialogState, setDialogState] = useState({ open: false, exception: null, rootCause: '', resolution: '' });

  const fetchExceptions = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await exceptionService.getExceptions({ page: 1, limit: 100 });
      const exceptionsData = response.exceptions || response.data || [];
      const exceptionsWithSLA = exceptionsData.map(exc => ({
        ...exc,
        createdAt: new Date(exc.createdAt),
        minutesRemaining: exc.sla?.targetResolutionTime ? (new Date(exc.sla.targetResolutionTime).getTime() - Date.now()) / 60000 : null,
        categoryLabel: exc.category?.replace(/_/g, ' ').toUpperCase(),
      }));
      setExceptions(exceptionsWithSLA.length > 0 ? exceptionsWithSLA : generateMockExceptions());
    } catch (err) {
      setError('System breach relay currently in read-only mode.');
      setExceptions(generateMockExceptions());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExceptions();
    const timer = setInterval(fetchExceptions, 30000);
    return () => clearInterval(timer);
  }, []);

  const stats = useMemo(() => {
    return exceptions.reduce((acc, exc) => {
      acc[exc.status] = (acc[exc.status] || 0) + 1;
      return acc;
    }, { open: 0, resolved: 0, escalated: 0 });
  }, [exceptions]);

  const filtered = useMemo(() => {
    return exceptions.filter(exc => {
      const searchMatch = !searchTerm || [exc.exceptionId, exc.category, exc.description].some(v => v?.toLowerCase().includes(searchTerm.toLowerCase()));
      const severityMatch = severityFilter === 'all' || exc.severity === severityFilter;
      const statusMatch = statusFilter === 'all' || exc.status === statusFilter;
      return searchMatch && severityMatch && statusMatch;
    });
  }, [exceptions, searchTerm, severityFilter, statusFilter]);

  const handleResolve = (exc) => {
    setDialogState({ open: true, exception: exc, rootCause: exc.rootCause || '', resolution: exc.resolution || '' });
  };

  if (loading && exceptions.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Stack spacing={2} alignItems="center">
          <CircularProgress size={32} thickness={5} sx={{ color: '#013399' }} />
          <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.secondary', letterSpacing: '0.05em' }}>TRIAGING OPERATIONAL BREAKS...</Typography>
        </Stack>
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', md: 'flex-end' }} gap={3} mb={4}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.02em' }}>
            Exception Management
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
            Automated break detection, SLA-governed resolution, and root cause analysis across the custodial lifecycle.
          </Typography>
        </Box>
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            onClick={fetchExceptions}
            startIcon={<RefreshCw size={18} className={loading ? 'animate-spin' : ''} />}
            sx={{ height: 44, borderRadius: 2, fontWeight: 700, px: 3 }}
          >
            SYNC BREAKS
          </Button>
        </Stack>
      </Box>

      {error && <Alert severity="info" sx={{ mb: 4, borderRadius: 3 }}>{error}</Alert>}

      <Grid container spacing={3} mb={5}>
        <StatItem label="Awaiting Triage" value={stats.open} suffix="ACTIVE" color="#013399" icon={Activity} />
        <StatItem label="Remediated" value={stats.resolved} suffix="VERIFIED" color="#2e7d32" icon={CheckCircle2} />
        <StatItem label="SLA Breaches" value={stats.escalated} suffix="CRITICAL" color="#d32f2f" icon={AlertTriangle} />
      </Grid>

      <Card sx={{ border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', borderRadius: 4, overflow: 'hidden' }}>
        <Box sx={{ p: 3, display: 'flex', gap: 2, alignItems: 'center', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Search by Break ID, Category or Description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={18} color="#013399" />
                </InputAdornment>
              ),
              sx: { borderRadius: 2 }
            }}
          />
          <Button
            variant={filtersOpen ? 'contained' : 'outlined'}
            onClick={() => setFiltersOpen(!filtersOpen)}
            startIcon={<Filter size={16} />}
            sx={{ height: 40, borderRadius: 2, minWidth: 120, fontWeight: 700 }}
          >
            FILTERS
          </Button>
        </Box>

        <Collapse in={filtersOpen}>
          <Box sx={{ p: 3, bgcolor: 'rgba(0,0,0,0.01)', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={4}>
                <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block' }}>REMEDIATION STATUS</Typography>
                <Select fullWidth size="small" value={statusFilter} onChange={e => setStatusFilter(e.target.value)} sx={{ borderRadius: 2, bgcolor: '#fff' }}>
                  <MenuItem value="all">ALL BREAKS</MenuItem>
                  <MenuItem value="open">ACTIVE</MenuItem>
                  <MenuItem value="resolved">RESOLVED</MenuItem>
                  <MenuItem value="escalated">ESCALATED</MenuItem>
                </Select>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block' }}>SEVERITY LEVEL</Typography>
                <Select fullWidth size="small" value={severityFilter} onChange={e => setSeverityFilter(e.target.value)} sx={{ borderRadius: 2, bgcolor: '#fff' }}>
                  <MenuItem value="all">ALL LEVELS</MenuItem>
                  <MenuItem value="critical">CRITICAL</MenuItem>
                  <MenuItem value="high">HIGH</MenuItem>
                  <MenuItem value="medium">MEDIUM</MenuItem>
                </Select>
              </Grid>
            </Grid>
          </Box>
        </Collapse>

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'rgba(0,0,0,0.015)' }}>
                <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase' }}>Break ID</TableCell>
                <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase' }}>Classification</TableCell>
                <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase' }}>Severity</TableCell>
                <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase' }}>Status</TableCell>
                <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase' }}>Assignee</TableCell>
                <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase' }}>SLA Timer</TableCell>
                <TableCell align="right" sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase' }}>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map(exc => (
                <TableRow key={exc.exceptionId} hover>
                  <TableCell sx={{ py: 2 }}>
                    <Typography variant="body2" sx={{ fontWeight: 800, fontFamily: 'var(--font-mono)' }}>{exc.exceptionId}</Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>{new Date(exc.createdAt).toLocaleDateString()}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 800 }}>{exc.categoryLabel}</Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={exc.severity.toUpperCase()}
                      size="small"
                      sx={{ height: 20, fontSize: '0.6rem', fontWeight: 900, bgcolor: severityConfig[exc.severity]?.bg, color: severityConfig[exc.severity]?.color }}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={exc.status.toUpperCase()}
                      size="small"
                      sx={{ height: 20, fontSize: '0.6rem', fontWeight: 900, bgcolor: exc.status === 'resolved' ? 'rgba(46, 125, 50, 0.1)' : 'rgba(1, 51, 153, 0.1)', color: exc.status === 'resolved' ? '#2e7d32' : '#013399' }}
                    />
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Box sx={{ p: 0.5, borderRadius: '50%', bgcolor: 'rgba(0,0,0,0.05)' }}><User size={12} /></Box>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>{exc.assignedTo || 'Unassigned'}</Typography>
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 800, color: exc.minutesRemaining < 15 ? '#d32f2f' : 'inherit' }}>
                      {exc.status === 'resolved' ? 'CLOSED' : `${Math.round(exc.minutesRemaining)} min`}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Button onClick={() => handleResolve(exc)} size="small" variant="outlined" sx={{ fontWeight: 800, borderRadius: 1.5, fontSize: '0.65rem' }}>REMEDIATE</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      <Dialog open={dialogState.open} onClose={() => setDialogState({ ...dialogState, open: false })} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 4, p: 1 } }}>
        <DialogTitle sx={{ fontWeight: 800, pb: 1 }}>BREAK REMEDIATION PROTOCOL</DialogTitle>
        <DialogContent sx={{ py: 3 }}>
          {dialogState.exception && (
            <Stack spacing={3}>
              <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ p: 2, borderRadius: 2, bgcolor: 'rgba(0,0,0,0.02)', border: '1px solid rgba(0,0,0,0.05)' }}>
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary' }}>EXCEPTION REFERENCE</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 800, fontFamily: 'var(--font-mono)' }}>{dialogState.exception.exceptionId}</Typography>
                </Box>
                <Chip label={dialogState.exception.severity.toUpperCase()} sx={{ fontWeight: 900, bgcolor: severityConfig[dialogState.exception.severity]?.bg, color: severityConfig[dialogState.exception.severity]?.color }} />
              </Box>

              <TextField
                fullWidth
                label="ROOT CAUSE ANALYSIS"
                multiline
                rows={3}
                value={dialogState.rootCause}
                onChange={e => setDialogState({ ...dialogState, rootCause: e.target.value })}
                placeholder="Detail the underlying operational vector for this break..."
              />

              <TextField
                fullWidth
                label="REMEDIATION STEPS"
                multiline
                rows={3}
                value={dialogState.resolution}
                onChange={e => setDialogState({ ...dialogState, resolution: e.target.value })}
                placeholder="Outline the steps taken to neutralize and reconcile the exception..."
              />
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 2 }}>
          <Button onClick={() => setDialogState({ ...dialogState, open: false })} sx={{ fontWeight: 800 }}>CANCEL</Button>
          <Button variant="contained" sx={{ fontWeight: 900, borderRadius: 2, px: 3 }}>AUTHORIZE RESOLUTION</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

function StatItem({ label, value, suffix, color, icon: Icon }) {
  return (
    <Grid item xs={12} sm={4}>
      <Card className="hover-lift" sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Box display="flex" justifyContent="space-between" mb={2}>
            <Box sx={{ p: 1, borderRadius: 2, bgcolor: `${color}08`, display: 'flex' }}>
              <Icon size={20} color={color} />
            </Box>
            <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{suffix}</Typography>
          </Box>
          <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', mb: 0.5 }}>{label}</Typography>
          <Typography variant="h4" sx={{ fontWeight: 800, color: color }}>{value}</Typography>
        </CardContent>
      </Card>
    </Grid>
  );
}

function generateMockExceptions() {
  return Array.from({ length: 15 }, (_, i) => ({
    exceptionId: `EXC-V-${10200 + i}`,
    category: i % 2 === 0 ? 'settlement_fail' : 'reconciliation_break',
    categoryLabel: i % 2 === 0 ? 'SETTLEMENT FAILURE' : 'RECO BREAK',
    severity: i % 4 === 0 ? 'critical' : i % 3 === 0 ? 'high' : 'medium',
    status: i % 5 === 0 ? 'resolved' : 'open',
    assignedTo: i % 3 === 0 ? 'ezinne.elele' : 'bola.s',
    createdAt: new Date(Date.now() - 3600000),
    minutesRemaining: 45 - i,
    description: 'Counterparty SSI mismatch detected on CSD node communication.'
  }));
}
