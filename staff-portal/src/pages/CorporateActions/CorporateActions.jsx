import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Chip,
  Grid,
  Button,
  CircularProgress,
  Alert,
} from '@mui/material';
import { Calendar, Download } from 'lucide-react';
import { corporateActionService } from '../../services/corporateActionService';

const statusColors = {
  pending: 'hsla(38, 92%, 50%, 0.15)',
  active: 'hsla(221, 83%, 53%, 0.15)',
  closed: 'hsla(142, 52%, 45%, 0.15)',
  cancelled: 'hsla(0, 65%, 55%, 0.15)',
};

export default function CorporateActionsPage() {
  const [actions, setActions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchActions = async () => {
      try {
        setLoading(true);
        const response = await corporateActionService.getCorporateActions({ limit: 30 });
        setActions(response.actions || response || []);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load corporate actions');
      } finally {
        setLoading(false);
      }
    };

    fetchActions();
  }, []);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Box>
      <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', md: 'center' }} gap={2} mb={3}>
        <Box>
          <Typography variant="h4" sx={{ fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700, color: 'hsl(222, 47%, 11%)' }}>
            Corporate Actions
          </Typography>
          <Typography variant="body2" sx={{ color: 'hsl(222, 20%, 40%)' }}>
            Track upcoming dividends, bonuses, splits, and entitlement events.
          </Typography>
        </Box>
        <Button variant="outlined" startIcon={<Download size={16} />}>
          Export Schedule
        </Button>
      </Box>

      <Grid container spacing={2}>
        {actions.length === 0 ? (
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography color="text.secondary">No corporate actions available.</Typography>
              </CardContent>
            </Card>
          </Grid>
        ) : (
          actions.map((action) => {
            const statusColor = statusColors[action.status] || 'hsl(210, 40%, 98%)';
            return (
              <Grid item xs={12} md={4} key={action.actionId}>
                <Card
                  sx={{
                    border: '1px solid hsl(214, 32%, 91%)',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                      <Chip
                        label={action.actionType?.toUpperCase()}
                        size="small"
                        sx={{ background: 'hsla(221, 83%, 53%, 0.1)', color: 'hsl(221, 83%, 53%)', fontWeight: 600 }}
                      />
                      <Chip
                        label={action.status}
                        size="small"
                        sx={{
                          background: statusColor,
                          textTransform: 'capitalize',
                        }}
                      />
                    </Box>
                    <Typography variant="h6" sx={{ fontFamily: '"Space Grotesk", sans-serif', fontWeight: 600 }}>
                      {action.details?.description || `${action.actionType?.toUpperCase()} - ${action.isin}`}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      ISIN: {action.isin}
                    </Typography>
                    <Box display="flex" justifyContent="space-between" mb={1}>
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          Ex-Date
                        </Typography>
                        <Box display="flex" alignItems="center" gap={1}>
                          <Calendar size={14} />
                          <Typography variant="body2">
                            {action.exDate ? new Date(action.exDate).toLocaleDateString() : 'TBC'}
                          </Typography>
                        </Box>
                      </Box>
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          Payment Date
                        </Typography>
                        <Box display="flex" alignItems="center" gap={1}>
                          <Calendar size={14} />
                          <Typography variant="body2">
                            {action.paymentDate ? new Date(action.paymentDate).toLocaleDateString() : 'TBC'}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                    <Box display="flex" justifyContent="space-between" mt={2}>
                      <Typography variant="body2" color="text.secondary">
                        Entitlement Rate
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {action.details?.rate
                          ? `${action.details.rate}${action.details.currency || 'NGN'}`
                          : action.details?.ratio || 'N/A'}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            );
          })
        )}
      </Grid>
    </Box>
  );
}


