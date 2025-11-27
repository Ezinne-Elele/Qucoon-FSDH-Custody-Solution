import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  IconButton,
  CircularProgress,
  Alert,
  Tabs,
  Tab,
  Switch,
  FormControlLabel,
} from '@mui/material';
import {
  Bell as NotificationIcon,
  CheckCircle2 as ReadIcon,
  Circle as UnreadIcon,
} from 'lucide-react';
import { notificationService } from '../../services/notificationService';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState(0);
  const [preferences, setPreferences] = useState({
    email: true,
    sms: false,
    inApp: true,
  });

  useEffect(() => {
    fetchNotifications();
    fetchPreferences();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [tab]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const params = tab === 1 ? { unread: true } : {};
      const response = await notificationService.getNotifications(params);
      setNotifications(response.data || response.notifications || []);
    } catch (err) {
      setError('Failed to load notifications');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPreferences = async () => {
    try {
      const prefs = await notificationService.getPreferences();
      setPreferences(prefs.preferences || prefs || preferences);
    } catch (err) {
      console.error('Failed to load preferences:', err);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await notificationService.markAsRead(notificationId);
      fetchNotifications();
    } catch (err) {
      console.error('Failed to mark as read:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      fetchNotifications();
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  };

  const handlePreferenceChange = async (key, value) => {
    try {
      const newPrefs = { ...preferences, [key]: value };
      await notificationService.updatePreferences(newPrefs);
      setPreferences(newPrefs);
    } catch (err) {
      console.error('Failed to update preferences:', err);
    }
  };

  if (loading && notifications.length === 0) {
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
        Notifications & Alerts
      </Typography>

      {error && (
        <Alert 
          severity="error" 
          sx={{ 
            mb: 3,
            background: 'hsla(0, 65%, 55%, 0.1)',
            border: '1px solid hsla(0, 65%, 55%, 0.2)',
          }}
        >
          {error}
        </Alert>
      )}

      <Card 
        sx={{ 
          mb: 3,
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
            Notification Preferences
          </Typography>
          <FormControlLabel
            control={
              <Switch
                checked={preferences.email}
                onChange={(e) => handlePreferenceChange('email', e.target.checked)}
                sx={{
                  '& .MuiSwitch-switchBase.Mui-checked': {
                    color: '#6366f1',
                  },
                  '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                    backgroundColor: '#6366f1',
                  },
                }}
              />
            }
            label="Email Notifications"
            sx={{ color: 'hsl(222, 47%, 11%)', mb: 2, fontSize: '0.875rem' }}
          />
          <FormControlLabel
            control={
              <Switch
                checked={preferences.sms}
                onChange={(e) => handlePreferenceChange('sms', e.target.checked)}
                sx={{
                  '& .MuiSwitch-switchBase.Mui-checked': {
                    color: 'hsl(221, 83%, 53%)',
                  },
                  '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                    backgroundColor: 'hsl(221, 83%, 53%)',
                  },
                }}
              />
            }
            label="SMS Notifications"
            sx={{ color: 'hsl(222, 47%, 11%)', mb: 2, fontSize: '0.875rem' }}
          />
          <FormControlLabel
            control={
              <Switch
                checked={preferences.inApp}
                onChange={(e) => handlePreferenceChange('inApp', e.target.checked)}
                sx={{
                  '& .MuiSwitch-switchBase.Mui-checked': {
                    color: 'hsl(221, 83%, 53%)',
                  },
                  '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                    backgroundColor: 'hsl(221, 83%, 53%)',
                  },
                }}
              />
            }
            label="In-App Notifications"
            sx={{ color: 'hsl(222, 47%, 11%)', fontSize: '0.875rem' }}
          />
        </CardContent>
      </Card>

      <Card
        sx={{
          background: '#ffffff',
          border: '1px solid hsl(214, 32%, 91%)',
        }}
      >
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Tabs value={tab} onChange={(e, v) => setTab(v)}>
              <Tab label="All" />
              <Tab label="Unread" />
            </Tabs>
            {tab === 1 && notifications.length > 0 && (
              <Chip
                label="Mark All Read"
                onClick={handleMarkAllAsRead}
                clickable
                sx={{
                  background: 'hsla(221, 83%, 53%, 0.1)',
                  color: 'hsl(221, 83%, 53%)',
                  border: '1px solid hsl(221, 83%, 53%)',
                }}
              />
            )}
          </Box>

          <List>
            {notifications.length === 0 ? (
              <ListItem>
                <ListItemText 
                  primary="No notifications found" 
                  sx={{ color: 'hsl(222, 20%, 40%)' }}
                />
              </ListItem>
            ) : (
              notifications.map((notification) => (
                <ListItem
                  key={notification.notificationId || notification.id}
                  sx={{
                    bgcolor: notification.read ? 'transparent' : 'hsla(221, 83%, 53%, 0.05)',
                    borderLeft: notification.read ? 'none' : '4px solid',
                    borderColor: 'hsl(221, 83%, 53%)',
                    mb: 1,
                    borderRadius: 1,
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 40 }}>
                    {notification.read ? (
                      <ReadIcon size={18} style={{ color: 'hsl(222, 20%, 60%)' }} />
                    ) : (
                      <UnreadIcon size={18} style={{ color: 'hsl(221, 83%, 53%)' }} />
                    )}
                  </ListItemIcon>
                  <ListItemText
                    primary={notification.title || notification.subject}
                    secondary={
                      <>
                        <Typography variant="body2" component="span" sx={{ color: 'hsl(222, 47%, 11%)' }}>
                          {notification.message || notification.body}
                        </Typography>
                        <br />
                        <Typography variant="caption" sx={{ color: 'hsl(222, 20%, 40%)' }}>
                          {notification.timestamp
                            ? new Date(notification.timestamp).toLocaleString()
                            : '-'}
                        </Typography>
                      </>
                    }
                  />
                  {!notification.read && (
                    <IconButton
                      size="small"
                      onClick={() => handleMarkAsRead(notification.notificationId || notification.id)}
                      sx={{
                        color: 'hsl(221, 83%, 53%)',
                        '&:hover': {
                          background: 'hsla(221, 83%, 53%, 0.1)',
                        },
                      }}
                    >
                      <ReadIcon size={18} />
                    </IconButton>
                  )}
                </ListItem>
              ))
            )}
          </List>
        </CardContent>
      </Card>
    </Box>
  );
}

