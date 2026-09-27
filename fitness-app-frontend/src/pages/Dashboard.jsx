import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  Typography,
} from '@mui/material';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import TimerIcon from '@mui/icons-material/Timer';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { getActivities } from '../services/api';

// Dashboard page — all numbers are computed from the real GET /api/activities response.
// Nothing is hardcoded.

const Dashboard = () => {
  const user = useSelector((state) => state.auth.user);
  const navigate = useNavigate();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const response = await getActivities();
        setActivities(response.data);
      } catch (err) {
        console.error('Failed to fetch activities:', err);
        setError('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchActivities();
  }, []);

  // --- Loading state ---
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress sx={{ color: '#10B981' }} />
      </Box>
    );
  }

  // --- Error state ---
  if (error) {
    return (
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <Typography color="error" sx={{ mb: 1 }}>{error}</Typography>
        <Typography sx={{ color: '#94A3B8', fontSize: '0.85rem' }}>
          Make sure the backend is running on localhost:8080
        </Typography>
      </Box>
    );
  }

  // ========== COMPUTE REAL STATS ==========
  const totalWorkouts = activities.length;
  const totalCalories = activities.reduce(
    (sum, a) => sum + (Number(a.caloriesBurned) || 0),
    0
  );
  const totalDuration = activities.reduce(
    (sum, a) => sum + (Number(a.duration) || 0),
    0
  );
  const avgCaloriesPerWorkout =
    totalWorkouts > 0 ? Math.round(totalCalories / totalWorkouts) : 0;

  // ========== WEEKLY CHART DATA ==========
  // Group activities by day for the last 7 days
  const today = new Date();
  const weekData = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const dayStr = date.toLocaleDateString('en-US', { weekday: 'short' });
    const dateStr = date.toISOString().split('T')[0];

    const dayActivities = activities.filter((a) => {
      if (!a.createdAt) return false;
      const actDate = new Date(a.createdAt).toISOString().split('T')[0];
      return actDate === dateStr;
    });

    weekData.push({
      day: dayStr,
      workouts: dayActivities.length,
      calories: dayActivities.reduce(
        (sum, a) => sum + (Number(a.caloriesBurned) || 0),
        0
      ),
    });
  }

  // ========== RECENT ACTIVITIES ==========
  const recentActivities = [...activities]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const displayName =
    user?.preferred_username || user?.given_name || user?.name || 'there';

  // Stat card definitions — all values from real data
  const statCards = [
    {
      label: 'Total Workouts',
      value: totalWorkouts,
      Icon: FitnessCenterIcon,
      color: '#10B981',
      bg: '#ECFDF5',
    },
    {
      label: 'Calories Burned',
      value: totalCalories.toLocaleString(),
      Icon: LocalFireDepartmentIcon,
      color: '#F59E0B',
      bg: '#FFFBEB',
    },
    {
      label: 'Total Minutes',
      value: totalDuration.toLocaleString(),
      Icon: TimerIcon,
      color: '#6366F1',
      bg: '#EEF2FF',
    },
    {
      label: 'Avg per Workout',
      value: avgCaloriesPerWorkout,
      suffix: ' cal',
      Icon: TrendingUpIcon,
      color: '#EC4899',
      bg: '#FDF2F8',
    },
  ];

  return (
    <Box>
      {/* Welcome header */}
      <Box sx={{ mb: 4 }}>
        <Typography
          variant="h4"
          sx={{ fontWeight: 700, color: '#1E293B', mb: 0.5 }}
        >
          Welcome back, {displayName} 👋
        </Typography>
        <Typography sx={{ color: '#64748B' }}>
          {totalWorkouts > 0
            ? "Here's your fitness overview"
            : 'Start tracking your workouts to see your stats'}
        </Typography>
      </Box>

      {/* Stat cards */}
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        {statCards.map((stat) => (
          <Grid item xs={6} md={3} key={stat.label}>
            <Card sx={{ height: '100%' }}>
              <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                <Box
                  sx={{
                    width: 42,
                    height: 42,
                    borderRadius: '10px',
                    bgcolor: stat.bg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: 2,
                  }}
                >
                  <stat.Icon sx={{ color: stat.color, fontSize: 22 }} />
                </Box>
                <Typography
                  sx={{
                    color: '#64748B',
                    fontSize: '0.8rem',
                    fontWeight: 500,
                    mb: 0.5,
                  }}
                >
                  {stat.label}
                </Typography>
                <Typography
                  sx={{
                    color: '#1E293B',
                    fontSize: '1.5rem',
                    fontWeight: 700,
                  }}
                >
                  {stat.value}
                  {stat.suffix || ''}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Weekly chart + Recent activities */}
      <Grid container spacing={2.5}>
        {/* Bar chart */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography sx={{ fontWeight: 600, color: '#1E293B', mb: 3 }}>
                Weekly Activity
              </Typography>
              {activities.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 6 }}>
                  <Typography variant="h6" sx={{ color: '#1E293B', mb: 1 }}>
                    No workouts yet
                  </Typography>
                  <Typography sx={{ color: '#64748B', mb: 3 }}>
                    Start tracking your first workout to see your progress here.
                  </Typography>
                  <Button
                    variant="contained"
                    onClick={() => navigate('/activities')}
                    sx={{
                      background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                      px: 4,
                      py: 1,
                      borderRadius: '8px',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                      }
                    }}
                  >
                    Add Activity
                  </Button>
                </Box>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={weekData} barSize={32}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#E2E8F0"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="day"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#94A3B8', fontSize: 12 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#94A3B8', fontSize: 12 }}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: 10,
                        border: '1px solid #E2E8F0',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                      }}
                    />
                    <Bar
                      dataKey="calories"
                      fill="#10B981"
                      radius={[6, 6, 0, 0]}
                      name="Calories"
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent activities list */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography sx={{ fontWeight: 600, color: '#1E293B', mb: 2 }}>
                Recent Activities
              </Typography>
              {recentActivities.length === 0 ? (
                <Typography
                  sx={{ color: '#94A3B8', textAlign: 'center', py: 4 }}
                >
                  No activities yet
                </Typography>
              ) : (
                recentActivities.map((activity) => (
                  <Box
                    key={activity.id}
                    onClick={() => navigate(`/activities/${activity.id}`)}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      py: 1.5,
                      px: 1,
                      borderRadius: '8px',
                      borderBottom: '1px solid #F1F5F9',
                      cursor: 'pointer',
                      transition: 'background-color 0.15s ease',
                      '&:hover': { bgcolor: '#F8FAFC' },
                      '&:last-child': { borderBottom: 'none' },
                    }}
                  >
                    <Box>
                      <Typography
                        sx={{
                          fontWeight: 500,
                          color: '#1E293B',
                          fontSize: '0.9rem',
                        }}
                      >
                        {activity.type}
                      </Typography>
                      <Typography
                        sx={{ color: '#94A3B8', fontSize: '0.78rem' }}
                      >
                        {activity.duration} min · {activity.caloriesBurned} cal
                      </Typography>
                    </Box>
                    <Chip
                      label={
                        activity.createdAt
                          ? new Date(activity.createdAt).toLocaleDateString()
                          : '—'
                      }
                      size="small"
                      sx={{
                        bgcolor: '#F1F5F9',
                        color: '#64748B',
                        fontSize: '0.72rem',
                        height: 24,
                      }}
                    />
                  </Box>
                ))
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
