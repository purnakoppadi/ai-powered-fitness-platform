import { useState } from 'react';
import { Outlet } from 'react-router';
import { Box, Toolbar } from '@mui/material';
import Sidebar, { DRAWER_WIDTH } from './Sidebar';
import Navbar from './Navbar';

// AppLayout is the shell for all authenticated pages.
// It renders a persistent sidebar (desktop) or drawer (mobile),
// a top navbar, and the routed page via <Outlet />.
// The onLogout callback is passed from App.jsx (Keycloak logOut).

const AppLayout = ({ onLogout }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#F8FAFC' }}>
      <Sidebar
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
      <Navbar
        onMenuClick={() => setMobileOpen(true)}
        onLogout={onLogout}
      />

      {/* Main content area */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          p: { xs: 3, md: 4 },
        }}
      >
        {/* Spacer to push content below the fixed AppBar */}
        <Toolbar />
        <Box sx={{ maxWidth: 1200, mx: 'auto', width: '100%' }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default AppLayout;
