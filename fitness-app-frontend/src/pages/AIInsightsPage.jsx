import { useEffect, useState } from 'react';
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
import PsychologyIcon from '@mui/icons-material/Psychology';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import DirectionsRunIcon from '@mui/icons-material/DirectionsRun';
import DirectionsWalkIcon from '@mui/icons-material/DirectionsWalk';
import DirectionsBikeIcon from '@mui/icons-material/DirectionsBike';
import { getActivities, getRecommendation } from '../services/api';

// AI Insights page — uses existing API endpoints only:
//   GET /api/activities
//   GET /api/recommendations/activity/:id
//
// Summary stats are computed from real activity data.
// The "latest recommendation" is fetched for the most recent activity.

const activityIcons = {
  RUNNING: DirectionsRunIcon,
  WALKING: DirectionsWalkIcon,
  CYCLING: DirectionsBikeIcon,
};

const AIInsightsPage = () => {
  const navigate = useNavigate();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [latestRecommendation, setLatestRecommendation] = useState(null);
  const [recLoading, setRecLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await getActivities();
        const acts = response.data;
        setActivities(acts);

        // Fetch AI recommendation for the most recent activity
        if (acts.length > 0) {
          const sorted = [...acts].sort(
            (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
          );
          setRecLoading(true);
          try {
            const recResponse = await getRecommendation(sorted[0].id);
            setLatestRecommendation({
              activity: sorted[0],
              recommendation: recResponse.data,
            });
          } catch (recErr) {
            console.error('Failed to fetch recommendation:', recErr);
            // Not critical — page still works without this
          } finally {
            setRecLoading(false);
          }
        }
      } catch (err) {
        console.error('Failed to fetch activities:', err);
        setError('Failed to load AI insights');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: 400,
        }}
      >
        <CircularProgress sx={{ color: '#10B981' }} />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

  // ========== COMPUTE INSIGHTS FROM REAL DATA ==========
  const typeBreakdown = activities.reduce((acc, a) => {
    acc[a.type] = (acc[a.type] || 0) + 1;
    return acc;
  }, {});

  const avgDuration =
    activities.length > 0
      ? Math.round(
          activities.reduce((sum, a) => sum + (Number(a.duration) || 0), 0) /
            activities.length
        )
      : 0;

  const avgCalories =
    activities.length > 0
      ? Math.round(
          activities.reduce(
            (sum, a) => sum + (Number(a.caloriesBurned) || 0),
            0
          ) / activities.length
        )
      : 0;

  const mostCommonType = Object.entries(typeBreakdown).sort(
    ([, a], [, b]) => b - a
  )[0];

  const renderValue = (value) => {
    if (value === null || value === undefined) return '';
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography
          variant="h4"
          sx={{ fontWeight: 700, color: '#1E293B', mb: 0.5 }}
        >
          AI Insights
        </Typography>
        <Typography sx={{ color: '#64748B' }}>
          Smart analysis of your fitness data
        </Typography>
      </Box>

      {/* Empty state */}
      {activities.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 8 }}>
            <PsychologyIcon sx={{ fontSize: 48, color: '#CBD5E1', mb: 2 }} />
            <Typography sx={{ color: '#94A3B8', mb: 2 }}>
              No data available yet. Start logging activities to get AI-powered
              insights.
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate('/activities')}
              sx={{
                background:
                  'linear-gradient(135deg, #10B981 0%, #059669 100%)',
              }}
            >
              Go to Activities
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Summary stat cards — computed from real data */}
          <Grid container spacing={2.5} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={4}>
              <Card>
                <CardContent sx={{ p: 2.5 }}>
                  <Typography
                    sx={{
                      color: '#94A3B8',
                      fontSize: '0.8rem',
                      fontWeight: 500,
                      mb: 1,
                    }}
                  >
                    Most Common Activity
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    {mostCommonType &&
                      (() => {
                        const Icon =
                          activityIcons[mostCommonType[0]] || DirectionsRunIcon;
                        return (
                          <Icon sx={{ color: '#10B981', fontSize: 28 }} />
                        );
                      })()}
                    <Box>
                      <Typography
                        sx={{
                          fontWeight: 700,
                          color: '#1E293B',
                          fontSize: '1.1rem',
                        }}
                      >
                        {mostCommonType ? mostCommonType[0] : '—'}
                      </Typography>
                      <Typography
                        sx={{ color: '#94A3B8', fontSize: '0.78rem' }}
                      >
                        {mostCommonType
                          ? `${mostCommonType[1]} session${mostCommonType[1] !== 1 ? 's' : ''}`
                          : ''}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={6} sm={4}>
              <Card>
                <CardContent sx={{ p: 2.5 }}>
                  <Typography
                    sx={{
                      color: '#94A3B8',
                      fontSize: '0.8rem',
                      fontWeight: 500,
                      mb: 1,
                    }}
                  >
                    Avg. Duration
                  </Typography>
                  <Typography
                    sx={{ fontWeight: 700, color: '#1E293B', fontSize: '1.5rem' }}
                  >
                    {avgDuration}{' '}
                    <Typography
                      component="span"
                      sx={{ fontSize: '0.85rem', color: '#94A3B8' }}
                    >
                      min
                    </Typography>
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={6} sm={4}>
              <Card>
                <CardContent sx={{ p: 2.5 }}>
                  <Typography
                    sx={{
                      color: '#94A3B8',
                      fontSize: '0.8rem',
                      fontWeight: 500,
                      mb: 1,
                    }}
                  >
                    Avg. Calories Burned
                  </Typography>
                  <Typography
                    sx={{ fontWeight: 700, color: '#1E293B', fontSize: '1.5rem' }}
                  >
                    {avgCalories}{' '}
                    <Typography
                      component="span"
                      sx={{ fontSize: '0.85rem', color: '#94A3B8' }}
                    >
                      cal
                    </Typography>
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Activity type distribution — computed from real data */}
          <Card sx={{ mb: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography sx={{ fontWeight: 600, color: '#1E293B', mb: 2 }}>
                Activity Distribution
              </Typography>
              <Grid container spacing={2}>
                {Object.entries(typeBreakdown).map(([type, count]) => {
                  const Icon = activityIcons[type] || DirectionsRunIcon;
                  const percentage = Math.round(
                    (count / activities.length) * 100
                  );
                  return (
                    <Grid item xs={12} sm={4} key={type}>
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 2,
                          p: 2,
                          borderRadius: '12px',
                          bgcolor: '#F8FAFC',
                        }}
                      >
                        <Icon sx={{ color: '#10B981', fontSize: 24 }} />
                        <Box sx={{ flex: 1 }}>
                          <Typography
                            sx={{
                              fontWeight: 500,
                              color: '#1E293B',
                              fontSize: '0.9rem',
                            }}
                          >
                            {type}
                          </Typography>
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1,
                            }}
                          >
                            <Box
                              sx={{
                                flex: 1,
                                height: 6,
                                borderRadius: 3,
                                bgcolor: '#E2E8F0',
                                overflow: 'hidden',
                              }}
                            >
                              <Box
                                sx={{
                                  width: `${percentage}%`,
                                  height: '100%',
                                  bgcolor: '#10B981',
                                  borderRadius: 3,
                                  transition: 'width 0.5s ease',
                                }}
                              />
                            </Box>
                            <Typography
                              sx={{
                                color: '#64748B',
                                fontSize: '0.78rem',
                                fontWeight: 500,
                                minWidth: 35,
                              }}
                            >
                              {percentage}%
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                    </Grid>
                  );
                })}
              </Grid>
            </CardContent>
          </Card>

          {/* Latest AI recommendation (fetched from real API) */}
          {recLoading ? (
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 4 }}>
                <CircularProgress size={24} sx={{ color: '#10B981' }} />
                <Typography sx={{ color: '#94A3B8', mt: 1 }}>
                  Loading AI recommendation...
                </Typography>
              </CardContent>
            </Card>
          ) : latestRecommendation ? (
            <Card>
              <CardContent sx={{ p: 3 }}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    mb: 2,
                  }}
                >
                  <PsychologyIcon sx={{ color: '#6366F1' }} />
                  <Typography sx={{ fontWeight: 600, color: '#1E293B' }}>
                    Latest AI Recommendation
                  </Typography>
                  <Chip
                    label={latestRecommendation.activity.type}
                    size="small"
                    sx={{
                      bgcolor: '#EEF2FF',
                      color: '#6366F1',
                      fontWeight: 600,
                      fontSize: '0.72rem',
                    }}
                  />
                </Box>

                {latestRecommendation.recommendation.analysis && (
                  <Box
                    sx={{
                      mb: 2,
                      p: 2,
                      bgcolor: '#F8FAFC',
                      borderRadius: '10px',
                    }}
                  >
                    <Typography
                      sx={{
                        fontWeight: 500,
                        color: '#1E293B',
                        mb: 1,
                        fontSize: '0.9rem',
                      }}
                    >
                      Analysis
                    </Typography>
                    <Typography sx={{ color: '#64748B', fontSize: '0.85rem' }}>
                      {renderValue(
                        latestRecommendation.recommendation.analysis.overall
                      )}
                    </Typography>
                  </Box>
                )}

                <Button
                  endIcon={<ArrowForwardIcon />}
                  onClick={() =>
                    navigate(
                      `/activities/${latestRecommendation.activity.id}`
                    )
                  }
                  sx={{ color: '#10B981' }}
                >
                  View Full Recommendation
                </Button>
              </CardContent>
            </Card>
          ) : null}

          {/* Quick links to view AI analysis per activity */}
          <Card sx={{ mt: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography sx={{ fontWeight: 600, color: '#1E293B', mb: 2 }}>
                Get AI Analysis for Any Activity
              </Typography>
              {[...activities]
                .sort(
                  (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
                )
                .slice(0, 5)
                .map((activity) => (
                  <Box
                    key={activity.id}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      py: 1.5,
                      borderBottom: '1px solid #F1F5F9',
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
                        {activity.type} — {activity.duration} min
                      </Typography>
                      <Typography
                        sx={{ color: '#94A3B8', fontSize: '0.78rem' }}
                      >
                        {activity.createdAt
                          ? new Date(activity.createdAt).toLocaleDateString()
                          : '—'}
                      </Typography>
                    </Box>
                    <Button
                      size="small"
                      endIcon={
                        <ArrowForwardIcon sx={{ fontSize: '16px !important' }} />
                      }
                      onClick={() =>
                        navigate(`/activities/${activity.id}`)
                      }
                      sx={{ color: '#6366F1', fontSize: '0.8rem' }}
                    >
                      View AI Analysis
                    </Button>
                  </Box>
                ))}
            </CardContent>
          </Card>
        </>
      )}
    </Box>
  );
};

export default AIInsightsPage;
