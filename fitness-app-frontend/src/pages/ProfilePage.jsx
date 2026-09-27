import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  Avatar,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  Typography,
} from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import BadgeIcon from '@mui/icons-material/Badge';
import EmailIcon from '@mui/icons-material/Email';
import { getActivities } from '../services/api';

// Profile page — shows user information from the Keycloak token (Redux state)
// and fitness stats computed from real activity data.

const ProfilePage = () => {
  const user = useSelector((state) => state.auth.user);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await getActivities();
        setActivities(response.data);
      } catch (err) {
        console.error('Failed to fetch activities:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Extract user info from whatever fields the token provides
  const displayName =
    user?.preferred_username || user?.name || user?.email || 'User';
  const email = user?.email || '—';
  const fullName = user?.name
    ? user.name
    : user?.given_name
      ? `${user.given_name} ${user.family_name || ''}`.trim()
      : '—';
  const initials = displayName.slice(0, 2).toUpperCase();

  // Compute real fitness stats
  const totalWorkouts = activities.length;
  const totalCalories = activities.reduce(
    (sum, a) => sum + (Number(a.caloriesBurned) || 0),
    0
  );
  const totalDuration = activities.reduce(
    (sum, a) => sum + (Number(a.duration) || 0),
    0
  );
  const activityTypes = [
    ...new Set(activities.map((a) => a.type).filter(Boolean)),
  ];

  // Account info rows — rendered from token data
  const accountInfo = [
    { Icon: PersonIcon, label: 'Username', value: user?.preferred_username || '—' },
    { Icon: BadgeIcon, label: 'Full Name', value: fullName },
    { Icon: EmailIcon, label: 'Email', value: email },
  ];

  // Fitness summary stats — computed from real data
  const fitnessStats = [
    { label: 'Total Workouts', value: totalWorkouts },
    { label: 'Total Calories', value: `${totalCalories.toLocaleString()} cal` },
    { label: 'Total Duration', value: `${totalDuration} min` },
    { label: 'Activity Types', value: activityTypes.length },
  ];

  return (
    <Box>
      <Typography
        variant="h4"
        sx={{ fontWeight: 700, color: '#1E293B', mb: 3 }}
      >
        Profile
      </Typography>

      <Grid container spacing={3}>
        {/* Left column — avatar + basic info */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent sx={{ p: 3, textAlign: 'center' }}>
              <Avatar
                sx={{
                  width: 80,
                  height: 80,
                  mx: 'auto',
                  mb: 2,
                  bgcolor: '#10B981',
                  fontSize: '1.5rem',
                  fontWeight: 700,
                }}
              >
                {initials}
              </Avatar>
              <Typography
                sx={{
                  fontWeight: 600,
                  color: '#1E293B',
                  fontSize: '1.2rem',
                }}
              >
                {displayName}
              </Typography>
              <Typography
                sx={{ color: '#64748B', fontSize: '0.85rem', mb: 2 }}
              >
                {email}
              </Typography>
              <Chip
                label="Active"
                size="small"
                sx={{
                  bgcolor: '#ECFDF5',
                  color: '#10B981',
                  fontWeight: 600,
                }}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Right column — details + fitness summary */}
        <Grid item xs={12} md={8}>
          {/* Account information */}
          <Card sx={{ mb: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography sx={{ fontWeight: 600, color: '#1E293B', mb: 2 }}>
                Account Information
              </Typography>

              {accountInfo.map((item) => (
                <Box
                  key={item.label}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    py: 1.5,
                    borderBottom: '1px solid #F1F5F9',
                    '&:last-child': { borderBottom: 'none' },
                  }}
                >
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: '8px',
                      bgcolor: '#F1F5F9',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mr: 2,
                    }}
                  >
                    <item.Icon sx={{ color: '#64748B', fontSize: 18 }} />
                  </Box>
                  <Box>
                    <Typography
                      sx={{
                        color: '#94A3B8',
                        fontSize: '0.75rem',
                        fontWeight: 500,
                      }}
                    >
                      {item.label}
                    </Typography>
                    <Typography
                      sx={{
                        color: '#1E293B',
                        fontWeight: 500,
                        fontSize: '0.9rem',
                      }}
                    >
                      {item.value}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </CardContent>
          </Card>

          {/* Fitness summary — from real data */}
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography sx={{ fontWeight: 600, color: '#1E293B', mb: 2 }}>
                Fitness Summary
              </Typography>
              {loading ? (
                <Box sx={{ textAlign: 'center', py: 3 }}>
                  <CircularProgress size={24} sx={{ color: '#10B981' }} />
                </Box>
              ) : (
                <Grid container spacing={2}>
                  {fitnessStats.map((stat) => (
                    <Grid item xs={6} key={stat.label}>
                      <Box
                        sx={{
                          p: 2,
                          borderRadius: '10px',
                          bgcolor: '#F8FAFC',
                          textAlign: 'center',
                        }}
                      >
                        <Typography
                          sx={{
                            color: '#94A3B8',
                            fontSize: '0.75rem',
                            fontWeight: 500,
                            mb: 0.5,
                          }}
                        >
                          {stat.label}
                        </Typography>
                        <Typography
                          sx={{
                            color: '#1E293B',
                            fontWeight: 700,
                            fontSize: '1.2rem',
                          }}
                        >
                          {stat.value}
                        </Typography>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ProfilePage;
