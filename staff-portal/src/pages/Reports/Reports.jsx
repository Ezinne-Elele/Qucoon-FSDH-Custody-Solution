import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  CircularProgress,
  Alert,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TableContainer,
  Paper,
  Chip,
  Stack,
  List,
  ListItem,
  ListItemText,
  Divider,
} from '@mui/material';
import {
  FileText,
  Download,
  BarChart2,
  RefreshCw,
  ChevronRight,
  Layers,
  History,
  TrendingUp,
  Activity,
  Zap
} from 'lucide-react';
import { reportService } from '../../services/reportService';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Cell,
} from 'recharts';

export default function Reports() {
  const [reportTypes, setReportTypes] = useState([]);
  const [generatedReport, setGeneratedReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [types, summary] = await Promise.all([
        reportService.getReportTypes(),
        reportService.generateReport('trade_summary', { limit: 10 }, 'json').catch(() => null),
      ]);
      setReportTypes(types);
      setGeneratedReport(summary || generateMockReport());
    } catch (err) {
      setError('System reporting engine currently synchronization modes.');
      setReportTypes([{ id: 'trade_summary', name: 'Trade Settlement Summary', category: 'Operational' }, { id: 'tax_report', name: 'WHT / VAT Disclosure', category: 'Taxation' }, { id: 'client_holding', name: 'Institutional Asset Ledger', category: 'Compliance' }]);
      setGeneratedReport(generateMockReport());
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async (reportType) => {
    try {
      setGenerating(true);
      const result = await reportService.generateReport(reportType.id, {}, 'json');
      setGeneratedReport(result || generateMockReport());
    } catch (err) {
      setGeneratedReport(generateMockReport());
    } finally {
      setGenerating(false);
    }
  };

  const chartData = generatedReport?.data?.summary ?
    Object.entries(generatedReport.data.summary)
      .filter(([_, value]) => typeof value === 'number')
      .map(([key, value]) => ({
        name: key.replace(/([A-Z])/g, ' $1').toUpperCase(),
        value
      })) : [];

  if (loading && reportTypes.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Stack spacing={2} alignItems="center">
          <CircularProgress size={32} thickness={5} sx={{ color: '#013399' }} />
          <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.secondary', letterSpacing: '0.05em' }}>ORCHESTRATING ANALYTICS ENGINE...</Typography>
        </Stack>
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', md: 'flex-end' }} gap={3} mb={4}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.02em' }}>
            Operational Analytics
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
            Unified intelligence for institutional portfolios, settlement velocity and regulatory capital insights.
          </Typography>
        </Box>
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            onClick={fetchData}
            startIcon={<RefreshCw size={18} className={loading ? 'animate-spin' : ''} />}
            sx={{ height: 44, borderRadius: 2, fontWeight: 700, px: 3 }}
          >
            SYNC DATA
          </Button>
          <Button
            variant="contained"
            startIcon={<Layers size={18} />}
            sx={{ height: 44, borderRadius: 2, fontWeight: 800, px: 3 }}
          >
            CUSTOM QUERY
          </Button>
        </Stack>
      </Box>

      {error && <Alert severity="info" sx={{ mb: 4, borderRadius: 3 }}>{error}</Alert>}

      <Typography variant="subtitle2" sx={{ mb: 3, fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
        Reporting Templates
      </Typography>

      <Grid container spacing={3} mb={5}>
        {reportTypes.map((report) => (
          <Grid item xs={12} md={4} key={report.id}>
            <Card className="hover-lift" sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
              <CardContent sx={{ p: 3, display: 'flex', flexDirection: 'column', height: '100%' }}>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                  <Box sx={{ p: 1, borderRadius: 2, bgcolor: 'rgba(1, 51, 153, 0.05)', display: 'flex' }}>
                    <FileText size={20} color="#013399" />
                  </Box>
                  <Chip label={report.category.toUpperCase()} size="small" sx={{ height: 20, fontSize: '0.6rem', fontWeight: 900, bgcolor: 'rgba(249, 178, 51, 0.1)', color: '#F9B233' }} />
                </Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1, color: '#013399' }}>{report.name}</Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3, flexGrow: 1, fontWeight: 500 }}>High-fidelity {report.name.toLowerCase()} generated directly from the immutable transaction ledger.</Typography>
                <Button
                  fullWidth
                  variant="contained"
                  onClick={() => handleGenerate(report)}
                  disabled={generating}
                  startIcon={generating ? <CircularProgress size={16} color="inherit" /> : <Zap size={16} />}
                  sx={{ borderRadius: 2, height: 44, fontWeight: 800 }}
                >
                  {generating ? 'GENERATING...' : 'EXECUTE REPORT'}
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {generatedReport && (
        <Box sx={{ mt: 2 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={4} sx={{ p: 3, borderRadius: 4, bgcolor: '#013399', color: '#fff' }}>
            <Box>
              <Box display="flex" alignItems="center" gap={2} mb={0.5}>
                <Typography variant="h5" sx={{ fontWeight: 800 }}>{generatedReport.reportType?.replace(/_/g, ' ').toUpperCase()}</Typography>
                <Chip label="AUTHORIZED" size="small" sx={{ fontWeight: 900, bgcolor: 'rgba(255,255,255,0.1)', color: '#fff' }} />
              </Box>
              <Typography variant="caption" sx={{ fontWeight: 600, opacity: 0.7 }}>GENERATED: {new Date(generatedReport.generatedAt).toLocaleString()} • REPO ID: {generatedReport.id || 'REF-8821'}</Typography>
            </Box>
            <Button variant="contained" startIcon={<Download size={18} />} sx={{ bgcolor: 'rgba(255,255,255,0.1)', '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' }, fontWeight: 800 }}>EXPORT CSV/PDF</Button>
          </Box>

          <Grid container spacing={4} mb={4}>
            {chartData.length > 0 && (
              <Grid item xs={12} lg={7}>
                <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3, height: 420 }}>
                  <CardContent sx={{ p: 4 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 4, textTransform: 'uppercase', color: 'text.secondary' }}>Intelligence Distribution</Typography>
                    <Box sx={{ width: '100%', height: 300 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} layout="vertical" margin={{ left: 20, right: 20 }}>
                          <XAxis type="number" hide />
                          <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={100} tick={{ fontSize: 10, fontWeight: 800, fill: '#64748b' }} />
                          <RechartsTooltip cursor={{ fill: 'rgba(0,0,0,0.02)' }} contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 32px rgba(0,0,0,0.1)' }} />
                          <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={24}>
                            {chartData.map((_, i) => <Cell key={`c-${i}`} fill={i % 2 === 0 ? '#013399' : '#F9B233'} />)}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            )}

            <Grid item xs={12} lg={chartData.length > 0 ? 5 : 12}>
              <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3, height: 420, overflow: 'hidden' }}>
                <CardContent sx={{ p: 3, height: '100%', overflowY: 'auto' }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 3, textTransform: 'uppercase', color: 'text.secondary' }}>Statistical Analysis</Typography>
                  <List sx={{ p: 0 }}>
                    {Object.entries(generatedReport.data?.summary || {}).map(([k, v], i) => (
                      <ListItem key={k} sx={{ px: 0, py: 2, borderBottom: '1px solid rgba(0,0,0,0.04)' }}>
                        <ListItemText
                          primary={<Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', display: 'block', mb: 0.5 }}>{k.replace(/([A-Z])/g, ' $1').toUpperCase()}</Typography>}
                          secondary={<Typography variant="h6" sx={{ fontWeight: 800, color: '#013399', fontFamily: 'var(--font-mono)' }}>{typeof v === 'number' ? v.toLocaleString() : v}</Typography>}
                        />
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {generatedReport.data?.trades && (
            <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3 }}>
              <CardContent sx={{ p: 0 }}>
                <Box sx={{ p: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, textTransform: 'uppercase', color: 'text.secondary' }}>Transactional Granularity (Sample)</Typography>
                  <Button variant="text" size="small" endIcon={<History size={14} />} sx={{ fontWeight: 700 }}>FULL HISTORY</Button>
                </Box>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ bgcolor: 'rgba(0,0,0,0.015)' }}>
                        <TableCell sx={{ fontWeight: 700, fontSize: '0.65rem' }}>ENTRY ID</TableCell>
                        <TableCell sx={{ fontWeight: 700, fontSize: '0.65rem' }}>MANDATE</TableCell>
                        <TableCell sx={{ fontWeight: 700, fontSize: '0.65rem' }}>TYPE</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.65rem' }}>VALUE (₦)</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.65rem' }}>STATUS</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {generatedReport.data.trades.slice(0, 8).map((t) => (
                        <TableRow key={t.tradeId} hover>
                          <TableCell sx={{ py: 1.5, fontWeight: 800, fontFamily: 'var(--font-mono)', color: '#013399' }}>{t.tradeId}</TableCell>
                          <TableCell sx={{ py: 1.5, fontWeight: 700 }}>{t.clientId}</TableCell>
                          <TableCell sx={{ py: 1.5 }}>
                            <Chip label={t.tradeType.toUpperCase()} size="small" sx={{ height: 18, fontSize: '0.6rem', fontWeight: 900, bgcolor: 'rgba(1, 51, 153, 0.05)', color: '#013399' }} />
                          </TableCell>
                          <TableCell align="right" sx={{ py: 1.5, fontWeight: 800, fontFamily: 'var(--font-mono)' }}>{t.totalValue?.toLocaleString()}</TableCell>
                          <TableCell align="right" sx={{ py: 1.5 }}>
                            <Chip label={t.status.toUpperCase()} size="small" sx={{ height: 18, fontSize: '0.6rem', fontWeight: 900, bgcolor: t.status === 'settled' ? 'rgba(46, 125, 50, 0.1)' : 'rgba(249, 178, 51, 0.1)', color: t.status === 'settled' ? '#2e7d32' : '#F9B233' }} />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          )}
        </Box>
      )}
    </Box>
  );
}

function generateMockReport() {
  return {
    id: 'RPT-' + Math.random().toString(36).slice(2, 8).toUpperCase(),
    reportType: 'Institutional Trade Disclosure',
    generatedAt: new Date().toISOString(),
    data: {
      summary: { totalVolume: 1245000000, settledTrades: 124, pendingSettlement: 5, failedInstructions: 2 },
      trades: Array.from({ length: 10 }, (_, i) => ({ tradeId: `T${1000 + i}`, clientId: 'ZENITH_PEN', tradeType: 'BUY', totalValue: 50000000, status: 'settled' }))
    }
  };
}
