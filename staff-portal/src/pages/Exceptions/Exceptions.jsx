import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Chip,
  CircularProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  InputAdornment,
} from '@mui/material';
import { Search } from 'lucide-react';
import { exceptionService } from '../../services/exceptionService';

const severityColors = {
  critical: { bg: 'hsla(0, 65%, 55%, 0.15)', color: 'hsl(0, 65%, 40%)' },
  high: { bg: 'hsla(0, 65%, 55%, 0.1)', color: 'hsl(0, 65%, 45%)' },
  medium: { bg: 'hsla(38, 92%, 50%, 0.1)', color: 'hsl(38, 92%, 45%)' },
  low: { bg: 'hsla(142, 52%, 45%, 0.1)', color: 'hsl(142, 52%, 35%)' },
};

export default function Exceptions() {
  const [exceptions, setExceptions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState('all');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [summaryData, exceptionsData] = await Promise.all([
          exceptionService.getDashboardSummary(),
          exceptionService.getExceptions({ limit: 100 }),
        ]);
        setSummary(summaryData);
        setExceptions(exceptionsData.exceptions || exceptionsData.data || []);
      } catch (err) {
        setError('Failed to load exceptions');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredExceptions = useMemo(() => {
    return exceptions.filter((exc) => {
      const matchesSearch =
        exc.exceptionId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        exc.category?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesSeverity =
        severityFilter === 'all' ? true : exc.severity === severityFilter;
      return matchesSearch && matchesSeverity;
    });
  }, [exceptions, searchTerm, severityFilter]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', md: 'center' }} gap={2} mb={3}>
        <Box>
          <Typography variant="h4" sx={{ fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700, color: 'hsl(222, 47%, 11%)' }}>
            Exceptions & Breaks
          </Typography>
          <Typography variant="body2" sx={{ color: 'hsl(222, 20%, 40%)' }}>
            Monitor reconciliation breaks and settlement exceptions.
          </Typography>
        </Box>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {summary &&
        (() => {
          const metrics = summary.summary || {};
          return (
            <Grid container spacing={2} mb={3}>
              {[
                { label: 'Open', value: metrics.open },
                { label: 'Assigned', value: metrics.assigned },
                { label: 'In Progress', value: metrics.inProgress },
                { label: 'Resolved (Awaiting Closure)', value: metrics.resolved },
              ].map((item) => (
                <Grid item xs={12} md={3} key={item.label}>
                  <Card>
                    <CardContent>
                      <Typography variant="body2" color="text.secondary">
                        {item.label}
                      </Typography>
                      <Typography variant="h4" sx={{ fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700 }}>
                        {item.value?.toLocaleString() || 0}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          );
        })()}

      <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} gap={2} mb={3}>
        <TextField
          placeholder="Search by exception ID or category..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          size="small"
          fullWidth
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search size={16} />
              </InputAdornment>
            ),
          }}
        />
        <TextField
          select
          SelectProps={{ native: true }}
          label="Severity"
          size="small"
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value)}
          sx={{ width: 200 }}
        >
          <option value="all">All severities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </TextField>
      </Box>

      <Card sx={{ border: '1px solid hsl(214, 32%, 91%)' }}>
        <CardContent>
          <TableContainer component={Paper} sx={{ border: '1px solid hsl(214, 32%, 91%)' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Exception ID</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Severity</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Assigned To</TableCell>
                  <TableCell>Created</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredExceptions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
                      No exceptions match the current filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredExceptions.map((exc) => {
                    const severityStyle = severityColors[exc.severity] || severityColors.medium;
                    return (
                      <TableRow key={exc.exceptionId || exc.id}>
                        <TableCell sx={{ fontFamily: '"Space Grotesk", sans-serif' }}>
                          {exc.exceptionId || exc.id}
                        </TableCell>
                        <TableCell>{exc.category}</TableCell>
                        <TableCell>
                          <Chip
                            label={exc.severity}
                            size="small"
                            sx={{ background: severityStyle.bg, color: severityStyle.color, textTransform: 'capitalize' }}
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={exc.status}
                            size="small"
                            sx={{ textTransform: 'capitalize' }}
                          />
                        </TableCell>
                        <TableCell>{exc.assignedTo || 'Unassigned'}</TableCell>
                        <TableCell>
                          {exc.createdAt ? new Date(exc.createdAt).toLocaleDateString() : '-'}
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

