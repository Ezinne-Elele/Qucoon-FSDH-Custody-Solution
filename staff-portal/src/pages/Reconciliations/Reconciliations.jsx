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
  Chip,
  CircularProgress,
  Alert,
} from '@mui/material';
import { reconciliationService } from '../../services/reconciliationService';

export default function Reconciliations() {
  const [reconciliations, setReconciliations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchReconciliations();
  }, []);

  const fetchReconciliations = async () => {
    try {
      const response = await reconciliationService.getReconciliations();
      setReconciliations(response.reconciliations || response.data || []);
    } catch (err) {
      setError('Failed to load reconciliations');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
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
        Reconciliations
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      <Card sx={{ background: '#ffffff', border: '1px solid hsl(214, 32%, 91%)' }}>
        <CardContent>
          <TableContainer component={Paper} sx={{ background: '#ffffff', border: '1px solid hsl(214, 32%, 91%)' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.75rem' }}>Reconciliation ID</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.75rem' }}>Type</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.75rem' }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.75rem' }}>Date</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {reconciliations.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center" sx={{ color: 'hsl(222, 20%, 40%)', py: 3 }}>
                      No reconciliations found
                    </TableCell>
                  </TableRow>
                ) : (
                  reconciliations.map((rec) => (
                    <TableRow key={rec.reconciliationId || rec.id}>
                      <TableCell sx={{ fontFamily: '"Space Grotesk", sans-serif' }}>
                        {rec.reconciliationId || rec.id}
                      </TableCell>
                      <TableCell>{rec.type || '-'}</TableCell>
                      <TableCell>
                        <Chip
                          label={rec.status || 'pending'}
                          size="small"
                          sx={{
                            background: rec.status === 'resolved' 
                              ? 'hsla(142, 52%, 45%, 0.1)'
                              : 'hsla(38, 92%, 50%, 0.1)',
                            color: rec.status === 'resolved' 
                              ? 'hsl(142, 52%, 45%)'
                              : 'hsl(38, 92%, 50%)',
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        {rec.date ? new Date(rec.date).toLocaleDateString() : '-'}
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

