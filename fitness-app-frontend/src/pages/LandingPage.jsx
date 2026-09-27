import React from 'react';
import { useNavigate } from 'react-router';
import {
  AppBar,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Grid,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemText,
} from '@mui/material';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import MenuIcon from '@mui/icons-material/Menu';
import DirectionsRunIcon from '@mui/icons-material/DirectionsRun';
import InsightsIcon from '@mui/icons-material/Insights';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import UpdateIcon from '@mui/icons-material/Update';

const LandingPage = ({ token }) => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleAuth = (isRegister = false) => {
    if (token) {
      navigate('/dashboard');
    } else {
      navigate(isRegister ? '/login?mode=register' : '/login');
    }
  };

  const handleScroll = (id) => {
    const element = document.getElementById(id);
    if (element) {
      const y = element.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: y, behavior: 'smooth' });
      setMobileOpen(false);
    }
  };

  const navItems = [
    { label: 'Features', id: 'features' },
    { label: 'How It Works', id: 'how-it-works' },
  ];

  const drawer = (
    <Box onClick={handleDrawerToggle} sx={{ textAlign: 'center' }}>
      <Box sx={{ my: 2, display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#10B981' }}>
        <FitnessCenterIcon sx={{ mr: 1 }} />
        <Typography variant="h6" sx={{ fontWeight: 700, color: '#1E293B' }}>
          FitTrack AI
        </Typography>
      </Box>
      <List>
        {navItems.map((item) => (
          <ListItem key={item.label} disablePadding>
            <ListItemText
              primary={item.label}
              onClick={() => handleScroll(item.id)}
              slotProps={{
                primary: {
                  sx: { textAlign: 'center', fontWeight: 500, color: '#475569', cursor: 'pointer' }
                }
              }}
            />
          </ListItem>
        ))}
        <ListItem disablePadding sx={{ mt: 2, px: 2 }}>
          <Button
            fullWidth
            variant="outlined"
            onClick={handleAuth}
            sx={{
              borderColor: '#10B981',
              color: '#10B981',
              mb: 1,
              '&:hover': { borderColor: '#059669', backgroundColor: '#ECFDF5' }
            }}
          >
            {token ? 'Go to Dashboard' : 'Sign In'}
          </Button>
        </ListItem>
        {!token && (
          <ListItem disablePadding sx={{ px: 2 }}>
            <Button
              fullWidth
              variant="contained"
              onClick={() => handleAuth(true)}
              sx={{
                background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                '&:hover': { background: 'linear-gradient(135deg, #059669 0%, #047857 100%)' }
              }}
            >
              Sign Up
            </Button>
          </ListItem>
        )}
      </List>
    </Box>
  );

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: '#F8FAFC' }}>
      {/* NAVBAR */}
      <AppBar position="sticky" elevation={0} sx={{ bgcolor: 'white', borderBottom: '1px solid #E2E8F0' }}>
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ justifyContent: 'space-between', py: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', color: '#10B981', cursor: 'pointer' }}>
              <FitnessCenterIcon sx={{ mr: 1, fontSize: 28 }} />
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#1E293B', letterSpacing: '-0.02em' }}>
                FitTrack AI
              </Typography>
            </Box>
            
            {isMobile ? (
              <IconButton color="inherit" aria-label="open drawer" edge="start" onClick={handleDrawerToggle} sx={{ color: '#1E293B' }}>
                <MenuIcon />
              </IconButton>
            ) : (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                {navItems.map((item) => (
                  <Typography
                    key={item.label}
                    onClick={() => handleScroll(item.id)}
                    sx={{ color: '#64748B', fontWeight: 500, cursor: 'pointer', '&:hover': { color: '#10B981' } }}
                  >
                    {item.label}
                  </Typography>
                ))}
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                  {token ? (
                    <Button
                      variant="contained"
                      onClick={handleAuth}
                      sx={{ background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)', px: 3 }}
                    >
                      Go to Dashboard
                    </Button>
                  ) : (
                    <>
                      <Button onClick={() => handleAuth(false)} sx={{ color: '#1E293B', fontWeight: 600 }}>
                        Sign In
                      </Button>
                      <Button
                        variant="contained"
                        onClick={() => handleAuth(true)}
                        sx={{ background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)', px: 3, '&:hover': { background: 'linear-gradient(135deg, #059669 0%, #047857 100%)' } }}
                      >
                        Sign Up
                      </Button>
                    </>
                  )}
                </Box>
              </Box>
            )}
          </Toolbar>
        </Container>
      </AppBar>

      <Box component="nav">
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': { boxSizing: 'border-box', width: 240 } }}
        >
          {drawer}
        </Drawer>
      </Box>

      {/* HERO SECTION */}
      <Box sx={{ pt: { xs: 8, md: 12 }, pb: { xs: 8, md: 10 }, px: 2, textAlign: 'center', flex: '1 0 auto' }}>
        <Container maxWidth="lg">
          <Typography
            variant="h1"
            sx={{
              fontSize: { xs: '2.5rem', md: '4rem' },
              fontWeight: 800,
              color: '#0F172A',
              lineHeight: 1.1,
              mb: 3,
              letterSpacing: '-0.02em',
            }}
          >
            Your workouts.<br />
            <Box component="span" sx={{ color: '#10B981' }}>Smarter insights.</Box>
          </Typography>
          <Typography
            sx={{
              fontSize: { xs: '1.1rem', md: '1.25rem' },
              color: '#475569',
              mb: 5,
              maxWidth: '600px',
              mx: 'auto',
              lineHeight: 1.6,
            }}
          >
            Track your fitness activities and get personalized AI-powered recommendations to help you train smarter and stay consistent.
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'center', gap: 2 }}>
            <Button
              variant="contained"
              size="large"
              onClick={() => handleAuth(true)}
              sx={{
                py: 1.5,
                px: 4,
                fontSize: '1.1rem',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                boxShadow: '0 4px 14px 0 rgba(16, 185, 129, 0.39)',
                '&:hover': { background: 'linear-gradient(135deg, #059669 0%, #047857 100%)', boxShadow: '0 6px 20px rgba(16, 185, 129, 0.23)' }
              }}
            >
              {token ? 'Go to Dashboard' : 'Get Started'}
            </Button>
            <Button
              variant="outlined"
              size="large"
              onClick={() => handleScroll('how-it-works')}
              sx={{
                py: 1.5,
                px: 4,
                fontSize: '1.1rem',
                borderRadius: '12px',
                borderColor: '#CBD5E1',
                color: '#334155',
                '&:hover': { borderColor: '#94A3B8', backgroundColor: 'transparent' }
              }}
            >
              See How It Works
            </Button>
          </Box>
        </Container>

        {/* HERO PRODUCT PREVIEW */}
        <Container maxWidth="lg" sx={{ mt: 8 }}>
          <Box
            sx={{
              position: 'relative',
              borderRadius: '24px',
              overflow: 'hidden',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.1)',
              border: '1px solid #E2E8F0',
              bgcolor: 'white',
              p: { xs: 2, md: 4 },
            }}
          >
            <Grid container spacing={3}>
              <Grid item xs={12} md={8}>
                <Box sx={{ bgcolor: '#F8FAFC', borderRadius: '16px', height: '100%', minHeight: 300, p: 3, border: '1px solid #E2E8F0' }}>
                  <Typography sx={{ fontWeight: 600, color: '#1E293B', mb: 2 }}>Your fitness at a glance</Typography>
                  {/* Mock Chart Area */}
                  <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 200, mt: 4 }}>
                    {[40, 70, 45, 90, 65, 85, 50].map((h, i) => (
                      <Box key={i} sx={{ flex: 1, bgcolor: h > 70 ? '#10B981' : '#94A3B8', height: `${h}%`, borderRadius: '4px 4px 0 0', opacity: 0.8 }} />
                    ))}
                  </Box>
                </Box>
              </Grid>
              <Grid item xs={12} md={4}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <Card elevation={0} sx={{ border: '1px solid #E2E8F0', borderRadius: '16px' }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box sx={{ p: 1.5, bgcolor: '#ECFDF5', borderRadius: '12px' }}><DirectionsRunIcon sx={{ color: '#10B981' }} /></Box>
                        <Box>
                          <Typography sx={{ color: '#64748B', fontSize: '0.85rem' }}>Recent Activity</Typography>
                          <Typography sx={{ color: '#1E293B', fontWeight: 600 }}>Morning Run — 45 min</Typography>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                  <Card elevation={0} sx={{ border: '1px solid #E2E8F0', borderRadius: '16px' }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box sx={{ p: 1.5, bgcolor: '#EEF2FF', borderRadius: '12px' }}><AutoAwesomeIcon sx={{ color: '#6366F1' }} /></Box>
                        <Box>
                          <Typography sx={{ color: '#64748B', fontSize: '0.85rem' }}>AI Insight</Typography>
                          <Typography sx={{ color: '#1E293B', fontWeight: 600 }}>Great pace consistency</Typography>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Box>
              </Grid>
            </Grid>
          </Box>
        </Container>
      </Box>

      {/* FEATURES SECTION */}
      <Box id="features" sx={{ py: 10, bgcolor: 'white' }}>
        <Container maxWidth="lg">
          <Typography variant="h2" sx={{ textAlign: 'center', fontSize: { xs: '2rem', md: '2.5rem' }, fontWeight: 700, color: '#0F172A', mb: 2 }}>
            Everything you need to train smarter
          </Typography>
          <Typography sx={{ textAlign: 'center', color: '#64748B', mb: 8, maxWidth: 600, mx: 'auto' }}>
            A powerful suite of tools designed to help you track, analyze, and improve your fitness journey.
          </Typography>
          
          <Grid container spacing={4}>
            {[
              { title: 'Track Your Activities', desc: 'Log workouts such as running, walking, and cycling with detailed metrics.', icon: DirectionsRunIcon, color: '#10B981', bg: '#ECFDF5' },
              { title: 'Understand Your Progress', desc: 'View workout duration, calories burned, activity history, and useful summaries.', icon: InsightsIcon, color: '#3B82F6', bg: '#EFF6FF' },
              { title: 'Get AI Recommendations', desc: 'Receive personalized analysis, improvements, suggestions, and safety guidance.', icon: AutoAwesomeIcon, color: '#8B5CF6', bg: '#F5F3FF' },
              { title: 'Stay Consistent', desc: 'Use your activity history to understand your fitness habits and maintain consistency.', icon: UpdateIcon, color: '#F59E0B', bg: '#FFFBEB' },
            ].map((feature, idx) => (
              <Grid item xs={12} sm={6} md={3} key={idx}>
                <Box sx={{ p: 3, height: '100%', borderRadius: '16px', border: '1px solid #F1F5F9', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05)' } }}>
                  <Box sx={{ width: 48, height: 48, borderRadius: '12px', bgcolor: feature.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
                    <feature.icon sx={{ color: feature.color }} />
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: '#1E293B', mb: 1, fontSize: '1.1rem' }}>
                    {feature.title}
                  </Typography>
                  <Typography sx={{ color: '#64748B', lineHeight: 1.5, fontSize: '0.95rem' }}>
                    {feature.desc}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* HOW IT WORKS */}
      <Box id="how-it-works" sx={{ py: 10, bgcolor: '#F8FAFC' }}>
        <Container maxWidth="lg">
          <Typography variant="h2" sx={{ textAlign: 'center', fontSize: { xs: '2rem', md: '2.5rem' }, fontWeight: 700, color: '#0F172A', mb: 8 }}>
            How It Works
          </Typography>
          <Grid container spacing={4} sx={{ position: 'relative' }}>
            {/* Simple connector line for desktop */}
            <Box sx={{ display: { xs: 'none', md: 'block' }, position: 'absolute', top: 50, left: '10%', right: '10%', height: 2, bgcolor: '#E2E8F0', zIndex: 0 }} />
            
            {[
              { step: '1', title: 'Track', desc: 'Log your workout and activity details.' },
              { step: '2', title: 'Analyze', desc: 'FitTrack AI analyzes your activity.' },
              { step: '3', title: 'Improve', desc: 'Get personalized recommendations and actionable insights.' }
            ].map((item, idx) => (
              <Grid item xs={12} md={4} key={idx} sx={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
                <Box sx={{ width: 64, height: 64, mx: 'auto', bgcolor: 'white', border: '2px solid #10B981', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 3, boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
                  <Typography variant="h5" sx={{ fontWeight: 700, color: '#10B981' }}>{item.step}</Typography>
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 600, color: '#1E293B', mb: 1 }}>{item.title}</Typography>
                <Typography sx={{ color: '#64748B' }}>{item.desc}</Typography>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* AI RECOMMENDATIONS SECTION */}
      <Box sx={{ py: 12, bgcolor: '#0F172A', color: 'white' }}>
        <Container maxWidth="lg">
          <Grid container spacing={6} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography variant="h3" sx={{ fontWeight: 700, mb: 3, fontSize: { xs: '2rem', md: '2.5rem' } }}>
                More than just tracking
              </Typography>
              <Typography sx={{ color: '#94A3B8', fontSize: '1.1rem', mb: 4, lineHeight: 1.6 }}>
                FitTrack AI goes beyond simple charts. Our intelligent system analyzes your workouts to provide meaningful insights that help you reach your goals safely and effectively.
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {['Activity analysis based on your metrics', 'Targeted improvement suggestions', 'Smart workout recommendations', 'Important safety guidance'].map((text, i) => (
                  <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ width: 24, height: 24, borderRadius: '50%', bgcolor: 'rgba(16, 185, 129, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#10B981' }} />
                    </Box>
                    <Typography sx={{ color: '#F1F5F9', fontWeight: 500 }}>{text}</Typography>
                  </Box>
                ))}
              </Box>
            </Grid>
            <Grid item xs={12} md={6}>
              <Box sx={{ bgcolor: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '24px', p: 4, position: 'relative', overflow: 'hidden' }}>
                <Box sx={{ position: 'absolute', top: -50, right: -50, width: 200, height: 200, borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.2) 0%, rgba(0,0,0,0) 70%)' }} />
                <AutoAwesomeIcon sx={{ color: '#818CF8', fontSize: 40, mb: 2 }} />
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>AI Insight generated</Typography>
                <Box sx={{ bgcolor: 'rgba(0,0,0,0.3)', p: 3, borderRadius: '12px' }}>
                  <Typography sx={{ color: '#CBD5E1', fontStyle: 'italic', lineHeight: 1.6 }}>
                    "Your pace was exceptionally consistent today. To improve endurance, consider adding 5 minutes to your next session while maintaining this heart rate zone. Remember to hydrate well post-workout."
                  </Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* FINAL CTA */}
      <Box sx={{ py: 10, textAlign: 'center', bgcolor: 'white' }}>
        <Container maxWidth="md">
          <Typography variant="h2" sx={{ fontSize: { xs: '2rem', md: '2.5rem' }, fontWeight: 700, color: '#0F172A', mb: 3 }}>
            Ready to understand your workouts better?
          </Typography>
          <Typography sx={{ color: '#64748B', fontSize: '1.1rem', mb: 5 }}>
            Start tracking your activities and get personalized insights with FitTrack AI.
          </Typography>
          <Button
            variant="contained"
            size="large"
            onClick={() => handleAuth(true)}
            sx={{
              py: 1.5,
              px: 6,
              fontSize: '1.1rem',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
              '&:hover': { background: 'linear-gradient(135deg, #059669 0%, #047857 100%)' }
            }}
          >
            {token ? 'Go to Dashboard' : 'Get Started'}
          </Button>
        </Container>
      </Box>

      {/* FOOTER */}
      <Box sx={{ py: 4, bgcolor: '#F8FAFC', borderTop: '1px solid #E2E8F0', mt: 'auto' }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'center', md: 'flex-start' }, gap: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', color: '#10B981' }}>
              <FitnessCenterIcon sx={{ mr: 1 }} />
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#1E293B' }}>FitTrack AI</Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap', justifyContent: 'center' }}>
              {navItems.map((item) => (
                <Typography key={item.label} onClick={() => handleScroll(item.id)} sx={{ color: '#64748B', fontSize: '0.9rem', cursor: 'pointer', '&:hover': { color: '#10B981' } }}>
                  {item.label}
                </Typography>
              ))}
              {!token && (
                <Typography onClick={() => handleAuth(false)} sx={{ color: '#64748B', fontSize: '0.9rem', cursor: 'pointer', '&:hover': { color: '#10B981' } }}>
                  Sign In
                </Typography>
              )}
            </Box>
          </Box>
          <Typography sx={{ textAlign: { xs: 'center', md: 'left' }, color: '#94A3B8', fontSize: '0.85rem', mt: 3 }}>
            &copy; {new Date().getFullYear()} FitTrack AI. All rights reserved.
          </Typography>
        </Container>
      </Box>
    </Box>
  );
};

export default LandingPage;
