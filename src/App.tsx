import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import LoginSignUp from './pages/LoginSignUp';
import CompleteProfile from './pages/CompleteProfile';
import PatientDashboard from './pages/PatientDashboard';
import HealthcarePlatform from './pages/HealthcarePlatform';
import VideosPage from './pages/VideosPage';
import NotFoundPage from './pages/NotFoundPage';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/platform" element={<HealthcarePlatform />} />
        <Route path="/healthcare-platform" element={<HealthcarePlatform />} />
        <Route path="/videos" element={<VideosPage />} />
        <Route path="/login" element={<LoginSignUp />} />
        <Route
          path="/complete-profile"
          element={
            <ProtectedRoute>
              <CompleteProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute requireProfileComplete>
              <PatientDashboard />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Router>
  );
}

export default App;
