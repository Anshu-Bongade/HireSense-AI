import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './routes/ProtectedRoute';

import LandingPage from './pages/public/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

import CandidateDashboard from './pages/candidate/CandidateDashboard';
import FindJobs from './pages/candidate/FindJobs';
import JobDetail from './pages/candidate/JobDetail';
import MyResume from './pages/candidate/MyResume';
import ResumeAnalysis from './pages/candidate/ResumeAnalysis';
import MyApplications from './pages/candidate/MyApplications';
import ResumeAssistant from './pages/candidate/ResumeAssistant';

import HRDashboard from './pages/hr/HRDashboard';
import ManageJobs from './pages/hr/ManageJobs';
import PostJob from './pages/hr/PostJob';
import EditJob from './pages/hr/EditJob';
import Applicants from './pages/hr/Applicants';
import JobApplicants from './pages/hr/JobApplicants';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Candidate routes */}
          <Route path="/candidate/dashboard" element={<ProtectedRoute role="candidate"><CandidateDashboard /></ProtectedRoute>} />
          <Route path="/candidate/jobs" element={<ProtectedRoute role="candidate"><FindJobs /></ProtectedRoute>} />
          <Route path="/candidate/jobs/:id" element={<ProtectedRoute role="candidate"><JobDetail /></ProtectedRoute>} />
          <Route path="/candidate/resume" element={<ProtectedRoute role="candidate"><MyResume /></ProtectedRoute>} />
          <Route path="/candidate/analysis" element={<ProtectedRoute role="candidate"><ResumeAnalysis /></ProtectedRoute>} />
          <Route path="/candidate/applications" element={<ProtectedRoute role="candidate"><MyApplications /></ProtectedRoute>} />
          <Route path="/candidate/assistant" element={<ProtectedRoute role="candidate"><ResumeAssistant /></ProtectedRoute>} />

          {/* HR routes */}
          <Route path="/hr/dashboard" element={<ProtectedRoute role="hr"><HRDashboard /></ProtectedRoute>} />
          <Route path="/hr/jobs" element={<ProtectedRoute role="hr"><ManageJobs /></ProtectedRoute>} />
          <Route path="/hr/jobs/new" element={<ProtectedRoute role="hr"><PostJob /></ProtectedRoute>} />
          <Route path="/hr/jobs/:id/edit" element={<ProtectedRoute role="hr"><EditJob /></ProtectedRoute>} />
          <Route path="/hr/applicants" element={<ProtectedRoute role="hr"><Applicants /></ProtectedRoute>} />
          <Route path="/hr/jobs/:id/applicants" element={<ProtectedRoute role="hr"><JobApplicants /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
