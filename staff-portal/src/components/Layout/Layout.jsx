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
  useMediaQuery,
  useTheme,
  Stack,
  Tooltip,
} from '@mui/material';
import {
  LayoutDashboard,
  ArrowLeftRight,
  ClipboardList,
  RefreshCw,
  AlertTriangle,
  Users,
  Briefcase,
  FileText,
  ShieldCheck,
  Settings,
  Menu as MenuIcon,
  LogOut,
  UserCircle,
  Bell,
  PiggyBank,
  CreditCard,
  CheckCircle2,
  FileCheck,
  Zap,
  ChevronRight,
  Search,
  Activity,
  User
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const drawerWidth = 280;

const menuItems = [
  { text: 'Dashboard', icon: LayoutDashboard, path: '/', roles: ['admin', 'maker', 'checker', 'viewer'] },
  { text: 'Trade Operations', icon: ArrowLeftRight, path: '/trades', roles: ['admin', 'maker', 'checker', 'viewer'] },
  { text: 'Instrument Coverage', icon: Briefcase, path: '/instruments', roles: ['admin', 'maker', 'checker', 'viewer'] },
  { text: 'Client Instructions', icon: ClipboardList, path: '/instructions', roles: ['admin', 'maker', 'checker', 'viewer'] },
  { text: 'Settlement Pipeline', icon: FileCheck, path: '/settlement-authorization', roles: ['admin', 'maker', 'checker', 'viewer'] },
  { text: 'Corporate Actions', icon: Zap, path: '/corporate-actions', roles: ['admin', 'maker', 'checker', 'viewer'] },
  { text: 'Income & Tax', icon: PiggyBank, path: '/income-tax', roles: ['admin', 'checker'] },
  { text: 'Client Repository', icon: Users, path: '/clients', roles: ['admin', 'maker', 'viewer'] },
  { text: 'Fees & Billing', icon: CreditCard, path: '/billing', roles: ['admin', 'maker', 'checker'] },
  { text: 'Reconciliations', icon: RefreshCw, path: '/reconciliations', roles: ['admin', 'maker', 'checker', 'viewer'] },
  { text: 'Excep Queue', icon: AlertTriangle, path: '/exceptions', roles: ['admin', 'maker', 'checker', 'viewer'] },
  { text: 'Intelligence Reports', icon: FileText, path: '/reports', roles: ['admin', 'checker', 'viewer'] },
  { text: 'Service Compliance', icon: ComplianceIcon, path: '/compliance', roles: ['admin', 'checker'] },
  { text: 'Auth Queue', icon: CheckCircle2, path: '/authorization-queue', roles: ['admin', 'checker'] },
  { text: 'Operative Management', icon: User, path: '/users', roles: ['admin'] },
  { text: 'System Configuration', icon: Settings, path: '/settings', roles: ['admin'] },
];

function ComplianceIcon({ size = 20 }) { return <ShieldCheck size={size} />; }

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

  const filteredMenuItems = menuItems.filter(item => {
    const userRole = user?.role || 'viewer';
    return item.roles.includes(userRole) || (item.path === '/authorization-queue' && user?.permissions?.includes('approve_instructions'));
  });

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: '#fff' }}>
      <Toolbar sx={{ px: 3, py: 4, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box sx={{ p: 1, borderRadius: 2, bgcolor: '#013399', display: 'flex' }}>
          <Briefcase size={24} color="#fff" />
        </Box>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 900, fontSize: '1.25rem', letterSpacing: '-0.03em', color: '#013399', lineHeight: 1 }}>
            FSDH
          </Typography>
          <Typography variant="caption" sx={{ fontWeight: 800, opacity: 0.6, letterSpacing: '0.1em', textTransform: 'uppercase', fontSize: '0.65rem' }}>
            CUSTODY HUB
          </Typography>
        </Box>
      </Toolbar>

      <Box sx={{ flexGrow: 1, overflowY: 'auto', px: 2, pb: 4 }}>
        <Typography variant="caption" sx={{ px: 2, mb: 2, display: 'block', fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '0.65rem' }}>
          Operations Console
        </Typography>
        <List sx={{ p: 0 }}>
          {filteredMenuItems.map((item) => {
            const isSelected = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
            const Icon = item.icon;
            return (
              <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  selected={isSelected}
                  onClick={() => { navigate(item.path); setMobileOpen(false); }}
                  sx={{
                    borderRadius: 2.5,
                    py: 1.25,
                    px: 2,
                    mx: 0.5,
                    transition: 'all 0.2s',
                    '&.Mui-selected': {
                      bgcolor: 'rgba(1, 51, 153, 0.06)',
                      color: '#013399',
                      '&:hover': { bgcolor: 'rgba(1, 51, 153, 0.08)' },
                      '& .MuiTypography-root': { fontWeight: 800 },
                      '& .MuiListItemIcon-root': { color: '#013399' }
                    },
                    '&:hover': { bgcolor: 'rgba(0,0,0,0.02)' }
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 36, color: isSelected ? '#013399' : 'text.secondary', opacity: isSelected ? 1 : 0.7 }}>
                    <Icon size={20} strokeWidth={isSelected ? 2.5 : 2} />
                  </ListItemIcon>
                  <ListItemText
                    primary={item.text}
                    primaryTypographyProps={{
                      variant: 'body2',
                      sx: { fontSize: '0.825rem', fontWeight: isSelected ? 800 : 500, letterSpacing: '0.01em' }
                    }}
                  />
                  {isSelected && <ChevronRight size={14} opacity={0.5} />}
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      <Box sx={{ p: 3, borderTop: '1px solid rgba(0,0,0,0.05)', bgcolor: 'rgba(0,0,0,0.01)' }}>
        <Box display="flex" alignItems="center" gap={2}>
          <Avatar sx={{ width: 40, height: 40, bgcolor: '#013399', fontWeight: 800 }}>
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </Avatar>
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography variant="body2" sx={{ fontWeight: 800, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.firstName} {user?.lastName}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, display: 'block', textTransform: 'uppercase', fontSize: '0.6rem' }}>
              {user?.role} Operative
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f8faff' }}>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
          bgcolor: 'rgba(255, 255, 255, 0.8)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid rgba(0,0,0,0.05)',
          zIndex: 1200
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 2, sm: 4 } }}>
          <Stack direction="row" alignItems="center" spacing={2}>
            <IconButton
              color="inherit"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ mr: 2, display: { sm: 'none' }, color: '#013399' }}
            >
              <MenuIcon size={24} />
            </IconButton>
            <Box sx={{ display: { xs: 'none', lg: 'flex' }, alignItems: 'center', gap: 2, px: 2, py: 0.75, borderRadius: 2, bgcolor: 'rgba(0,0,0,0.03)', width: 320 }}>
              <Search size={18} color="rgba(0,0,0,0.4)" />
              <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>Operative Search [CMD + K]</Typography>
            </Box>
          </Stack>

          <Stack direction="row" alignItems="center" spacing={2.5}>
            <Tooltip title="Operational Activity">
              <IconButton size="small" sx={{ color: 'text.secondary' }}>
                <Activity size={20} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Institutional Notifications">
              <IconButton size="small" sx={{ color: 'text.secondary' }}>
                <Badge badgeContent={3} color="error" sx={{ '& .MuiBadge-badge': { fontWeight: 900, fontSize: '0.65rem', height: 18, minWidth: 18 } }}>
                  <Bell size={20} />
                </Badge>
              </IconButton>
            </Tooltip>
            <Divider orientation="vertical" flexItem sx={{ mx: 1, my: 1.5, opacity: 0.1 }} />
            <Box onClick={handleMenuOpen} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, cursor: 'pointer', p: 0.5, pr: 1.5, borderRadius: 2, transition: 'all 0.2s', '&:hover': { bgcolor: 'rgba(0,0,0,0.04)' } }}>
              <Avatar
                sx={{
                  bgcolor: '#013399',
                  fontWeight: 800,
                  width: 34,
                  height: 34,
                  fontSize: '0.85rem',
                }}
              >
                {user?.firstName?.[0]}
              </Avatar>
              <Box sx={{ display: { xs: 'none', md: 'block' } }}>
                <Typography variant="body2" sx={{ fontWeight: 800 }}>{user?.firstName}</Typography>
              </Box>
            </Box>
          </Stack>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            PaperProps={{
              sx: {
                minWidth: 200,
                mt: 1.5,
                borderRadius: 3,
                boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
                border: '1px solid rgba(0,0,0,0.05)',
                p: 1
              }
            }}
          >
            <MenuItem onClick={() => { navigate('/settings'); handleMenuClose(); }} sx={{ borderRadius: 1.5, py: 1, gap: 1.5 }}>
              <UserCircle size={18} /> <Typography variant="body2" sx={{ fontWeight: 600 }}>Operative Profile</Typography>
            </MenuItem>
            <Divider sx={{ my: 1, opacity: 0.05 }} />
            <MenuItem onClick={() => { logout(); navigate('/login'); }} sx={{ borderRadius: 1.5, py: 1, gap: 1.5, color: '#d32f2f' }}>
              <LogOut size={18} /> <Typography variant="body2" sx={{ fontWeight: 800 }}>Exit Portal</Typography>
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{ display: { xs: 'block', sm: 'none' }, '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, border: 'none', boxShadow: '20px 0 40px rgba(0,0,0,0.05)' } }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{ display: { xs: 'none', sm: 'block' }, '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, border: 'none', borderRight: '1px solid rgba(0,0,0,0.05)' } }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      <Box component="main" sx={{ flexGrow: 1, p: { xs: 3, md: 5 }, width: { sm: `calc(100% - ${drawerWidth}px)` }, mt: 8 }}>
        <Outlet />
      </Box>
    </Box>
  );
}
