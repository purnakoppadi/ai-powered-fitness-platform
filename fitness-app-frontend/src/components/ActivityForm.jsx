import { useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from '@mui/material';
import { addActivity } from '../services/api';

// Improved ActivityForm — same API contract (POST /api/activities),
// with added validation, loading state, and error feedback.

const ActivityForm = ({ onActivitiesAdded }) => {
  const [activity, setActivity] = useState({
    type: 'RUNNING',
    duration: '',
    caloriesBurned: '',
    additionalMetrics: {},
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // Client-side validation before submitting
  const validate = () => {
    const newErrors = {};
    if (!activity.duration || Number(activity.duration) <= 0) {
      newErrors.duration = 'Please enter a valid duration';
    }
    if (!activity.caloriesBurned || Number(activity.caloriesBurned) <= 0) {
      newErrors.caloriesBurned = 'Please enter valid calories';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      // Same API call as before — POST /api/activities
      await addActivity(activity);

      // Notify parent (ActivitiesPage) to refresh the list
      onActivitiesAdded();

      // Reset form
      setActivity({
        type: 'RUNNING',
        duration: '',
        caloriesBurned: '',
        additionalMetrics: {},
      });
      setErrors({});
    } catch (error) {
      console.error('Failed to add activity:', error);
      setErrors({
        submit:
          error.response?.data?.message ||
          'Failed to add activity. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ pt: 1 }}>
      <FormControl fullWidth sx={{ mb: 2.5 }}>
        <InputLabel>Activity Type</InputLabel>
        <Select
          value={activity.type}
          label="Activity Type"
          onChange={(e) =>
            setActivity({ ...activity, type: e.target.value })
          }
        >
          <MenuItem value="RUNNING">Running</MenuItem>
          <MenuItem value="WALKING">Walking</MenuItem>
          <MenuItem value="CYCLING">Cycling</MenuItem>
        </Select>
      </FormControl>

      <TextField
        fullWidth
        label="Duration (Minutes)"
        type="number"
        sx={{ mb: 2.5 }}
        value={activity.duration}
        onChange={(e) =>
          setActivity({ ...activity, duration: e.target.value })
        }
        error={Boolean(errors.duration)}
        helperText={errors.duration}
        inputProps={{ min: 1 }}
      />

      <TextField
        fullWidth
        label="Calories Burned"
        type="number"
        sx={{ mb: 2.5 }}
        value={activity.caloriesBurned}
        onChange={(e) =>
          setActivity({ ...activity, caloriesBurned: e.target.value })
        }
        error={Boolean(errors.caloriesBurned)}
        helperText={errors.caloriesBurned}
        inputProps={{ min: 1 }}
      />

      {/* API error message */}
      {errors.submit && (
        <Typography color="error" sx={{ mb: 2, fontSize: '0.85rem' }}>
          {errors.submit}
        </Typography>
      )}

      <Button
        type="submit"
        variant="contained"
        fullWidth
        disabled={loading}
        sx={{
          py: 1.3,
          background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
          '&:hover': {
            background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
          },
          '&.Mui-disabled': {
            background: '#E2E8F0',
          },
        }}
      >
        {loading ? (
          <CircularProgress size={22} sx={{ color: '#fff' }} />
        ) : (
          'Add Activity'
        )}
      </Button>
    </Box>
  );
};

export default ActivityForm;