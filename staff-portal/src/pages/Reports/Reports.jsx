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
  Stack,
  IconButton,
} from '@mui/material';
import {
  FileText,
  Download,
  BarChart3,
  PieChart,
  Calendar,
  Layers,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import { reportService } from '../../services/reportService';

const ReportTypeCard = ({ report, onGenerate, generating }) => (
  <Card sx={{ height: '100%', position: 'relative', overflow: 'hidden' }}>
    <CardContent sx={{ p: 3 }}>
      <Box display="flex" alignItems="flex-start" justifyContent="space-between" mb={3}>
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: 3,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: 'primary.light',
            color: 'primary.main',
          }}
        >
          <FileText size={24} />
        </Box>
        <Typography variant="caption" sx={{ bgcolor: 'secondary.light', color: 'secondary.main', px: 1, py: 0.5, borderRadius: 1, fontWeight: 800, textTransform: 'uppercase' }}>
          {report.category}
        </Typography>
      </Box>
      <Typography variant="h5" sx={{ mb: 1, fontWeight: 800 }}>{report.name}</Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3, minHeight: 40 }}>
        Generate detailed data extracts for {report.name.toLowerCase()} analysis and compliance.
      </Typography>
      <Button
        fullWidth
        variant="contained"
        endIcon={<ArrowRight size={18} />}
        onClick={() => onGenerate(report)}
        disabled={generating}
        sx={{ borderRadius: 2.5 }}
      >
        Configure Report
      </Button>
    </CardContent>
    <Box sx={{ position: 'absolute', bottom: -10, right: -10, opacity: 0.05 }}>
      <Layers size={80} />
    </Box>
  </Card>
);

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
      setGeneratedReport(summary);
    } catch (err) {
      setError('Failed to load report definitions');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async (reportType) => {
    try {
      setGenerating(true);
      const result = await reportService.generateReport(reportType.id, {}, 'json');
      setGeneratedReport(result);
    } catch (err) {
      setError('Failed to process report request');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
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
          <Typography variant="h2" sx={{ mb: 1 }}>Intelligence & Reporting</Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 500 }}>
            Institutional-grade data extraction and activity visualization.
          </Typography>
        </Box>
        <Button variant="outlined" startIcon={<Download size={16} />}> Export Archive </Button>
      </Box>

      {error && <Alert severity="error" icon={<ShieldAlert size={20} />} sx={{ mb: 4, borderRadius: 3 }}>{error}</Alert>}

      <Typography variant="h4" sx={{ mb: 3, fontWeight: 800 }}>Standard Definitions</Typography>
      <Grid container spacing={3} mb={6}>
        {reportTypes.map((report) => (
          <Grid item xs={12} md={4} key={report.id}>
            <ReportTypeCard report={report} onGenerate={handleGenerate} generating={generating} />
          </Grid>
        ))}
      </Grid>

      {generatedReport && (
        <Box sx={{ animation: 'fadeIn 0.5s ease-out' }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h4" sx={{ fontWeight: 800 }}>Recent Preview</Typography>
            <Stack direction="row" spacing={1}>
              <Chip label="PDF" size="small" sx={{ fontWeight: 800 }} onClick={() => { }} />
              <Chip label="EXCEL" size="small" sx={{ fontWeight: 800 }} onClick={() => { }} />
            </Stack>
          </Box>
          <Card>
            <CardContent sx={{ p: 4 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 800, textTransform: 'uppercase', color: 'primary.main' }}>
                    {generatedReport.reportType.replace('_', ' ')}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Calendar size={14} /> Data Valid Until: {new Date().toLocaleDateString()}
                  </Typography>
                </Box>
              </Box>

              {generatedReport.data?.summary && (
                <Grid container spacing={3} mb={4}>
                  {Object.entries(generatedReport.data.summary).map(([key, value]) => (
                    <Grid item xs={12} sm={3} key={key}>
                      <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 3 }}>
                        <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 800, textTransform: 'uppercase', display: 'block', mb: 0.5 }}>
                          {key.replace(/([A-Z])/g, ' $1')}
                        </Typography>
                        <Typography variant="h5" sx={{ fontWeight: 800 }}>
                          {typeof value === 'number' ? value.toLocaleString() : String(value)}
                        </Typography>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              )}

              {generatedReport.data?.trades && (
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Identifier</TableCell>
                        <TableCell>Entity</TableCell>
                        <TableCell>Transaction</TableCell>
                        <TableCell align="right">Value (NGN)</TableCell>
                        <TableCell>Status State</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {generatedReport.data.trades.slice(0, 5).map((trade) => (
                        <TableRow key={trade.tradeId} hover>
                          <TableCell sx={{ fontWeight: 800 }}>{trade.tradeId}</TableCell>
                          <TableCell sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>{trade.clientId}</TableCell>
                          <TableCell sx={{ textTransform: 'capitalize' }}>{trade.tradeType}</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 800 }}>{trade.totalValue?.toLocaleString()}</TableCell>
                          <TableCell>
                            <Chip
                              label={trade.status}
                              size="small"
                              variant="outlined"
                              sx={{ fontWeight: 800, fontSize: '0.6rem' }}
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </Box>
      )}
    </Box>
  );
}
