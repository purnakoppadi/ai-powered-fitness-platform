import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import PsychologyIcon from '@mui/icons-material/Psychology';
import PersonIcon from '@mui/icons-material/Person';
import { useLocation, useNavigate } from 'react-router';

// Sidebar width constant — shared with Navbar and AppLayout
export const DRAWER_WIDTH = 260;

// Navigation items matching the routes defined in App.jsx
const navItems = [
  { label: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
  { label: 'Activities', icon: <FitnessCenterIcon />, path: '/activities' },
  { label: 'AI Insights', icon: <PsychologyIcon />, path: '/insights' },
  { label: 'Profile', icon: <PersonIcon />, path: '/profile' },
];

const Sidebar = ({ open, onClose }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const location = useLocation();
  const navigate = useNavigate();

  const handleNav = (path) => {
    navigate(path);
    if (isMobile) onClose();
  };

  const drawerContent = (
    <Box
      sx={{
        height: '100%',
        bgcolor: '#0F172A',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Brand / Logo */}
      <Box sx={{ p: 3, pb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <FitnessCenterIcon sx={{ color: '#fff', fontSize: 20 }} />
          </Box>
          <Typography
            sx={{
              color: '#F1F5F9',
              fontWeight: 700,
              fontSize: '1.15rem',
              letterSpacing: '-0.01em',
            }}
          >
            FitTrack AI
          </Typography>
        </Box>
      </Box>

      {/* Nav Links */}
      <List sx={{ px: 1.5, flex: 1 }}>
        {navItems.map((item) => {
          // Highlight the current route (and sub-routes for Activities)
          const isActive =
            location.pathname === item.path ||
            (item.path !== '/dashboard' &&
              location.pathname.startsWith(item.path));

          return (
            <ListItem key={item.label} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => handleNav(item.path)}
                sx={{
                  borderRadius: '10px',
                  py: 1.2,
                  px: 2,
                  bgcolor: isActive
                    ? 'rgba(16, 185, 129, 0.12)'
                    : 'transparent',
                  '&:hover': {
                    bgcolor: isActive
                      ? 'rgba(16, 185, 129, 0.16)'
                      : 'rgba(255,255,255,0.05)',
                  },
                  transition: 'background-color 0.15s ease',
                }}
              >
                <ListItemIcon
                  sx={{ color: isActive ? '#10B981' : '#64748B', minWidth: 40 }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  slotProps={{
                    primary: {
                      sx: {
                        fontSize: '0.9rem',
                        fontWeight: isActive ? 600 : 400,
                        color: isActive ? '#F1F5F9' : '#94A3B8',
                      }
                    }
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      {/* Footer */}
      <Box sx={{ p: 2, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <Typography sx={{ color: '#475569', fontSize: '0.72rem', textAlign: 'center' }}>
          FitTrack AI v1.0
        </Typography>
      </Box>
    </Box>
  );

  // Mobile: temporary overlay drawer
  if (isMobile) {
    return (
      <Drawer
        variant="temporary"
        open={open}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            border: 'none',
          },
        }}
      >
        {drawerContent}
      </Drawer>
    );
  }

  // Desktop: permanent sidebar
  return (
    <Drawer
      variant="permanent"
      sx={{
        width: DRAWER_WIDTH,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: DRAWER_WIDTH,
          border: 'none',
        },
      }}
    >
      {drawerContent}
    </Drawer>
  );
};

export default Sidebar;
