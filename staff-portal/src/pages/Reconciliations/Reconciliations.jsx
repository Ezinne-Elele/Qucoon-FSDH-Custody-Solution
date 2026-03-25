import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Divider,
} from '@mui/material';
import {
  FileUp,
  RefreshCw,
  AlertTriangle,
  Mail,
  CheckCircle2,
  ClipboardList,
  ArrowRight,
  Database,
  Search,
  ChevronRight,
  Info
} from 'lucide-react';

const CLIENTS = ['Zenith Pensions', 'Unity Insurance', 'Sterling Asset', 'Nova Capital', 'FSDH Treasury'];
const INSTRUMENTS = ['ZENITHBANK', 'GTCO', 'DANGCEM', 'UBA', 'MTNN', 'WAPCO'];

export default function Reconciliations() {
  const [sourceFiles, setSourceFiles] = useState({ cscs: [], ngx: [], flexcube: [] });
  const [matches, setMatches] = useState([]);
  const [breaks, setBreaks] = useState([]);
  const [exceptions, setExceptions] = useState([]);
  const [emailStatus, setEmailStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [cutoffPassed, setCutoffPassed] = useState(false);

  useEffect(() => {
    runFullImport();
  }, []);

  const runFullImport = () => {
    setLoading(true);
    setEmailStatus('');
    setCutoffPassed(Math.random() > 0.6);
    setTimeout(() => {
      const cscs = generatePositionFile('CSCS');
      const ngx = generatePositionFile('NGX');
      const flexcube = generateCashFile();
      const { matchedPositions, breaks } = reconcilePositions(cscs, ngx);
      setSourceFiles({ cscs, ngx, flexcube });
      setMatches(matchedPositions);
      setBreaks(breaks);
      setExceptions([]);
      setLoading(false);
    }, 800);
  };

  const stats = useMemo(() => {
    const totalPositions = sourceFiles.cscs.length;
    const matched = matches.length;
    const openBreaks = breaks.filter((b) => b.status === 'open').length;
    const cashVariance = sourceFiles.flexcube.reduce((sum, entry) => sum + Math.abs(entry.variance), 0);
    return { totalPositions, matched, openBreaks, cashVariance };
  }, [sourceFiles, matches, breaks]);

  const handleCreateExceptions = () => {
    const tickets = breaks
      .filter((b) => b.status === 'open')
      .map((b) => ({
        id: randomId('EXC'),
        breakId: b.id,
        clientName: b.clientName,
        instrument: b.instrument,
        severity: b.severity,
        createdAt: new Date(),
        status: 'open',
      }));
    setExceptions(tickets);
  };

  const resolveBreak = (breakId) => {
    setBreaks((prev) => prev.map((b) => (b.id === breakId ? { ...b, status: 'resolved' } : b)));
    setExceptions((prev) => prev.map((exc) => (exc.breakId === breakId ? { ...exc, status: 'resolved' } : exc)));
  };

  const handleSendReport = () => {
    setEmailStatus('REPORT DISPATCHED TO NODES');
    setTimeout(() => {
      setEmailStatus(`Authorized report dispatched to ops@fsdh.com at ${new Date().toLocaleTimeString()}`);
    }, 1000);
  };

  if (loading && sourceFiles.cscs.length === 0) {
    return (
      <Box display="flex" alignItems="center" justifyContent="center" minHeight="420px">
        <Stack spacing={3} alignItems="center">
          <CircularProgress size={32} thickness={5} sx={{ color: '#013399' }} />
          <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.secondary', letterSpacing: '0.05em' }}>EXECUTING RECONCILIATION ENGINE...</Typography>
        </Stack>
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', md: 'flex-end' }} gap={3} mb={4}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.02em' }}>
            Position Reconciliations
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
            Automated tri-party matching between CSCS, NGX, and sub-ledger records.
          </Typography>
        </Box>
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            startIcon={<Database size={16} />}
            sx={{ height: 44, borderRadius: 2, fontWeight: 700, px: 3 }}
          >
            HISTORY
          </Button>
          <Button
            variant="contained"
            startIcon={<RefreshCw size={18} className={loading ? 'animate-spin' : ''} />}
            onClick={runFullImport}
            sx={{ height: 44, borderRadius: 2, fontWeight: 800, px: 3 }}
          >
            EXECUTE MATCH RUN
          </Button>
        </Stack>
      </Box>

      {cutoffPassed && (
        <Alert
          severity="warning"
          variant="outlined"
          sx={{
            mb: 4,
            borderRadius: 3,
            bgcolor: 'rgba(249, 178, 51, 0.05)',
            border: '1px solid rgba(249, 178, 51, 0.2)',
            '& .MuiAlert-icon': { color: '#F9B233' }
          }}
        >
          <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>CRITICAL: SETTLEMENT CUTOFF BREACHED</Typography>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>Unresolved position breaks must be immediately escalated to Compliance and Risk for override authorization.</Typography>
        </Alert>
      )}

      <Grid container spacing={3} mb={5}>
        <StatItem label="Intake Pool" value={stats.totalPositions} suffix="RECS" color="#013399" icon={FileUp} />
        <StatItem label="Confirmed Matches" value={stats.matched} suffix="ALIGN" color="#2e7d32" icon={CheckCircle2} />
        <StatItem label="Active Breaks" value={stats.openBreaks} suffix="ISSUE" color="#d32f2f" icon={AlertTriangle} />
        <StatItem label="Net Variance" value={stats.cashVariance} isCurrency suffix="IMPACT" color="#F9B233" icon={ClipboardList} />
      </Grid>

      <Grid container spacing={4}>
        <Grid item xs={12} lg={4}>
          <Stack spacing={4}>
            <SourceFilesCard files={[
              { name: 'CSCS Central Depository', rows: sourceFiles.cscs.length, source: 'CSCS' },
              { name: 'NGX Market Interface', rows: sourceFiles.ngx.length, source: 'NGX' },
              { name: 'Flexcube Sub-Ledger', rows: sourceFiles.flexcube.length, source: 'Internal' },
            ]} onImport={runFullImport} />

            <CashAuditCard entries={sourceFiles.flexcube} />

            <AutomationCard status={emailStatus} onAction={handleSendReport} />
          </Stack>
        </Grid>

        <Grid item xs={12} lg={8}>
          <TableCard title="ISIN Alignment Discovery" data={matches.concat(breaks)} onResolve={resolveBreak} />
          <Grid container spacing={3} mt={1}>
            <Grid item xs={12} md={6}>
              <BreaksCard breaks={breaks} onEscalate={handleCreateExceptions} active={cutoffPassed} />
            </Grid>
            <Grid item xs={12} md={6}>
              <ExceptionsCard exceptions={exceptions} />
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Box >
  );
}

