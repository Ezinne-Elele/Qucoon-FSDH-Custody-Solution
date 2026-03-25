import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  TextField,
  Button,
  Switch,
  FormControlLabel,
  Stack,
  Avatar,
  Divider,
  IconButton,
  Tabs,
  Tab,
} from '@mui/material';
import {
  User,
  Bell,
  Shield,
  Settings as SettingsIcon,
  Mail,
  Lock,
  Globe,
  Monitor,
  ChevronRight,
  Camera,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export default function Settings() {
  const { user } = useAuth();
  const [tabIndex, setTabIndex] = useState(0);

  return (
    <Box>
      <Box mb={4}>
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.02em' }}>
          System Configuration
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
          Manage your account preferences, security protocols, and operational parameters.
        </Typography>
      </Box>

      <Grid container spacing={4}>
        <Grid item xs={12} md={3}>
          <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 3 }}>
            <CardContent sx={{ p: 2 }}>
              <Tabs
                orientation="vertical"
                value={tabIndex}
                onChange={(e, v) => setTabIndex(v)}
                sx={{
                  '& .MuiTabs-indicator': { left: 0, width: 4, borderRadius: 2, bgcolor: '#013399' },
                  '& .MuiTab-root': {
                    alignItems: 'flex-start',
                    textAlign: 'left',
                    px: 2,
                    py: 1.5,
                    borderRadius: 2,
                    minHeight: 48,
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    color: 'text.secondary',
                    '&.Mui-selected': { color: '#013399', bgcolor: 'rgba(1, 51, 153, 0.04)' }
                  }
                }}
              >
                <Tab icon={<User size={18} />} iconPosition="start" label="Profile Terminal" />
                <Tab icon={<Shield size={18} />} iconPosition="start" label="Security Vault" />
                <Tab icon={<Bell size={18} />} iconPosition="start" label="Notifications" />
                <Tab icon={<Monitor size={18} />} iconPosition="start" label="System Interface" />
              </Tabs>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={9}>
          {tabIndex === 0 && <ProfileSettings user={user} />}
          {tabIndex === 1 && <SecuritySettings />}
          {tabIndex === 2 && <NotificationSettings />}
          {tabIndex === 3 && <InterfaceSettings />}
        </Grid>
      </Grid>
    </Box>
  );
}

function ProfileSettings({ user }) {
  return (
    <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 4 }}>
      <CardContent sx={{ p: 4 }}>
        <Box display="flex" alignItems="center" gap={3} mb={5}>
          <Box sx={{ position: 'relative' }}>
            <Avatar sx={{ width: 80, height: 80, bgcolor: '#013399', fontSize: '1.5rem', fontWeight: 800 }}>
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </Avatar>
            <IconButton sx={{ position: 'absolute', bottom: -5, right: -5, bgcolor: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', '&:hover': { bgcolor: '#f8f9fa' } }} size="small">
              <Camera size={14} color="#013399" />
            </IconButton>
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800 }}>{user?.firstName} {user?.lastName}</Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>System Operative • {user?.role?.toUpperCase()}</Typography>
          </Box>
        </Box>

        <Grid container spacing={3}>
          <Grid item xs={12} sm={6}>
            <DataInput label="FIRST NAME" defaultValue={user?.firstName} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <DataInput label="LAST NAME" defaultValue={user?.lastName} />
          </Grid>
          <Grid item xs={12}>
            <DataInput label="WORK EMAIL" defaultValue={user?.email} icon={Mail} />
          </Grid>
        </Grid>

        <Box sx={{ mt: 5, pt: 3, borderTop: '1px solid rgba(0,0,0,0.05)', display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant="contained" sx={{ borderRadius: 2, height: 44, fontWeight: 800, px: 4 }}>SAVE PROFILE CHANGES</Button>
        </Box>
      </CardContent>
    </Card>
  );
}

