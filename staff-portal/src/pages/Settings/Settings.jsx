import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Stack,
  Button,
  Switch,
  Divider,
} from '@mui/material';
import {
  Settings as SettingsIcon,
  Bell,
  Shield,
  Monitor,
  Globe,
  User,
  Smartphone,
  Info
} from 'lucide-react';

const SettingItem = ({ icon: Icon, title, description, action }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', py: 2 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      <Box sx={{ p: 1, bgcolor: 'background.default', borderRadius: 2, color: 'primary.main' }}>
        <Icon size={20} />
      </Box>
      <Box>
        <Typography variant="body1" sx={{ fontWeight: 700 }}>{title}</Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>{description}</Typography>
      </Box>
    </Box>
    {action}
  </Box>
);

export default function Settings() {
  return (
    <Box sx={{ animation: 'fadeIn 0.6s ease-out' }}>
      <Box sx={{ mb: 6 }}>
        <Typography variant="h2" sx={{ mb: 1 }}>System Configuration</Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 500 }}>
          Manage your personal preferences and system-wide portal settings.
        </Typography>
      </Box>

      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          <Stack spacing={4}>
            <Card>
              <CardContent sx={{ p: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                  <User size={20} color="gray" />
                  <Typography variant="h5" sx={{ fontWeight: 800 }}>Profile Preferences</Typography>
                </Box>
                <SettingItem
                  icon={Bell}
                  title="Push Notifications"
                  description="Receive real-time alerts for trade approvals and authorizations."
                  action={<Switch defaultChecked />}
                />
                <Divider />
                <SettingItem
                  icon={Smartphone}
                  title="Two-Factor Authentication"
                  description="Secure your account with an additional layer of verification."
                  action={<Button variant="text" sx={{ fontWeight: 800 }}>Manage</Button>}
                />
              </CardContent>
            </Card>

            <Card>
              <CardContent sx={{ p: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                  <Monitor size={20} color="gray" />
                  <Typography variant="h5" sx={{ fontWeight: 800 }}>Interface Settings</Typography>
                </Box>
                <SettingItem
                  icon={Monitor}
                  title="Dark Mode"
                  description="Switch between light and dark visual themes."
                  action={<Switch />}
                />
                <Divider />
                <SettingItem
                  icon={Globe}
                  title="Regional Formatting"
                  description="Set your preferred date, time, and currency visualizations."
                  action={<Typography variant="body2" sx={{ fontWeight: 800, color: 'primary.main' }}>NGN (GMT+1)</Typography>}
                />
              </CardContent>
            </Card>
          </Stack>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ bgcolor: 'primary.main', color: 'white', borderRadius: 4 }}>
            <CardContent sx={{ p: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Shield size={32} />
                <Typography variant="h5" sx={{ fontWeight: 800 }}>System Integrity</Typography>
              </Box>
              <Typography variant="body2" sx={{ mb: 3, opacity: 0.9 }}>
                Your workstation is currently synchronized with the institutional security core.
              </Typography>
              <Box sx={{ p: 2, bgcolor: 'rgba(255,255,255,0.1)', borderRadius: 3, border: '1px solid rgba(255,255,255,0.2)' }}>
                <Stack spacing={1}>
                  <Box display="flex" justifyContent="space-between">
                    <Typography variant="caption">Network</Typography>
                    <Typography variant="caption" sx={{ fontWeight: 800 }}>SECURE</Typography>
                  </Box>
                  <Box display="flex" justifyContent="space-between">
                    <Typography variant="caption">Encryption</Typography>
                    <Typography variant="caption" sx={{ fontWeight: 800 }}>AES-256</Typography>
                  </Box>
                </Stack>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
