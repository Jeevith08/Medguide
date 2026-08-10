import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import IntroPage from './pages/IntroPage';
import LandingPage from './pages/LandingPage';
import LoginSignUp from './pages/LoginSignUp';
import EditProfilePage from './pages/EditProfilePage';
import SettingsPage from './pages/SettingsPage';
import PatientDashboard from './pages/PatientDashboard';
import ChatbotPage from './pages/ChatbotPage';
import OutputPage from './pages/OutputPage';
import HistoryPage from './pages/HistoryPage';
import NotFoundPage from './pages/NotFoundPage';
import SubscriptionPage from './pages/SubscriptionPage';
import TermsPage from './pages/TermsPage';
import PrivacyPage from './pages/PrivacyPage';

function App() {
  return (
    <Router>
      <Routes>
        {/* Splash and Landing */}
        <Route path="/" element={<IntroPage />} />
        <Route path="/home" element={<LandingPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />

        {/* AI Chatbot Platform */}
        <Route
          path="/platform"
          element={
            <ProtectedRoute>
              <ChatbotPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/chatbot"
          element={
            <ProtectedRoute>
              <ChatbotPage />
            </ProtectedRoute>
          }
        />

        {/* Audio & History (Protected) */}
        <Route
          path="/videos"
          element={
            <ProtectedRoute>
              <HistoryPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/history"
          element={
            <ProtectedRoute>
              <HistoryPage />
            </ProtectedRoute>
          }
        />

        {/* Output (Protected) */}
        <Route
          path="/output"
          element={
            <ProtectedRoute>
              <OutputPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/output/:id"
          element={
            <ProtectedRoute>
              <OutputPage />
            </ProtectedRoute>
          }
        />

        {/* Auth */}
        <Route path="/login" element={<LoginSignUp />} />

        {/* Profile & Settings */}
        <Route
          path="/complete-profile"
          element={
            <ProtectedRoute>
              <EditProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <EditProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/edit-profile"
          element={
            <ProtectedRoute>
              <EditProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <SettingsPage />
            </ProtectedRoute>
          }
        />

        {/* Patient Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute requireProfileComplete>
              <PatientDashboard />
            </ProtectedRoute>
          }
        />

        {/* Subscription Plan */}
        <Route
          path="/subscription"
          element={
            <ProtectedRoute>
              <SubscriptionPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Router>
  );
}

export default App;