function SecuritySettings() {
  return (
    <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 4 }}>
      <CardContent sx={{ p: 4 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1 }}>Security Vault</Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 4, fontWeight: 500 }}>Secure your administrative access with multi-factor authentication and token control.</Typography>

        <Stack spacing={4}>
          <SecurityOption
            icon={Lock}
            title="Authentication Password"
            desc="Last rotated 24 days ago. Periodic rotation is recommended."
            action={<Button variant="outlined" sx={{ borderRadius: 2, fontWeight: 800 }}>ROTATE</Button>}
          />
          <Divider sx={{ opacity: 0.1 }} />
          <SecurityOption
            icon={Shield}
            title="Two-Factor Authentication (2FA)"
            desc="Enhanced security using institutional TOTP or Hardware Tokens."
            action={<Switch defaultChecked sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#013399' } }} />}
          />
          <Divider sx={{ opacity: 0.1 }} />
          <SecurityOption
            icon={Monitor}
            title="Session Integrity Check"
            desc="Automatically terminate sessions after 15 minutes of operational inactivity."
            action={<Switch defaultChecked sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#013399' } }} />}
          />
        </Stack>
      </CardContent>
    </Card>
  );
}

function NotificationSettings() {
  return (
    <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 4 }}>
      <CardContent sx={{ p: 4 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1 }}>Notification Orchestration</Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 4, fontWeight: 500 }}>Configure operational relay parameters for settlements, audits, and exceptions.</Typography>

        <Stack spacing={3}>
          <SettingToggle label="Critical Exceptions Relay" desc="Instant internal notification for SLA-breaching breaks." defaultChecked />
          <SettingToggle label="Daily Recon Summary" desc="Aggregated report of reconciliation variance nodes." defaultChecked />
          <SettingToggle label="Auth Queue Alerts" desc="Notify when new high-value instructions require authorization." defaultChecked />
          <SettingToggle label="System Health Broadcast" desc="Service status and scheduled maintenance alerts." />
        </Stack>
      </CardContent>
    </Card>
  );
}

function InterfaceSettings() {
  return (
    <Card sx={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', borderRadius: 4 }}>
      <CardContent sx={{ p: 4 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1 }}>Interface & Display</Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 4, fontWeight: 500 }}>Personalize your terminal visualization and regional parameters.</Typography>

        <Grid container spacing={4}>
          <Grid item xs={12} sm={6}>
            <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block' }}>SYSTEM LANGUAGE</Typography>
            <TextField select fullWidth size="small" defaultValue="en" SelectProps={{ native: true }} sx={{ borderRadius: 2 }}>
              <option value="en">English (Institutional)</option>
              <option value="fr">French</option>
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block' }}>TIMEZONE SYNCHRONIZATION</Typography>
            <TextField select fullWidth size="small" defaultValue="wat" SelectProps={{ native: true }} sx={{ borderRadius: 2 }}>
              <option value="wat">West Africa Time (UTC+1)</option>
              <option value="gmt">GMT (Universal)</option>
            </TextField>
          </Grid>
          <Grid item xs={12}>
            <SettingToggle label="Compact View" desc="Maximize data density across operational tables." defaultChecked />
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
}

function DataInput({ label, defaultValue, icon: Icon }) {
  return (
    <Box>
      <Typography variant="caption" sx={{ fontWeight: 800, mb: 1, display: 'block', color: 'text.secondary' }}>{label}</Typography>
      <TextField
        fullWidth
        defaultValue={defaultValue}
        InputProps={{
          startAdornment: Icon ? <InputAdornment position="start"><Icon size={16} color="#013399" /></InputAdornment> : null,
          sx: { borderRadius: 2, bgcolor: 'rgba(0,0,0,0.01)', fontWeight: 600 }
        }}
      />
    </Box>
  );
}

function SecurityOption({ icon: Icon, title, desc, action }) {
  return (
    <Box display="flex" justifyContent="space-between" alignItems="center" gap={4}>
      <Box display="flex" gap={2}>
        <Box sx={{ p: 1, borderRadius: 2, bgcolor: 'rgba(1, 51, 153, 0.05)', height: 40, width: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={20} color="#013399" />
        </Box>
        <Box>
          <Typography variant="body2" sx={{ fontWeight: 800 }}>{title}</Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500 }}>{desc}</Typography>
        </Box>
      </Box>
      {action}
    </Box>
  );
}

function SettingToggle({ label, desc, defaultChecked }) {
  return (
    <Box display="flex" justifyContent="space-between" alignItems="center">
      <Box>
        <Typography variant="body2" sx={{ fontWeight: 800 }}>{label}</Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500 }}>{desc}</Typography>
      </Box>
      <Switch defaultChecked={defaultChecked} sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#013399' } }} />
    </Box>
  );
}

function InputAdornment({ children, position }) {
  return <Box sx={{ mr: 1, display: 'flex' }}>{children}</Box>;
}
