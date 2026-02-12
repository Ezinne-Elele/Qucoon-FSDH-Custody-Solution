import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  Divider,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar,
  Menu,
  MenuItem,
  Badge,
  Card,
  CardContent,
  useMediaQuery,
  useTheme,
  Tooltip,
  Stack,
} from '@mui/material';
import {
  LayoutDashboard as DashboardIcon,
  ArrowLeftRight as TradeIcon,
  ClipboardList as InstructionsIcon,
  RefreshCw as ReconciliationIcon,
  AlertTriangle as ExceptionsIcon,
  Users as UsersIcon,
  Briefcase as CorporateIcon,
  FileText as ReportsIcon,
  ShieldCheck as ComplianceIcon,
  Settings as SettingsIcon,
  Menu as MenuIcon,
  LogOut as LogoutIcon,
  Bell as NotificationsIcon,
  PiggyBank as IncomeIcon,
  CreditCard as BillingIcon,
  CheckCircle2 as AuthorizationIcon,
  FileCheck as SettlementIcon,
  ChevronRight,
  Search,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const drawerWidth = 260;

const menuItems = [
  { text: 'Dashboard', icon: <DashboardIcon />, path: '/', roles: ['admin', 'maker', 'checker', 'viewer'] },
  { text: 'Trade Operations', icon: <TradeIcon />, path: '/trades', roles: ['admin', 'maker', 'checker', 'viewer'] },
  { text: 'Instrument Coverage', icon: <CorporateIcon />, path: '/instruments', roles: ['admin', 'maker', 'checker', 'viewer'] },
  { text: 'Client Instructions', icon: <InstructionsIcon />, path: '/instructions', roles: ['admin', 'maker', 'checker', 'viewer'] },
  { text: 'Settlement Instructions', icon: <SettlementIcon />, path: '/settlement-authorization', roles: ['admin', 'maker', 'checker', 'viewer'] },
  { text: 'Corporate Actions', icon: <CorporateIcon />, path: '/corporate-actions', roles: ['admin', 'maker', 'checker', 'viewer'] },
  { text: 'Income & Tax', icon: <IncomeIcon />, path: '/income-tax', roles: ['admin', 'checker'] },
  { text: 'Clients', icon: <UsersIcon />, path: '/clients', roles: ['admin', 'maker', 'viewer'] },
  { text: 'Billing & Invoicing', icon: <BillingIcon />, path: '/billing', roles: ['admin', 'maker', 'checker'] },
  { text: 'Reconciliations', icon: <ReconciliationIcon />, path: '/reconciliations', roles: ['admin', 'maker', 'checker', 'viewer'] },
  { text: 'Exceptions', icon: <ExceptionsIcon />, path: '/exceptions', roles: ['admin', 'maker', 'checker', 'viewer'] },
  { text: 'Reports', icon: <ReportsIcon />, path: '/reports', roles: ['admin', 'checker', 'viewer'] },
  { text: 'Compliance', icon: <ComplianceIcon />, path: '/compliance', roles: ['admin', 'checker'] },
  { text: 'Authorization Queue', icon: <AuthorizationIcon />, path: '/authorization-queue', roles: ['admin', 'checker'] },
  { text: 'Users', icon: <UsersIcon />, path: '/users', roles: ['admin'] },
  { text: 'Settings', icon: <SettingsIcon />, path: '/settings', roles: ['admin'] },
];

export default function Layout() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);
  const handleMenuOpen = (e) => setAnchorEl(e.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const filteredMenuItems = menuItems.filter(item => {
    const userRole = user?.role || 'viewer';
    return item.roles.includes(userRole);
  });

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: '#002666', color: 'white' }}>
      <Box sx={{ p: 3, display: 'flex', alignItems: 'center', justifyContent: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <Box component="img" src="/fsdh-logo.png" alt="FSDH Merchant Bank" sx={{ height: 40, width: 'auto', filter: 'brightness(0) invert(1)' }} />
      </Box>

      <Box sx={{ px: 2, py: 3, flexGrow: 1, overflowY: 'auto' }}>
        <List disablePadding>
          {filteredMenuItems.map((item) => {
            const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
            return (
              <ListItem key={item.text} disablePadding sx={{ mb: 0.25 }}>
                <ListItemButton
                  selected={isActive}
                  onClick={() => { navigate(item.path); setMobileOpen(false); }}
                  sx={{
                    borderRadius: 1, py: 1.25,
                    color: isActive ? 'white' : 'rgba(255,255,255,0.7)',
                    bgcolor: isActive ? 'primary.main' : 'transparent',
                    '&:hover': { bgcolor: isActive ? 'primary.main' : 'rgba(255,255,255,0.08)' },
                    '&.Mui-selected': { bgcolor: 'primary.main' },
                    '&.Mui-selected:hover': { bgcolor: 'primary.main' }
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 36, color: 'inherit' }}>
                    {React.cloneElement(item.icon, { size: 18 })}
                  </ListItemIcon>
                  <ListItemText primary={item.text} primaryTypographyProps={{ fontWeight: isActive ? 700 : 500, fontSize: '0.8125rem' }} />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      <Box sx={{ p: 2, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <Box sx={{ p: 1.5, bgcolor: 'rgba(255,255,255,0.05)', borderRadius: 1 }}>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', fontWeight: 700, display: 'block', mb: 1, textTransform: 'uppercase', fontSize: '0.65rem', letterSpacing: '0.05em' }}>Session Instance</Typography>
          <Box display="flex" alignItems="center" gap={1.25}>
            <Avatar sx={{ width: 28, height: 28, bgcolor: 'primary.light', fontSize: '0.75rem', fontWeight: 700 }}>{user?.firstName?.[0]}</Avatar>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: 'white', fontSize: '0.75rem' }}>{user?.firstName} {user?.lastName}</Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', fontWeight: 600, fontSize: '0.7rem' }}>{user?.role?.toUpperCase()}</Typography>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="fixed" sx={{ width: { sm: `calc(100% - ${drawerWidth}px)` }, ml: { sm: `${drawerWidth}px` }, bgcolor: '#ffffff', borderBottom: '1px solid', borderColor: 'divider', color: 'text.primary', boxShadow: 'none' }}>
        <Toolbar sx={{ justifyContent: 'space-between', px: 3, minHeight: 64 }}>
          <IconButton onClick={handleDrawerToggle} sx={{ display: { sm: 'none' } }}><MenuIcon /></IconButton>
          <Box display="flex" alignItems="center" gap={3} sx={{ flexGrow: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 0.75, bgcolor: '#F9FAFB', borderRadius: 1, border: '1px solid', borderColor: 'divider', width: 360 }}>
              <Search size={16} color="#9CA3AF" />
              <Typography variant="body2" sx={{ color: '#9CA3AF', fontSize: '0.8125rem' }}>System-wide resource search...</Typography>
            </Box>
          </Box>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <IconButton size="small"><Badge badgeContent={4} color="error"><NotificationsIcon size={20} /></Badge></IconButton>
            <Avatar onClick={handleMenuOpen} sx={{ width: 32, height: 32, bgcolor: 'background.paper', color: 'primary.main', border: '1px solid', borderColor: 'divider', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 700 }}>{user?.firstName?.[0]}</Avatar>
            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
              <MenuItem onClick={handleLogout} sx={{ gap: 1.5, fontSize: '0.85rem' }}><LogoutIcon size={16} /> Sign Out</MenuItem>
            </Menu>
          </Stack>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { sm: drawerWidth } }}>
        <Drawer variant="temporary" open={mobileOpen} onClose={handleDrawerToggle} sx={{ display: { xs: 'block', sm: 'none' }, '& .MuiDrawer-paper': { width: drawerWidth, border: 'none' } }}>{drawer}</Drawer>
        <Drawer variant="permanent" sx={{ display: { xs: 'none', sm: 'block' }, '& .MuiDrawer-paper': { width: drawerWidth, border: 'none' } }} open>{drawer}</Drawer>
      </Box>

      <Box component="main" sx={{ flexGrow: 1, p: 4, mt: 8 }}>
        <Outlet />
      </Box>
    </Box>
  );
}
