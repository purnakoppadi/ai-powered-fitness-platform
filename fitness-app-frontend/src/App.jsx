import { useContext, useEffect } from 'react';
import { AuthContext } from 'react-oauth2-code-pkce';
import { useDispatch } from 'react-redux';
import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router';
import { setCredentials } from './store/authSlice';

// Layout
import AppLayout from './components/layout/AppLayout';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import ActivitiesPage from './pages/ActivitiesPage';
import ActivityDetailPage from './pages/ActivityDetailPage';
import AIInsightsPage from './pages/AIInsightsPage';
import ProfilePage from './pages/ProfilePage';

function App() {
  const { token, tokenData, logIn, logOut } = useContext(AuthContext);
  const dispatch = useDispatch();

  // Same auth flow as original — store token in Redux + localStorage
  useEffect(() => {
    if (token) {
      dispatch(setCredentials({ token, user: tokenData }));
    }
  }, [token, tokenData, dispatch]);

  const handleLogin = (isRegister = false) => {
    if (isRegister) {
      // Keycloak 24+ supports prompt: 'create', and older versions often respect kc_action: 'register'
      logIn(undefined, { prompt: 'create', kc_action: 'register' });
    } else {
      logIn();
    }
  };

  const ProtectedRoute = ({ children }) => {
    if (!token) {
      // Redirect unauthenticated users to the public landing page
      return <Navigate to="/" replace />;
    }
    return children;
  };

  return (
    <Router>
      <Routes>
        {/* PUBLIC ROUTE: Landing Page */}
        <Route path="/" element={<LandingPage token={token} onLogin={handleLogin} />} />

        {/* AUTH ROUTE */}
        <Route 
          path="/login" 
          element={token ? <Navigate to="/dashboard" replace /> : <LoginPage onLogin={handleLogin} />} 
        />

        {/* PROTECTED ROUTES: Only accessible if authenticated */}
        <Route
          element={
            <ProtectedRoute>
              <AppLayout onLogout={logOut} />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/activities" element={<ActivitiesPage />} />
          <Route path="/activities/:id" element={<ActivityDetailPage />} />
          <Route path="/insights" element={<AIInsightsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>

        {/* Catch-all redirect to public route or dashboard */}
        <Route path="*" element={<Navigate to={token ? "/dashboard" : "/"} replace />} />
      </Routes>
    </Router>
  );
}

export default App;