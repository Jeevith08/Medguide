import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginSignUp from './pages/LoginSignUp';
import CompleteProfile from './pages/CompleteProfile';
import PatientDashboard from './pages/PatientDashboard';
import HealthcarePlatform from './pages/HealthcarePlatform';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginSignUp />} />
        <Route path="/complete-profile" element={<CompleteProfile />} />
        <Route path="/dashboard" element={<PatientDashboard />} />
        <Route path="/healthcare-platform" element={<HealthcarePlatform />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
