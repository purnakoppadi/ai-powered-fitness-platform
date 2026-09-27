import { Box, Button, Typography, Container, Card, CardContent } from '@mui/material';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate, useLocation } from 'react-router';

// The Authentication Page framing the Keycloak login
const LoginPage = ({ onLogin }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const isRegister = queryParams.get('mode') === 'register';

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: '#F8FAFC',
      }}
    >
      {/* Simple Header */}
      <Box sx={{ p: 3, display: 'flex', alignItems: 'center' }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/')}
          sx={{
            color: '#64748B',
            textTransform: 'none',
            '&:hover': { bgcolor: 'transparent', color: '#1E293B' },
          }}
        >
          Return to home
        </Button>
      </Box>

      {/* Main Content */}
      <Container maxWidth="sm" sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', pb: 10 }}>
        <Card
          elevation={0}
          sx={{
            width: '100%',
            borderRadius: '24px',
            boxShadow: '0 20px 40px -15px rgba(0,0,0,0.05)',
            border: '1px solid #E2E8F0',
            overflow: 'visible',
          }}
        >
          <CardContent sx={{ p: { xs: 4, sm: 6 }, textAlign: 'center' }}>
            {/* Logo */}
            <Box
              sx={{
                width: 64,
                height: 64,
                borderRadius: '16px',
                background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 4,
                boxShadow: '0 10px 20px rgba(16,185,129,0.2)',
              }}
            >
              <FitnessCenterIcon sx={{ color: '#fff', fontSize: 32 }} />
            </Box>

            <Typography
              variant="h4"
              sx={{
                fontWeight: 800,
                color: '#1E293B',
                mb: 1.5,
                letterSpacing: '-0.02em',
              }}
            >
              {isRegister ? 'Create your account' : 'Sign in to FitTrack AI'}
            </Typography>

            <Typography
              sx={{
                color: '#64748B',
                fontSize: '1rem',
                mb: 5,
                maxWidth: '300px',
                mx: 'auto',
                lineHeight: 1.5,
              }}
            >
              {isRegister 
                ? 'Join FitTrack AI to start tracking your workouts and get personalized AI recommendations.' 
                : 'Access your personalized dashboard, track workouts, and view AI recommendations.'}
            </Typography>

            <Button
              variant="contained"
              size="large"
              fullWidth
              onClick={() => onLogin(isRegister)}
              sx={{
                py: 1.8,
                fontSize: '1.05rem',
                fontWeight: 600,
                borderRadius: '12px',
                background: '#1E293B',
                color: '#fff',
                textTransform: 'none',
                boxShadow: '0 4px 14px 0 rgba(30, 41, 59, 0.39)',
                '&:hover': {
                  background: '#0F172A',
                  boxShadow: '0 6px 20px rgba(30, 41, 59, 0.4)',
                },
              }}
            >
              {isRegister ? 'Continue to Registration' : 'Continue with Keycloak'}
            </Button>

            <Typography sx={{ color: '#94A3B8', fontSize: '0.85rem', mt: 4 }}>
              Secure authentication powered by OAuth 2.0
            </Typography>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};

export default LoginPage;