function StatItem({ label, value, suffix, color, icon: Icon, isCurrency = false }) {
  return (
    <Grid item xs={12} sm={6} md={3}>
      <Card className="hover-lift" sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3, position: 'relative', overflow: 'hidden' }}>
        <Box sx={{ position: 'absolute', right: -10, top: -10, p: 2, borderRadius: '50%', bgcolor: `${color}08` }}>
          <Icon size={48} color={`${color}15`} />
        </Box>
        <CardContent sx={{ p: 2.5 }}>
          <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', mb: 1 }}>
            {label}
          </Typography>
          <Typography variant="h4" sx={{ fontWeight: 800, color: color, lineHeight: 1, mb: 1 }}>
            {isCurrency && '₦'}{value.toLocaleString(undefined, { minimumFractionDigits: isCurrency ? 0 : 0 })}
          </Typography>
          <Typography variant="caption" sx={{ fontWeight: 700, opacity: 0.6 }}>{suffix}</Typography>
        </CardContent>
      </Card>
    </Grid>
  );
}

function SourceFilesCard({ files, onImport }) {
  return (
    <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3 }}>
      <CardContent sx={{ p: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="subtitle2" sx={{ fontWeight: 800, textTransform: 'uppercase', color: 'text.secondary' }}>Batch Intake Feeds</Typography>
          <Button size="small" variant="text" onClick={onImport} startIcon={<RefreshCw size={14} />} sx={{ fontWeight: 700 }}>REFRESH</Button>
        </Box>
        <Stack spacing={1.5}>
          {files.map(file => (
            <Box key={file.name} sx={{ p: 2, borderRadius: 2, bgcolor: 'rgba(0,0,0,0.015)', border: '1px solid rgba(0,0,0,0.04)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 800 }}>{file.name}</Typography>
                <Typography variant="caption" sx={{ fontWeight: 500, color: 'text.secondary' }}>{file.rows} Datasets Staged</Typography>
              </Box>
              <Chip label="ONLINE" size="small" sx={{ height: 18, fontSize: '0.6rem', fontWeight: 900, bgcolor: 'rgba(46, 125, 50, 0.1)', color: '#2e7d32' }} />
            </Box>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
}

function CashAuditCard({ entries }) {
  return (
    <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3 }}>
      <CardContent sx={{ p: 3 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 3, textTransform: 'uppercase', color: 'text.secondary' }}>Internal Cash Audit</Typography>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ py: 1.5, fontWeight: 700, fontSize: '0.65rem' }}>ACCOUNT</TableCell>
                <TableCell align="right" sx={{ py: 1.5, fontWeight: 700, fontSize: '0.65rem' }}>VARIANCE (₦)</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {entries.map(entry => (
                <TableRow key={entry.account}>
                  <TableCell sx={{ py: 1.5, fontWeight: 600 }}>{entry.account}</TableCell>
                  <TableCell align="right" sx={{ py: 1.5, fontWeight: 800, color: entry.variance === 0 ? '#2e7d32' : '#d32f2f', fontFamily: 'var(--font-mono)' }}>
                    {entry.variance.toLocaleString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );
}

function AutomationCard({ status, onAction }) {
  return (
    <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3, bgcolor: '#013399', color: '#fff' }}>
      <CardContent sx={{ p: 3 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 2.5, textTransform: 'uppercase', opacity: 0.8 }}>Reporting Automation</Typography>
        <Typography variant="body2" sx={{ mb: 3, opacity: 0.9, fontWeight: 500 }}>Disseminate authorized reconciliation summaries to institutional stakeholders.</Typography>
        <Button fullWidth variant="contained" onClick={onAction} startIcon={<Mail size={18} />} sx={{ bgcolor: 'rgba(255,255,255,0.1)', '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' }, fontWeight: 800, height: 44, borderRadius: 2 }}>
          DISPATCH DAILY BATCH
        </Button>
        {status && <Typography variant="caption" sx={{ mt: 2, display: 'block', fontWeight: 600, color: '#F9B233' }}>{status}</Typography>}
      </CardContent>
    </Card>
  );
}

function TableCard({ title, data, onResolve }) {
  return (
    <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3, mb: 4 }}>
      <CardContent sx={{ p: 0 }}>
        <Box sx={{ p: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 800, textTransform: 'uppercase', color: 'text.secondary' }}>{title}</Typography>
          <Button size="small" variant="text" startIcon={<Search size={14} />} sx={{ fontWeight: 700 }}>ADVANCED FILTER</Button>
        </Box>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'rgba(0,0,0,0.01)' }}>
                <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase' }}>Security Details</TableCell>
                <TableCell align="right" sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase' }}>Depository Qty</TableCell>
                <TableCell align="right" sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase' }}>Market Qty</TableCell>
                <TableCell align="right" sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase' }}>Variance</TableCell>
                <TableCell sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase' }}>Status</TableCell>
                <TableCell align="right" sx={{ py: 2, fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase' }}>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.map((row) => (
                <TableRow key={row.id} hover>
                  <TableCell sx={{ py: 2 }}>
                    <Typography variant="body2" sx={{ fontWeight: 800 }}>{row.instrument}</Typography>
                    <Typography variant="caption" sx={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'text.secondary' }}>{row.isin}</Typography>
                  </TableCell>
                  <TableCell align="right" sx={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{row.cscsQty.toLocaleString()}</TableCell>
                  <TableCell align="right" sx={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{row.ngxQty.toLocaleString()}</TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" sx={{ fontWeight: 800, fontFamily: 'var(--font-mono)', color: row.type === 'break' ? '#d32f2f' : '#2e7d32' }}>
                      {row.varianceQty > 0 ? `+${row.varianceQty.toLocaleString()}` : row.varianceQty.toLocaleString()}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={row.type.toUpperCase()}
                      size="small"
                      sx={{ height: 18, fontSize: '0.6rem', fontWeight: 900, bgcolor: row.type === 'break' ? 'rgba(211, 47, 47, 0.1)' : 'rgba(46, 125, 50, 0.1)', color: row.type === 'break' ? '#d32f2f' : '#2e7d32' }}
                    />
                  </TableCell>
                  <TableCell align="right">
                    {row.type === 'break' && row.status === 'open' && (
                      <IconButton size="small" onClick={() => onResolve(row.id)} sx={{ color: '#013399' }}><ChevronRight size={18} /></IconButton>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );
}

function BreaksCard({ breaks, onEscalate, active }) {
  const openBreaks = breaks.filter(b => b.status === 'open');
  return (
    <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3 }}>
      <CardContent sx={{ p: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="subtitle2" sx={{ fontWeight: 800, textTransform: 'uppercase', color: 'text.secondary' }}>Open Match Breaks</Typography>
          <Button size="small" variant="outlined" color="error" onClick={onEscalate} disabled={openBreaks.length === 0} sx={{ fontWeight: 800, borderRadius: 2 }}>ESCALATE</Button>
        </Box>
        <Stack spacing={2}>
          {openBreaks.length === 0 ? (
            <Alert severity="success" icon={<CheckCircle2 size={18} />} sx={{ borderRadius: 2, fontWeight: 600 }}>Zero discrepancies found.</Alert>
          ) : (
            openBreaks.map(bk => (
              <Box key={bk.id} sx={{ p: 2, borderRadius: 2, border: '1px solid rgba(211, 47, 47, 0.15)', bgcolor: 'rgba(211, 47, 47, 0.02)' }}>
                <Box display="flex" justifyContent="space-between" mb={0.5}>
                  <Typography variant="body2" sx={{ fontWeight: 800 }}>{bk.clientName}</Typography>
                  <Typography variant="caption" sx={{ fontWeight: 800, color: '#d32f2f', textTransform: 'uppercase' }}>{bk.severity}</Typography>
                </Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500, display: 'block', mb: 1 }}>{bk.instrument} • {bk.varianceQty.toLocaleString()} Shares • {bk.ageHours}h Unresolved</Typography>
                <Divider sx={{ mb: 1.5, opacity: 0.1 }} />
                <Typography variant="caption" sx={{ fontWeight: 800, color: '#d32f2f' }}>EXPECTED IMPACT: ₦{Number(Math.abs(bk.varianceValue)).toLocaleString(undefined, { maximumFractionDigits: 0 })}</Typography>
              </Box>
            ))
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}

function ExceptionsCard({ exceptions }) {
  return (
    <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3 }}>
      <CardContent sx={{ p: 3 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 3, textTransform: 'uppercase', color: 'text.secondary' }}>Exception Workflow</Typography>
        <Stack spacing={2}>
          {exceptions.length === 0 ? (
            <Box sx={{ p: 4, textAlign: 'center', opacity: 0.3 }}>
              <Info size={32} style={{ marginBottom: 8 }} />
              <Typography variant="caption" sx={{ display: 'block', fontWeight: 700 }}>QUEUE CLEAR</Typography>
            </Box>
          ) : (
            exceptions.map(exc => (
              <Box key={exc.id} sx={{ p: 2, borderRadius: 2, border: '1px solid rgba(0,0,0,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 800 }}>{exc.id}</Typography>
                  <Typography variant="caption" sx={{ fontWeight: 500, color: 'text.secondary' }}>{exc.instrument} • {exc.clientName}</Typography>
                </Box>
                <Chip label={exc.status.toUpperCase()} size="small" sx={{ height: 18, fontSize: '0.6rem', fontWeight: 900, bgcolor: exc.status === 'resolved' ? 'rgba(46, 125, 50, 0.1)' : 'rgba(249, 178, 51, 0.1)', color: exc.status === 'resolved' ? '#2e7d32' : '#F9B233' }} />
              </Box>
            ))
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}

function generatePositionFile(source) {
  return INSTRUMENTS.map((symbol, idx) => {
    const baseQty = 500000 + idx * 30000;
    const noise = Math.floor(Math.random() * 8000) * (Math.random() > 0.5 ? 1 : -1);
    const quantity = source === 'CSCS' ? baseQty : baseQty + noise;
    return { id: `${source}-${symbol}`, clientName: CLIENTS[idx % CLIENTS.length], instrument: symbol, isin: `NG${(100000 + idx * 137).toString().padStart(6, '0')}`, quantity, value: quantity * (20 + idx * 3), fileSource: source };
  });
}

function generateCashFile() {
  return CLIENTS.slice(0, 3).map((client, idx) => {
    const ledger = 150000000 + idx * 20000000 + Math.random() * 5000000;
    const expected = ledger - (Math.random() * 2000000 - 1000000);
    return { account: `${client.split(' ')[0]}-CASH-20${idx}`, ledger, expected, variance: ledger - expected };
  });
}

function reconcilePositions(cscs, ngx) {
  const matchedPositions = [];
  const breaks = [];
  cscs.forEach((record) => {
    const peer = ngx.find((item) => item.isin === record.isin);
    const varianceQty = peer ? peer.quantity - record.quantity : -record.quantity;
    const isBreak = Math.abs(varianceQty) > record.quantity * 0.01;
    if (isBreak) {
      breaks.push({ id: randomId('BRK'), type: 'break', clientName: record.clientName, instrument: record.instrument, isin: record.isin, cscsQty: record.quantity, ngxQty: peer?.quantity || 0, varianceQty, varianceValue: varianceQty * 25, severity: Math.abs(varianceQty) > record.quantity * 0.05 ? 'high' : 'medium', status: 'open', ageHours: Math.floor(Math.random() * 8) + 1 });
    } else {
      matchedPositions.push({ id: randomId('MAT'), type: 'match', clientName: record.clientName, instrument: record.instrument, isin: record.isin, cscsQty: record.quantity, ngxQty: peer?.quantity || record.quantity, varianceQty, status: 'closed' });
    }
  });
  return { matchedPositions, breaks };
}

function randomId(prefix) { return `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`; }
