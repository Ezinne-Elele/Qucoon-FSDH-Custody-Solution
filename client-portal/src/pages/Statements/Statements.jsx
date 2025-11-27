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
  Paper,
  TextField,
  Button,
  IconButton,
  CircularProgress,
  Alert,
  Chip,
  Grid,
} from '@mui/material';
import { Download as DownloadIcon } from 'lucide-react';
import { reportService } from '../../services/reportService';
import { useAuth } from '../../contexts/AuthContext';

export default function Statements() {
  const { user } = useAuth();
  const [statements, setStatements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    fetchStatements();
  }, [startDate, endDate]);

  const fetchStatements = async () => {
    try {
      setLoading(true);
      const clientId = user?.userId || 'CLIENT-001';
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      
      const response = await reportService.getStatements(clientId, params);
      setStatements(response.statements || response.data || []);
    } catch (err) {
      setError('Failed to load statements');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (statementId, format = 'pdf') => {
    try {
      const blob = await reportService.downloadStatement(statementId, format);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `statement-${statementId}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      alert('Failed to download statement');
      console.error(err);
    }
  };

  if (loading && statements.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography 
        variant="h4"
        sx={{
          fontFamily: '"Space Grotesk", sans-serif',
          color: 'hsl(222, 47%, 11%)',
          fontWeight: 700,
          mb: 3,
        }}
      >
        Statements & Reports
      </Typography>

      <Card 
        sx={{ 
          mb: 3,
          background: '#ffffff',
          border: '1px solid hsl(214, 32%, 91%)',
        }}
      >
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={4}>
              <TextField
                type="date"
                label="Start Date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                type="date"
                label="End Date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <Button 
                variant="contained" 
                onClick={fetchStatements} 
                fullWidth
                sx={{
                  background: 'hsl(221, 83%, 53%)',
                  boxShadow: 'none',
                  '&:hover': {
                    background: 'hsl(221, 83%, 48%)',
                  },
                }}
              >
                Filter
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {error && (
        <Alert 
          severity="error" 
          sx={{ 
            mb: 3,
            background: 'rgba(239, 68, 68, 0.1)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
          }}
        >
          {error}
        </Alert>
      )}

      <Card
        sx={{
          background: '#ffffff',
          border: '1px solid hsl(214, 32%, 91%)',
        }}
      >
        <CardContent>
          <Typography 
            variant="h6" 
            gutterBottom
            sx={{
              fontFamily: '"Space Grotesk", sans-serif',
              color: 'hsl(222, 47%, 11%)',
              fontWeight: 600,
              mb: 2,
              fontSize: '1rem',
            }}
          >
            Statements
          </Typography>
          <TableContainer 
            component={Paper} 
            sx={{
              background: '#ffffff',
              border: '1px solid hsl(214, 32%, 91%)',
            }}
          >
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.75rem' }}>
                    Statement ID
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.75rem' }}>
                    Type
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.75rem' }}>
                    Period
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.75rem' }}>
                    Date
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.75rem' }}>
                    Status
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.75rem' }}>
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {statements.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ color: 'hsl(222, 20%, 40%)', py: 3 }}>
                      No statements found
                    </TableCell>
                  </TableRow>
                ) : (
                  statements.map((statement) => (
                    <TableRow 
                      key={statement.statementId || statement.id}
                      sx={{
                        '&:hover': {
                          background: 'hsl(210, 40%, 98%)',
                        },
                      }}
                    >
                      <TableCell sx={{ color: 'hsl(222, 47%, 11%)', fontFamily: '"Space Grotesk", sans-serif' }}>
                        {statement.statementId || statement.id}
                      </TableCell>
                      <TableCell sx={{ color: 'hsl(222, 47%, 11%)' }}>
                        {statement.type || 'Monthly'}
                      </TableCell>
                      <TableCell sx={{ color: 'hsl(222, 47%, 11%)', fontSize: '0.875rem' }}>
                        {statement.period
                          ? `${new Date(statement.period.startDate).toLocaleDateString()} - ${new Date(statement.period.endDate).toLocaleDateString()}`
                          : '-'}
                      </TableCell>
                      <TableCell sx={{ color: 'hsl(222, 47%, 11%)', fontSize: '0.875rem' }}>
                        {statement.date
                          ? new Date(statement.date).toLocaleDateString()
                          : '-'}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={statement.status || 'available'}
                          color={statement.status === 'available' ? 'success' : 'default'}
                          size="small"
                          sx={{
                            background: statement.status === 'available' 
                              ? 'hsla(142, 52%, 45%, 0.1)'
                              : 'hsla(221, 83%, 53%, 0.1)',
                            color: statement.status === 'available' 
                              ? 'hsl(142, 52%, 45%)'
                              : 'hsl(221, 83%, 53%)',
                            fontWeight: 500,
                            fontSize: '0.75rem',
                            height: 24,
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton
                          size="small"
                          onClick={() => handleDownload(statement.statementId || statement.id, 'pdf')}
                          sx={{
                            color: 'hsl(221, 83%, 53%)',
                            '&:hover': {
                              background: 'hsla(221, 83%, 53%, 0.1)',
                            },
                          }}
                        >
                          <DownloadIcon size={18} />
                        </IconButton>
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
