import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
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
} from '@mui/material';
import { Add as AddIcon, Visibility as ViewIcon } from '@mui/icons-material';
import { tradeService } from '../../services/tradeService';
import { useAuth } from '../../contexts/AuthContext';

const statusColors = {
  draft: 'default',
  submitted: 'info',
  pending: 'warning',
  approved: 'success',
  rejected: 'error',
  completed: 'success',
};

export default function Instructions() {
  const [instructions, setInstructions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchInstructions();
    const interval = setInterval(fetchInstructions, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchInstructions = async () => {
    try {
      setLoading(true);
      const response = await tradeService.getInstructions({ clientId: user?.userId });
      setInstructions(response.instructions || response.data || []);
    } catch (err) {
      setError('Failed to load instructions');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading && instructions.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Instructions</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/instructions/new')}
        >
          New Instruction
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Card>
        <CardContent>
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Instruction ID</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>ISIN</TableCell>
                  <TableCell>Quantity</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Created</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {instructions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      No instructions found
                    </TableCell>
                  </TableRow>
                ) : (
                  instructions.map((instruction) => (
                    <TableRow key={instruction.instructionId || instruction.id}>
                      <TableCell>{instruction.instructionId || instruction.id}</TableCell>
                      <TableCell>{instruction.type || 'Trade'}</TableCell>
                      <TableCell>{instruction.isin || '-'}</TableCell>
                      <TableCell>{instruction.quantity || '-'}</TableCell>
                      <TableCell>
                        <Chip
                          label={instruction.status || 'draft'}
                          color={statusColors[instruction.status] || 'default'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {instruction.createdAt
                          ? new Date(instruction.createdAt).toLocaleDateString()
                          : '-'}
                      </TableCell>
                      <TableCell>
                        <IconButton
                          size="small"
                          onClick={() => navigate(`/instructions/${instruction.instructionId || instruction.id}`)}
                        >
                          <ViewIcon />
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

