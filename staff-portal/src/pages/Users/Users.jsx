import React, { useState } from 'react';
import { Box, Tabs, Tab, Typography, Stack, Divider } from '@mui/material';
import UserManagement from './UserManagement';
import ViewUsers from './ViewUsers';
import { Users as UsersIcon, Settings as SettingsIcon } from 'lucide-react';

function TabPanel({ children, value, index }) {
  return (
    <div role="tabpanel" hidden={value !== index}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

export default function Users() {
  const [tabValue, setTabValue] = useState(0);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  return (
    <Box>
      <Box mb={4}>
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.02em' }}>
          Staff Administration
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
          Comprehensive oversight of custodial operatives, access hierarchies, and security provisioning.
        </Typography>
      </Box>

      <Box sx={{ borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          sx={{
            '& .MuiTabs-indicator': { height: 3, borderRadius: '3px 3px 0 0', bgcolor: '#013399' },
            '& .MuiTab-root': {
              minHeight: 48,
              fontWeight: 800,
              fontSize: '0.85rem',
              textTransform: 'none',
              color: 'text.secondary',
              '&.Mui-selected': { color: '#013399' }
            }
          }}
        >
          <Tab icon={<UsersIcon size={18} />} iconPosition="start" label="Operative Roster" />
          <Tab icon={<SettingsIcon size={18} />} iconPosition="start" label="Access Governance" />
        </Tabs>
      </Box>

      <TabPanel value={tabValue} index={0}>
        <ViewUsers />
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        <UserManagement />
      </TabPanel>
    </Box>
  );
}
