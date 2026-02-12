import React from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  IconButton,
  Button,
  Stack,
  Divider,
} from '@mui/material';
import {
  TrendingUp,
  ArrowUpRight,
  Clock,
  ShieldCheck,
  ChevronRight,
  Download,
  Activity,
  Database,
  Briefcase,
  Zap,
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as ChartTooltip, ResponsiveContainer } from 'recharts';

const data = [
  { name: 'Mon', volume: 4200 },
  { name: 'Tue', volume: 3800 },
  { name: 'Wed', volume: 5100 },
  { name: 'Thu', volume: 4100 },
  { name: 'Fri', volume: 3900 },
  { name: 'Sat', volume: 2200 },
  { name: 'Sun', volume: 2100 },
];

const StatCard = ({ title, value, icon, trend, color = 'primary' }) => (
  <Card sx={{ height: '100%', position: 'relative' }}>
    <CardContent sx={{ p: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2.5}>
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: `${color}.main`,
            color: 'white',
          }}
        >
          {React.cloneElement(icon, { size: 20 })}
        </Box>
        {trend && (
          <Box sx={{ display: 'flex', alignItems: 'center', color: trend > 0 ? 'success.main' : 'error.main' }}>
            <Typography variant="caption" sx={{ fontWeight: 700, mr: 0.5 }}>{trend}%</Typography>
            <TrendingUp size={12} />
          </Box>
        )}
      </Box>
      <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600, mb: 0.5, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.025em' }}>
        {title}
      </Typography>
      <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary' }}>
        {value}
      </Typography>
    </CardContent>
  </Card>
);

export default function Dashboard() {
  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" sx={{ mb: 0.5 }}>Executive Summary</Typography>
          <Typography variant="body2">Merchant Banking Institutional Overview • Live Markets</Typography>
        </Box>
        <Stack direction="row" spacing={1.5}>
          <Button variant="outlined" startIcon={<Download size={14} />} size="small">Export Data</Button>
          <Button variant="contained" size="small">Risk Assessment</Button>
        </Stack>
      </Box>

      <Grid container spacing={2.5} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Total Assets Under Custody" value="₦12.4 Trillion" icon={<Database />} trend={2.4} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Clearing Liquidity" value="₦450.2 Billion" icon={<Activity />} trend={-1.2} color="secondary" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Active Mandates" value="1,248" icon={<Briefcase />} color="primary" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Security Compliance" value="99.9%" icon={<ShieldCheck />} color="success" />
        </Grid>
      </Grid>

      <Grid container spacing={2.5}>
        <Grid item xs={12} lg={8}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
                <Typography variant="h6">Settlement Dynamics</Typography>
                <Stack direction="row" spacing={1}>
                  <Button size="small" variant="text" sx={{ minWidth: 0, textTransform: 'uppercase', fontSize: '0.7rem' }}>7D</Button>
                  <Button size="small" variant="text" sx={{ minWidth: 0, textTransform: 'uppercase', fontSize: '0.7rem', color: 'text.disabled' }}>30D</Button>
                  <Button size="small" variant="text" sx={{ minWidth: 0, textTransform: 'uppercase', fontSize: '0.7rem', color: 'text.disabled' }}>1Y</Button>
                </Stack>
              </Box>
              <Box sx={{ height: 320, width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data}>
                    <defs>
                      <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#003399" stopOpacity={0.1} />
                        <stop offset="95%" stopColor="#003399" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#6B7280' }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#6B7280' }} />
                    <ChartTooltip
                      contentStyle={{ borderRadius: '4px', border: '1px solid #E5E7EB', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                    />
                    <Area type="monotone" dataKey="volume" stroke="#003399" strokeWidth={2} fillOpacity={1} fill="url(#colorVolume)" />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 3 }}>Audit Pipeline</Typography>
              <Stack spacing={2}>
                {[1, 2, 3, 4].map((i) => (
                  <Box key={i} sx={{ p: 2, bgcolor: '#F9FAFB', borderRadius: 1, border: '1px solid #F3F4F6' }}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={0.5}>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>Instruction #{2340 + i}</Typography>
                      <Typography variant="caption" sx={{ color: 'success.main', fontWeight: 700 }}>VERIFIED</Typography>
                    </Box>
                    <Typography variant="caption" color="text.secondary">Zenith Asset Management • ₦150,000,000</Typography>
                  </Box>
                ))}
                <Button fullWidth variant="text" endIcon={<ChevronRight size={14} />} sx={{ color: 'primary.main', fontWeight: 700 }}>View Full Log</Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
