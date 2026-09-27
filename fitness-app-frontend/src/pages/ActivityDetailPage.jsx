import { Box, Button } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router';
import ActivityDetail from '../components/ActivityDetail';

// Wraps the existing ActivityDetail component with a back-navigation button.
// ActivityDetail handles its own data fetching (getActivityDetail + getRecommendation).

const ActivityDetailPage = () => {
  const navigate = useNavigate();

  return (
    <Box>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate('/activities')}
        sx={{
          color: '#64748B',
          mb: 2,
          '&:hover': { bgcolor: '#F1F5F9' },
        }}
      >
        Back to Activities
      </Button>
      <ActivityDetail />
    </Box>
  );
};

export default ActivityDetailPage;
