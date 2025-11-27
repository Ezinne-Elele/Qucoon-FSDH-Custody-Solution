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
import { Plus as AddIcon, Eye as ViewIcon } from 'lucide-react';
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
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Typography 
          variant="h4"
          sx={{
            fontFamily: '"Space Grotesk", sans-serif',
            color: 'hsl(222, 47%, 11%)',
            fontWeight: 700,
          }}
        >
          Instructions
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon size={18} />}
          onClick={() => navigate('/instructions/new')}
          sx={{
            background: 'hsl(221, 83%, 53%)',
            boxShadow: 'none',
            '&:hover': {
              background: 'hsl(221, 83%, 48%)',
            },
          }}
        >
          New Instruction
        </Button>
      </Box>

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
                    Instruction ID
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.75rem' }}>
                    Type
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.75rem' }}>
                    ISIN
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.75rem' }}>
                    Quantity
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.75rem' }}>
                    Status
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.75rem' }}>
                    Created
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.75rem' }}>
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {instructions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ color: 'hsl(222, 20%, 40%)', py: 3 }}>
                      No instructions found
                    </TableCell>
                  </TableRow>
                ) : (
                  instructions.map((instruction) => (
                    <TableRow 
                      key={instruction.instructionId || instruction.id}
                      sx={{
                        '&:hover': {
                          background: 'hsl(210, 40%, 98%)',
                        },
                      }}
                    >
                      <TableCell sx={{ color: 'hsl(222, 47%, 11%)', fontFamily: '"Space Grotesk", sans-serif' }}>
                        {instruction.instructionId || instruction.id}
                      </TableCell>
                      <TableCell sx={{ color: 'hsl(222, 47%, 11%)' }}>
                        {instruction.type || 'Trade'}
                      </TableCell>
                      <TableCell sx={{ color: 'hsl(222, 47%, 11%)', fontFamily: '"Space Grotesk", sans-serif' }}>
                        {instruction.isin || '-'}
                      </TableCell>
                      <TableCell sx={{ color: 'hsl(222, 47%, 11%)', fontFamily: '"Space Grotesk", sans-serif' }}>
                        {instruction.quantity || '-'}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={instruction.status || 'draft'}
                          color={statusColors[instruction.status] || 'default'}
                          size="small"
                          sx={{
                            background: statusColors[instruction.status] === 'success' 
                              ? 'hsla(142, 52%, 45%, 0.1)'
                              : statusColors[instruction.status] === 'warning'
                              ? 'hsla(38, 92%, 50%, 0.1)'
                              : statusColors[instruction.status] === 'error'
                              ? 'hsla(0, 65%, 55%, 0.1)'
                              : 'hsla(221, 83%, 53%, 0.1)',
                            color: statusColors[instruction.status] === 'success' 
                              ? 'hsl(142, 52%, 45%)'
                              : statusColors[instruction.status] === 'warning'
                              ? 'hsl(38, 92%, 50%)'
                              : statusColors[instruction.status] === 'error'
                              ? 'hsl(0, 65%, 55%)'
                              : 'hsl(221, 83%, 53%)',
                            fontWeight: 500,
                            fontSize: '0.75rem',
                            height: 24,
                          }}
                        />
                      </TableCell>
                      <TableCell sx={{ color: 'hsl(222, 47%, 11%)', fontSize: '0.875rem' }}>
                        {instruction.createdAt
                          ? new Date(instruction.createdAt).toLocaleDateString()
                          : '-'}
                      </TableCell>
                      <TableCell>
                        <IconButton
                          size="small"
                          onClick={() => navigate(`/instructions/${instruction.instructionId || instruction.id}`)}
                          sx={{
                            color: 'hsl(221, 83%, 53%)',
                            '&:hover': {
                              background: 'hsla(221, 83%, 53%, 0.1)',
                            },
                          }}
                        >
                          <ViewIcon size={18} />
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

