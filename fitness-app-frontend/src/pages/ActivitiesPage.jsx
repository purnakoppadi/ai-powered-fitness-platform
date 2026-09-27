import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Snackbar,
  TextField,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import DirectionsRunIcon from '@mui/icons-material/DirectionsRun';
import DirectionsWalkIcon from '@mui/icons-material/DirectionsWalk';
import DirectionsBikeIcon from '@mui/icons-material/DirectionsBike';
import { getActivities } from '../services/api';
import ActivityForm from '../components/ActivityForm';

// Maps activity type to an icon component
const activityIcons = {
  RUNNING: DirectionsRunIcon,
  WALKING: DirectionsWalkIcon,
  CYCLING: DirectionsBikeIcon,
};

// Maps activity type to a color pair
const activityColors = {
  RUNNING: { color: '#10B981', bg: '#ECFDF5' },
  WALKING: { color: '#6366F1', bg: '#EEF2FF' },
  CYCLING: { color: '#F59E0B', bg: '#FFFBEB' },
};

const ActivitiesPage = () => {
  const navigate = useNavigate();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters (client-side, applied to existing API data)
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('newest');

  // Add-activity dialog
  const [formOpen, setFormOpen] = useState(false);

  // Toast notification
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  const fetchActivities = async () => {
    try {
      setLoading(true);
      const response = await getActivities();
      setActivities(response.data);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch activities:', err);
      setError('Failed to load activities');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  // Called by ActivityForm after a successful POST
  const handleActivityAdded = () => {
    setFormOpen(false);
    setSnackbar({
      open: true,
      message: 'Activity added successfully!',
      severity: 'success',
    });
    fetchActivities(); // Re-fetch the list (no page reload)
  };

  // ========== CLIENT-SIDE FILTER + SORT ==========
  let filtered = [...activities];

  if (typeFilter !== 'ALL') {
    filtered = filtered.filter((a) => a.type === typeFilter);
  }

  if (search.trim()) {
    const q = search.toLowerCase();
    filtered = filtered.filter(
      (a) =>
        a.type?.toLowerCase().includes(q) ||
        String(a.duration).includes(q) ||
        String(a.caloriesBurned).includes(q)
    );
  }

  filtered.sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return new Date(b.createdAt) - new Date(a.createdAt);
      case 'oldest':
        return new Date(a.createdAt) - new Date(b.createdAt);
      case 'calories':
        return (b.caloriesBurned || 0) - (a.caloriesBurned || 0);
      case 'duration':
        return (b.duration || 0) - (a.duration || 0);
      default:
        return 0;
    }
  });

  return (
    <Box>
      {/* Page header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 3,
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Box>
          <Typography
            variant="h4"
            sx={{ fontWeight: 700, color: '#1E293B' }}
          >
            Activities
          </Typography>
          <Typography sx={{ color: '#64748B', mt: 0.5 }}>
            {activities.length} total workout
            {activities.length !== 1 ? 's' : ''} logged
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setFormOpen(true)}
          sx={{
            background:
              'linear-gradient(135deg, #10B981 0%, #059669 100%)',
            '&:hover': {
              background:
                'linear-gradient(135deg, #059669 0%, #047857 100%)',
            },
          }}
        >
          Add Activity
        </Button>
      </Box>

      {/* Filter bar */}
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search activities..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: '#94A3B8', fontSize: 20 }} />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={6} sm={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Type</InputLabel>
                <Select
                  value={typeFilter}
                  label="Type"
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  <MenuItem value="ALL">All Types</MenuItem>
                  <MenuItem value="RUNNING">Running</MenuItem>
                  <MenuItem value="WALKING">Walking</MenuItem>
                  <MenuItem value="CYCLING">Cycling</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} sm={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Sort By</InputLabel>
                <Select
                  value={sortBy}
                  label="Sort By"
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <MenuItem value="newest">Newest First</MenuItem>
                  <MenuItem value="oldest">Oldest First</MenuItem>
                  <MenuItem value="calories">Most Calories</MenuItem>
                  <MenuItem value="duration">Longest Duration</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Activity cards grid */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress sx={{ color: '#10B981' }} />
        </Box>
      ) : error ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography color="error" sx={{ mb: 1 }}>
            {error}
          </Typography>
          <Typography sx={{ color: '#94A3B8', fontSize: '0.85rem' }}>
            Make sure the backend is running on localhost:8080
          </Typography>
        </Box>
      ) : filtered.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography sx={{ color: '#94A3B8', mb: 1 }}>
            {activities.length === 0
              ? 'No activities yet'
              : 'No matching activities'}
          </Typography>
          {activities.length === 0 && (
            <Button
              onClick={() => setFormOpen(true)}
              sx={{ color: '#10B981' }}
            >
              Add your first activity
            </Button>
          )}
        </Box>
      ) : (
        <Grid container spacing={2}>
          {filtered.map((activity) => {
            const Icon = activityIcons[activity.type] || DirectionsRunIcon;
            const colors =
              activityColors[activity.type] || activityColors.RUNNING;

            return (
              <Grid item xs={12} sm={6} md={4} key={activity.id}>
                <Card
                  sx={{
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
                    },
                  }}
                  onClick={() => navigate(`/activities/${activity.id}`)}
                >
                  <CardContent sx={{ p: 2.5 }}>
                    {/* Icon + type badge */}
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        mb: 2,
                      }}
                    >
                      <Box
                        sx={{
                          width: 40,
                          height: 40,
                          borderRadius: '10px',
                          bgcolor: colors.bg,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Icon sx={{ color: colors.color, fontSize: 22 }} />
                      </Box>
                      <Chip
                        label={activity.type}
                        size="small"
                        sx={{
                          bgcolor: colors.bg,
                          color: colors.color,
                          fontWeight: 600,
                          fontSize: '0.72rem',
                          height: 24,
                        }}
                      />
                    </Box>

                    {/* Title */}
                    <Typography
                      sx={{ fontWeight: 600, color: '#1E293B', mb: 1.5 }}
                    >
                      {activity.type?.charAt(0) +
                        activity.type?.slice(1).toLowerCase()}{' '}
                      Workout
                    </Typography>

                    {/* Duration + Calories */}
                    <Box sx={{ display: 'flex', gap: 3, mb: 1.5 }}>
                      <Box>
                        <Typography
                          sx={{
                            color: '#94A3B8',
                            fontSize: '0.72rem',
                            fontWeight: 500,
                          }}
                        >
                          Duration
                        </Typography>
                        <Typography
                          sx={{
                            color: '#1E293B',
                            fontWeight: 600,
                            fontSize: '0.9rem',
                          }}
                        >
                          {activity.duration} min
                        </Typography>
                      </Box>
                      <Box>
                        <Typography
                          sx={{
                            color: '#94A3B8',
                            fontSize: '0.72rem',
                            fontWeight: 500,
                          }}
                        >
                          Calories
                        </Typography>
                        <Typography
                          sx={{
                            color: '#1E293B',
                            fontWeight: 600,
                            fontSize: '0.9rem',
                          }}
                        >
                          {activity.caloriesBurned} cal
                        </Typography>
                      </Box>
                    </Box>

                    {/* Date */}
                    <Typography sx={{ color: '#94A3B8', fontSize: '0.78rem' }}>
                      {activity.createdAt
                        ? new Date(activity.createdAt).toLocaleDateString(
                            'en-US',
                            {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            }
                          )
                        : '—'}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Add Activity dialog — uses the existing ActivityForm component */}
      <Dialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: '16px' } }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            pb: 1,
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Add New Activity
          </Typography>
          <IconButton onClick={() => setFormOpen(false)} size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <ActivityForm onActivitiesAdded={handleActivityAdded} />
        </DialogContent>
      </Dialog>

      {/* Success / error toast */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          sx={{ borderRadius: '10px' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ActivitiesPage;
