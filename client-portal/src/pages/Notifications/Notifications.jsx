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
  Notifications as NotificationIcon,
  CheckCircle as ReadIcon,
  Circle as UnreadIcon,
} from '@mui/icons-material';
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
      <Typography variant="h4" gutterBottom>
        Notifications & Alerts
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Notification Preferences
          </Typography>
          <FormControlLabel
            control={
              <Switch
                checked={preferences.email}
                onChange={(e) => handlePreferenceChange('email', e.target.checked)}
              />
            }
            label="Email Notifications"
          />
          <FormControlLabel
            control={
              <Switch
                checked={preferences.sms}
                onChange={(e) => handlePreferenceChange('sms', e.target.checked)}
              />
            }
            label="SMS Notifications"
          />
          <FormControlLabel
            control={
              <Switch
                checked={preferences.inApp}
                onChange={(e) => handlePreferenceChange('inApp', e.target.checked)}
              />
            }
            label="In-App Notifications"
          />
        </CardContent>
      </Card>

      <Card>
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
                color="primary"
                variant="outlined"
              />
            )}
          </Box>

          <List>
            {notifications.length === 0 ? (
              <ListItem>
                <ListItemText primary="No notifications found" />
              </ListItem>
            ) : (
              notifications.map((notification) => (
                <ListItem
                  key={notification.notificationId || notification.id}
                  sx={{
                    bgcolor: notification.read ? 'transparent' : 'action.hover',
                    borderLeft: notification.read ? 'none' : '4px solid',
                    borderColor: 'primary.main',
                  }}
                >
                  <ListItemIcon>
                    {notification.read ? (
                      <ReadIcon color="disabled" />
                    ) : (
                      <UnreadIcon color="primary" />
                    )}
                  </ListItemIcon>
                  <ListItemText
                    primary={notification.title || notification.subject}
                    secondary={
                      <>
                        <Typography variant="body2" component="span">
                          {notification.message || notification.body}
                        </Typography>
                        <br />
                        <Typography variant="caption" color="text.secondary">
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
                    >
                      <ReadIcon />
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

