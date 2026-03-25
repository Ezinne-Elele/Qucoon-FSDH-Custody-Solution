import React, { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Stack,
  Button,
  Divider,
} from '@mui/material';
import {
  DollarSign,
  PiggyBank,
  Users,
  TrendingUp,
  AlertTriangle,
  CalendarClock,
  Activity,
  ArrowUpRight,
  ShieldCheck,
  Zap,
  Clock,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';

const currencyFormatter = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  minimumFractionDigits: 0,
});

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      setSummary(generateMockDashboardSummary());
      setLoading(false);
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Stack spacing={2} alignItems="center">
          <CircularProgress size={32} thickness={5} sx={{ color: '#013399' }} />
          <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.secondary', letterSpacing: '0.05em' }}>ORCHESTRATING EXECUTIVE MONITOR...</Typography>
        </Stack>
      </Box>
    );
  }

  const totals = summary?.totals || {};
  const trades = summary?.trades || {};
  const alerts = summary?.alerts || {};
  const settlementSeries = summary?.settlementSeries || [];
  const recentActivity = summary?.recentActivity || [];

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="flex-end" mb={5} sx={{ position: 'relative' }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.02em' }}>
            Executive Operations Terminal
          </Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 1 }}>
            Welcome back, <strong>{user?.firstName || 'Operative'}</strong>. System Integrity: <Chip label="FULLY SECURE" size="small" sx={{ fontWeight: 900, height: 20, bgcolor: 'rgba(46, 125, 50, 0.1)', color: '#2e7d32', fontSize: '0.6rem' }} />
          </Typography>
        </Box>
        <Box sx={{ display: { xs: 'none', md: 'block' } }}>
          <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Last Refresh: {new Date().toLocaleTimeString()}</Typography>
        </Box>
      </Box>

      <Grid container spacing={3} mb={5}>
        <TopStat title="Assets Under Custody" value={totals.assets} isCurrency trend="+12.5%" icon={ShieldCheck} />
        <TopStat title="Available Liquidity" value={totals.cash} isCurrency trend="+2.4%" icon={PiggyBank} />
        <TopStat title="Institutional Entities" value={totals.clients} trend="+1" icon={Users} />
        <TopStat title="Settlement Precision" value={`${trades.settlementRate}%`} trend="+0.2%" icon={Zap} />
      </Grid>

      <Grid container spacing={4} mb={5}>
        <Grid item xs={12} lg={8}>
          <Card sx={{ border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', borderRadius: 4, height: 480 }}>
            <CardContent sx={{ p: 4 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#013399' }}>Liquidity Flow Velocity</Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500 }}>Daily aggregate settlement volume across institutional nodes (NGN)</Typography>
                </Box>
                <Stack direction="row" spacing={1}>
                  <Chip label="7 DAY CYCLE" size="small" sx={{ fontWeight: 800, height: 24, bgcolor: 'rgba(0,0,0,0.05)', fontSize: '0.7rem' }} />
                </Stack>
              </Box>
              <Box sx={{ width: '100%', height: 320 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={settlementSeries}>
                    <defs>
                      <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#013399" stopOpacity={0.15} />
                        <stop offset="95%" stopColor="#013399" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.04)" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 700, fill: '#64748b' }} dy={10} />
                    <YAxis hide />
                    <Tooltip
                      contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 32px rgba(0,0,0,0.1)', padding: 12 }}
                      formatter={(val) => [currencyFormatter.format(val), 'Market Vol']}
                    />
                    <Area type="monotone" dataKey="value" stroke="#013399" strokeWidth={4} fill="url(#chartGradient)" animationDuration={1500} />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Card sx={{ border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', borderRadius: 4, height: 480 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 3, textTransform: 'uppercase', color: 'text.secondary', letterSpacing: '0.05em' }}>Operational Mandates</Typography>
              <Stack spacing={2}>
                <ActionItem icon={AlertTriangle} color="#d32f2f" title="Pending Exceptions" count={alerts.openExceptions} label="Immediate Risk Match" urgent />
                <ActionItem icon={Activity} color="#F9B233" title="Open Reconciliations" count={alerts.pendingReconciliations} label="Sub-ledger Discrepancy" />
                <ActionItem icon={CalendarClock} color="#013399" title="Corporate Disclosures" count={alerts.upcomingCorporateActions} label="Active Market Events" />
              </Stack>
              <Box sx={{ mt: 4, p: 2, borderRadius: 3, bgcolor: 'rgba(1, 51, 153, 0.03)', border: '1px solid rgba(1, 51, 153, 0.08)' }}>
                <Box display="flex" justifyContent="space-between" mb={1}>
                  <Typography variant="caption" sx={{ fontWeight: 800, color: '#013399' }}>SYSTEM AVAILABILITY</Typography>
                  <Typography variant="caption" sx={{ fontWeight: 800, color: '#2e7d32' }}>99.9%</Typography>
                </Box>
                <Box sx={{ width: '100%', height: 4, bgcolor: 'rgba(0,0,0,0.05)', borderRadius: 2 }}>
                  <Box sx={{ width: '99.9%', height: '100%', bgcolor: '#2e7d32', borderRadius: 2 }} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card sx={{ border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', borderRadius: 4 }}>
        <CardContent sx={{ p: 4 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>Real-time Transaction Audit</Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>Streaming operational logs across all custodial nodes.</Typography>
            </Box>
            <Button variant="outlined" endIcon={<ArrowUpRight size={16} />} sx={{ fontWeight: 700, borderRadius: 2 }}>FULL AUDIT TRAIL</Button>
          </Box>
          <List sx={{ p: 0 }}>
            {recentActivity.map((item, idx) => (
              <ListItem key={idx} sx={{ px: 0, py: 2.5, borderBottom: idx === recentActivity.length - 1 ? 'none' : '1px solid rgba(0,0,0,0.04)' }}>
                <ListItemIcon sx={{ minWidth: 48 }}>
                  <Box sx={{ p: 1, borderRadius: '50%', bgcolor: item.status === 'settled' ? 'rgba(46, 125, 50, 0.1)' : 'rgba(1, 51, 153, 0.05)' }}>
                    <Activity size={18} color={item.status === 'settled' ? '#2e7d32' : '#013399'} />
                  </Box>
                </ListItemIcon>
                <ListItemText
                  primary={<Typography variant="body2" sx={{ fontWeight: 800 }}>{item.title}</Typography>}
                  secondary={
                    <Stack direction="row" spacing={2} alignItems="center" sx={{ mt: 0.5 }}>
                      <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>{item.description}</Typography>
                      <Box sx={{ width: 4, height: 4, borderRadius: '50%', bgcolor: 'rgba(0,0,0,0.1)' }} />
                      <Typography variant="caption" sx={{ fontWeight: 700, fontFamily: 'var(--font-mono)', color: '#013399' }}>{new Date(item.timestamp).toLocaleTimeString()}</Typography>
                    </Stack>
                  }
                />
                <Chip
                  label={item.status.toUpperCase()}
                  size="small"
                  sx={{ height: 20, fontSize: '0.65rem', fontWeight: 900, bgcolor: item.status === 'settled' ? 'rgba(46, 125, 50, 0.1)' : 'rgba(0,0,0,0.05)', color: item.status === 'settled' ? '#2e7d32' : 'text.secondary', borderRadius: 1 }}
                />
              </ListItem>
            ))}
          </List>
        </CardContent>
      </Card>
    </Box>
  );
}

function TopStat({ title, value, isCurrency, trend, icon: Icon }) {
  return (
    <Grid item xs={12} sm={6} md={3}>
      <Card className="hover-lift" sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 4 }}>
        <CardContent sx={{ p: 3 }}>
          <Box display="flex" justifyContent="space-between" mb={2}>
            <Box sx={{ p: 1, borderRadius: 2, bgcolor: 'rgba(1, 51, 153, 0.05)', display: 'flex' }}>
              <Icon size={20} color="#013399" />
            </Box>
            <Chip label={trend} size="small" sx={{ fontWeight: 800, height: 20, fontSize: '0.65rem', bgcolor: trend.startsWith('+') ? 'rgba(46, 125, 50, 0.1)' : 'rgba(211, 47, 47, 0.1)', color: trend.startsWith('+') ? '#2e7d32' : '#d32f2f' }} />
          </Box>
          <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.1em', display: 'block', mb: 1 }}>{title}</Typography>
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#013399', letterSpacing: '-0.02em' }}>
            {isCurrency ? currencyFormatter.format(value) : value.toLocaleString()}
          </Typography>
        </CardContent>
      </Card>
    </Grid>
  );
}

function ActionItem({ icon: Icon, color, title, count, label, urgent }) {
  return (
    <Box sx={{ p: 2, borderRadius: 3, bgcolor: `${color}05`, border: `1px solid ${color}15`, display: 'flex', alignItems: 'center', gap: 2 }}>
      <Box sx={{ minWidth: 40, height: 40, borderRadius: '50%', bgcolor: `${color}10`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon size={20} color={color} />
      </Box>
      <Box sx={{ flexGrow: 1 }}>
        <Typography variant="body2" sx={{ fontWeight: 800 }}>{title}</Typography>
        <Typography variant="caption" sx={{ fontWeight: 500, color: 'text.secondary' }}>{count} {label}</Typography>
      </Box>
      {urgent && <Chip label="HIGH" size="small" sx={{ fontWeight: 900, height: 18, fontSize: '0.6rem', bgcolor: color, color: '#fff' }} />}
    </Box>
  );
}

function generateMockDashboardSummary() {
  const today = new Date();
  const settlementSeries = Array.from({ length: 7 }, (_, i) => ({
    date: new Date(today.getTime() - (6 - i) * 86400000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    value: Math.floor(Math.random() * 600000000) + 200000000,
  }));

  const recentActivity = [
    { title: 'Trade TRD-204558 Authorized', description: 'Institutional Mandate: Zenith Pensions', timestamp: new Date(Date.now() - 1200000), status: 'settled' },
    { title: 'New Corporate Disclosure Injected', description: 'Instrument: NGFSDH000001 (FSDH Holdings)', timestamp: new Date(Date.now() - 3600000), status: 'pending' },
    { title: 'Daily NAV Reconciliations Complete', description: 'Zero position breaks across NGX/CSCS nodes', timestamp: new Date(Date.now() - 7200000), status: 'settled' },
    { title: 'Instruction mandated for Unity Insurance', description: 'Verification required in Auth Queue', timestamp: new Date(Date.now() - 10800000), status: 'pending' },
  ];

  return { totals: { assets: 8500245000, cash: 1240500000, clients: 45 }, trades: { settlementRate: 98.8 }, alerts: { openExceptions: 3, pendingReconciliations: 2, upcomingCorporateActions: 5 }, settlementSeries, recentActivity };
}
