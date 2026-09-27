import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router';
import {
  AppBar,
  Avatar,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Toolbar,
  Typography,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonIcon from '@mui/icons-material/Person';
import { DRAWER_WIDTH } from './Sidebar';

const Navbar = ({ onMenuClick, onLogout }) => {
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const [anchorEl, setAnchorEl] = useState(null);

  // Use whatever identity fields are available from the token
  const displayName =
    user?.preferred_username || user?.name || user?.email || 'User';
  const initials = displayName.charAt(0).toUpperCase();

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        bgcolor: '#FFFFFF',
        borderBottom: '1px solid #E2E8F0',
        // On desktop, offset by sidebar width
        width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
        ml: { md: `${DRAWER_WIDTH}px` },
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between' }}>
        {/* Mobile hamburger menu */}
        <IconButton
          onClick={onMenuClick}
          sx={{ display: { md: 'none' }, color: '#1E293B' }}
          aria-label="open navigation menu"
        >
          <MenuIcon />
        </IconButton>

        {/* Spacer — pushes user section to the right */}
        <Box sx={{ flex: 1 }} />

        {/* User avatar + dropdown */}
        <Box
          onClick={(e) => setAnchorEl(e.currentTarget)}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            cursor: 'pointer',
            py: 0.5,
            px: 1.5,
            borderRadius: '10px',
            '&:hover': { bgcolor: '#F1F5F9' },
            transition: 'background-color 0.15s ease',
          }}
        >
          <Avatar
            sx={{
              width: 34,
              height: 34,
              bgcolor: '#10B981',
              fontSize: '0.85rem',
              fontWeight: 600,
            }}
          >
            {initials}
          </Avatar>
          <Typography
            sx={{
              color: '#1E293B',
              fontWeight: 500,
              fontSize: '0.9rem',
              display: { xs: 'none', sm: 'block' },
            }}
          >
            {displayName}
          </Typography>
        </Box>

        {/* Dropdown menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={() => setAnchorEl(null)}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          slotProps={{
            paper: {
              sx: {
                mt: 1,
                borderRadius: '10px',
                border: '1px solid #E2E8F0',
                boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                minWidth: 180,
              },
            },
          }}
        >
          <MenuItem
            onClick={() => {
              setAnchorEl(null);
              navigate('/profile');
            }}
          >
            <PersonIcon sx={{ mr: 1.5, fontSize: 20, color: '#64748B' }} />
            Profile
          </MenuItem>
          <MenuItem
            onClick={() => {
              setAnchorEl(null);
              onLogout();
            }}
          >
            <LogoutIcon sx={{ mr: 1.5, fontSize: 20, color: '#EF4444' }} />
            <Typography sx={{ color: '#EF4444' }}>Logout</Typography>
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
