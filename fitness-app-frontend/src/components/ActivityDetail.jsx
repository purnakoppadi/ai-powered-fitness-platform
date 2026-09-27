import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  Typography,
} from '@mui/material';
import TimerIcon from '@mui/icons-material/Timer';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import PsychologyIcon from '@mui/icons-material/Psychology';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import ShieldIcon from '@mui/icons-material/Shield';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import DirectionsRunIcon from '@mui/icons-material/DirectionsRun';
import DirectionsWalkIcon from '@mui/icons-material/DirectionsWalk';
import DirectionsBikeIcon from '@mui/icons-material/DirectionsBike';
import { getActivityDetail, getRecommendation } from '../services/api';

// Redesigned ActivityDetail — same API calls (getActivityDetail + getRecommendation),
// same data handling, much better visual presentation.

const activityIcons = {
  RUNNING: DirectionsRunIcon,
  WALKING: DirectionsWalkIcon,
  CYCLING: DirectionsBikeIcon,
};

const activityColors = {
  RUNNING: { color: '#10B981', bg: '#ECFDF5' },
  WALKING: { color: '#6366F1', bg: '#EEF2FF' },
  CYCLING: { color: '#F59E0B', bg: '#FFFBEB' },
};

const ActivityDetail = () => {
  const { id } = useParams();
  const [activity, setActivity] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        // GET /api/activities/:id
        const activityResponse = await getActivityDetail(id);
        console.log('Activity:', activityResponse.data);
        setActivity(activityResponse.data);

        // GET /api/recommendations/activity/:id
        try {
          const recommendationResponse = await getRecommendation(id);
          console.log('Recommendation:', recommendationResponse.data);
          setRecommendation(recommendationResponse.data);
        } catch (recError) {
          console.error('Failed to fetch recommendation:', recError);
          // Recommendation is optional — page still works without it
        }
      } catch (error) {
        console.error('Failed to fetch activity details:', error);
        console.error('Server response:', error.response?.data);
        setError('Failed to load activity details');
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id]);

  // Same helper as original — handles null, objects, strings
  const renderValue = (value) => {
    if (value === null || value === undefined) return '';
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
  };

  // --- Loading state ---
  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: 300,
        }}
      >
        <CircularProgress sx={{ color: '#10B981' }} />
      </Box>
    );
  }

  // --- Error state ---
  if (error || !activity) {
    return (
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <Typography color="error">
          {error || 'Activity not found'}
        </Typography>
      </Box>
    );
  }

  const Icon = activityIcons[activity.type] || DirectionsRunIcon;
  const colors = activityColors[activity.type] || activityColors.RUNNING;

  // Reusable section component for recommendation data
  // Handles both object items and plain string items (same logic as original)
  const RecommendationSection = ({
    SectionIcon,
    title,
    color,
    bgColor,
    items,
  }) => {
    if (!items || items.length === 0) return null;

    return (
      <Card sx={{ mb: 2 }}>
        <CardContent sx={{ p: 3 }}>
          {/* Section header */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: '8px',
                bgcolor: bgColor,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <SectionIcon sx={{ color, fontSize: 20 }} />
            </Box>
            <Typography sx={{ fontWeight: 600, color: '#1E293B' }}>
              {title}
            </Typography>
          </Box>

          {/* Items — same data handling as original, better layout */}
          {items.map((item, index) => (
            <Box
              key={index}
              sx={{
                p: 2,
                mb: 1,
                borderRadius: '10px',
                bgcolor: '#F8FAFC',
                '&:last-child': { mb: 0 },
              }}
            >
              {typeof item === 'object' ? (
                Object.entries(item).map(([key, value]) => (
                  <Typography
                    key={key}
                    sx={{
                      color: '#475569',
                      fontSize: '0.88rem',
                      mb: 0.5,
                      '&:last-child': { mb: 0 },
                    }}
                  >
                    <Typography
                      component="span"
                      sx={{ fontWeight: 600, color: '#1E293B' }}
                    >
                      {key}:
                    </Typography>{' '}
                    {renderValue(value)}
                  </Typography>
                ))
              ) : (
                <Typography sx={{ color: '#475569', fontSize: '0.88rem' }}>
                  {item}
                </Typography>
              )}
            </Box>
          ))}
        </CardContent>
      </Card>
    );
  };

  return (
    <Box sx={{ maxWidth: 900, mx: 'auto' }}>
      {/* ===== ACTIVITY INFO CARD ===== */}
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          {/* Header row */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
            <Box
              sx={{
                width: 52,
                height: 52,
                borderRadius: '14px',
                bgcolor: colors.bg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon sx={{ color: colors.color, fontSize: 28 }} />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography
                variant="h5"
                sx={{ fontWeight: 700, color: '#1E293B' }}
              >
                {activity.type?.charAt(0) +
                  activity.type?.slice(1).toLowerCase()}{' '}
                Workout
              </Typography>
              <Typography sx={{ color: '#94A3B8', fontSize: '0.85rem' }}>
                Activity Details
              </Typography>
            </Box>
            <Chip
              label={activity.type}
              sx={{
                bgcolor: colors.bg,
                color: colors.color,
                fontWeight: 600,
              }}
            />
          </Box>

          {/* Stats grid */}
          <Grid container spacing={2}>
            {[
              {
                StatIcon: TimerIcon,
                label: 'Duration',
                value: `${activity.duration} minutes`,
                color: '#6366F1',
                bg: '#EEF2FF',
              },
              {
                StatIcon: LocalFireDepartmentIcon,
                label: 'Calories Burned',
                value: `${activity.caloriesBurned} cal`,
                color: '#F59E0B',
                bg: '#FFFBEB',
              },
              {
                StatIcon: CalendarTodayIcon,
                label: 'Date',
                value: activity.createdAt
                  ? new Date(activity.createdAt).toLocaleDateString('en-US', {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })
                  : '—',
                color: '#EC4899',
                bg: '#FDF2F8',
              },
            ].map((stat) => (
              <Grid item xs={12} sm={4} key={stat.label}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: '12px',
                    bgcolor: '#F8FAFC',
                    textAlign: 'center',
                  }}
                >
                  <stat.StatIcon
                    sx={{ color: stat.color, fontSize: 24, mb: 1 }}
                  />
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
                    sx={{ color: '#1E293B', fontWeight: 600, fontSize: '1rem' }}
                  >
                    {stat.value}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>

      {/* ===== AI RECOMMENDATION ===== */}
      {recommendation && (
        <Box>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              mb: 2,
            }}
          >
            <PsychologyIcon sx={{ color: '#6366F1' }} />
            <Typography
              variant="h6"
              sx={{ fontWeight: 600, color: '#1E293B' }}
            >
              AI Recommendation
            </Typography>
          </Box>

          {/* Analysis section */}
          {recommendation.analysis && (
            <Card sx={{ mb: 2 }}>
              <CardContent sx={{ p: 3 }}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    mb: 2,
                  }}
                >
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: '8px',
                      bgcolor: '#EEF2FF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <AnalyticsIcon sx={{ color: '#6366F1', fontSize: 20 }} />
                  </Box>
                  <Typography sx={{ fontWeight: 600, color: '#1E293B' }}>
                    Analysis
                  </Typography>
                </Box>
                <Grid container spacing={1.5}>
                  {[
                    {
                      label: 'Overall',
                      value: recommendation.analysis.overall,
                    },
                    {
                      label: 'Calories Burned',
                      value: recommendation.analysis.caloriesBurned,
                    },
                    {
                      label: 'Heart Rate',
                      value: recommendation.analysis.heartRate,
                    },
                    {
                      label: 'Pace',
                      value: recommendation.analysis.pace,
                    },
                  ]
                    .filter((item) => renderValue(item.value))
                    .map((item) => (
                      <Grid item xs={12} sm={6} key={item.label}>
                        <Box
                          sx={{
                            p: 2,
                            borderRadius: '10px',
                            bgcolor: '#F8FAFC',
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
                            {item.label}
                          </Typography>
                          <Typography
                            sx={{ color: '#1E293B', fontSize: '0.88rem' }}
                          >
                            {renderValue(item.value)}
                          </Typography>
                        </Box>
                      </Grid>
                    ))}
                </Grid>
              </CardContent>
            </Card>
          )}

          {/* Improvements section */}
          <RecommendationSection
            SectionIcon={TrendingUpIcon}
            title="Improvements"
            color="#10B981"
            bgColor="#ECFDF5"
            items={recommendation.improvements}
          />

          {/* Suggestions section */}
          <RecommendationSection
            SectionIcon={LightbulbIcon}
            title="Suggestions"
            color="#F59E0B"
            bgColor="#FFFBEB"
            items={recommendation.suggestions}
          />

          {/* Safety Guidelines section */}
          <RecommendationSection
            SectionIcon={ShieldIcon}
            title="Safety Guidelines"
            color="#EF4444"
            bgColor="#FEF2F2"
            items={recommendation.safety}
          />
        </Box>
      )}
    </Box>
  );
};

export default ActivityDetail;