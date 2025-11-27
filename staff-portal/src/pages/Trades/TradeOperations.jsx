import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  InputAdornment,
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
import { Search, Filter, RefreshCw, Plus } from 'lucide-react';
import { tradeService } from '../../services/tradeService';

const statusColors = {
  draft: { bg: 'hsl(210, 40%, 98%)', color: 'hsl(222, 20%, 40%)' },
  validated: { bg: 'hsla(221, 83%, 53%, 0.1)', color: 'hsl(221, 83%, 53%)' },
  matched: { bg: 'hsla(38, 92%, 50%, 0.15)', color: 'hsl(38, 92%, 45%)' },
  settled: { bg: 'hsla(142, 52%, 45%, 0.15)', color: 'hsl(142, 52%, 35%)' },
  closed: { bg: 'hsla(222, 47%, 11%, 0.08)', color: 'hsl(222, 47%, 11%)' },
  failed: { bg: 'hsla(0, 65%, 55%, 0.15)', color: 'hsl(0, 65%, 45%)' },
  cancelled: { bg: 'hsla(222, 20%, 40%, 0.1)', color: 'hsl(222, 20%, 40%)' },
};

const currencyFormatter = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  minimumFractionDigits: 2,
});

export default function TradeOperations() {
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    const fetchTrades = async () => {
      try {
        setLoading(true);
        const response = await tradeService.getTrades({ limit: 100 });
        setTrades(response.trades || response || []);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load trades');
      } finally {
        setLoading(false);
      }
    };

    fetchTrades();
  }, []);

  const pendingSettlements = useMemo(
    () => trades.filter((trade) => ['validated', 'matched'].includes(trade.status)).length,
    [trades]
  );
  const validatedTrades = useMemo(
    () => trades.filter((trade) => trade.status === 'validated').length,
    [trades]
  );
  const settledTrades = useMemo(
    () => trades.filter((trade) => trade.status === 'settled').length,
    [trades]
  );

  const filteredTrades = useMemo(() => {
    return trades.filter((trade) => {
      const matchesSearch =
        trade.tradeId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        trade.isin?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        trade.clientId?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === 'all' ? true : trade.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [trades, searchTerm, statusFilter]);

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
            Trade Operations
          </Typography>
          <Typography variant="body2" sx={{ color: 'hsl(222, 20%, 40%)' }}>
            Monitor trade lifecycle from capture to settlement.
          </Typography>
        </Box>
        <Box display="flex" gap={1}>
          <Button variant="outlined" startIcon={<RefreshCw size={16} />}>
            Sync CSCS
          </Button>
          <Button variant="contained" startIcon={<Plus size={16} />}>
            Capture Trade
          </Button>
        </Box>
      </Box>

      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="body2" sx={{ color: 'hsl(222, 20%, 40%)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                Pending Settlements
              </Typography>
              <Typography variant="h4" sx={{ fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700 }}>
                {pendingSettlements.toLocaleString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="body2" sx={{ color: 'hsl(222, 20%, 40%)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                Validated Trades
              </Typography>
              <Typography variant="h4" sx={{ fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700 }}>
                {validatedTrades.toLocaleString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="body2" sx={{ color: 'hsl(222, 20%, 40%)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                Settled
              </Typography>
              <Typography variant="h4" sx={{ fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700 }}>
                {settledTrades.toLocaleString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card>
        <CardContent>
          <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} gap={2} alignItems={{ xs: 'stretch', md: 'center' }} justifyContent="space-between" mb={2}>
            <Box display="flex" gap={2} flex={1}>
              <TextField
                placeholder="Search by trade ID, ISIN, client..."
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
                label="Status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                size="small"
                sx={{ width: 180 }}
              >
                <option value="all">All statuses</option>
                <option value="draft">Draft</option>
                <option value="validated">Validated</option>
                <option value="matched">Matched</option>
                <option value="settled">Settled</option>
                <option value="failed">Failed</option>
                <option value="cancelled">Cancelled</option>
              </TextField>
            </Box>
            <Button variant="outlined" startIcon={<Filter size={16} />}>
              Advanced Filters
            </Button>
          </Box>

          <TableContainer component={Paper} sx={{ border: '1px solid hsl(214, 32%, 91%)' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Reference</TableCell>
                  <TableCell>Client</TableCell>
                  <TableCell>ISIN</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell align="right">Quantity</TableCell>
                  <TableCell align="right">Price</TableCell>
                  <TableCell align="right">Value</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredTrades.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 4, color: 'hsl(222, 20%, 40%)' }}>
                      No trades found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTrades.map((trade) => {
                    const statusStyle = statusColors[trade.status] || statusColors.draft;
                    return (
                      <TableRow key={trade.tradeId}>
                        <TableCell sx={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: '0.85rem' }}>
                          {trade.tradeId}
                        </TableCell>
                        <TableCell>{trade.clientId}</TableCell>
                        <TableCell>{trade.isin}</TableCell>
                        <TableCell>
                          <Chip
                            label={trade.tradeType?.toUpperCase()}
                            size="small"
                            sx={{ background: 'hsla(221, 83%, 53%, 0.1)', color: 'hsl(221, 83%, 53%)', fontWeight: 600 }}
                          />
                        </TableCell>
                        <TableCell align="right">{Number(trade.quantity || 0).toLocaleString()}</TableCell>
                        <TableCell align="right">{currencyFormatter.format(Number(trade.price || 0))}</TableCell>
                        <TableCell align="right">{currencyFormatter.format(Number(trade.totalValue || 0))}</TableCell>
                        <TableCell>
                          <Chip
                            label={trade.status}
                            size="small"
                            sx={{
                              background: statusStyle.bg,
                              color: statusStyle.color,
                              fontWeight: 600,
                              textTransform: 'capitalize',
                            }}
                          />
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


