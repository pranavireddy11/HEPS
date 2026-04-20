import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Profile from './pages/Profile';

import CaregiverDashboard from './pages/caregiver/Dashboard';
import ChildProfiles from './pages/caregiver/ChildProfiles';
import MealLogging from './pages/caregiver/MealLogging';
import MealPlans from './pages/caregiver/MealPlans';
import Analytics from './pages/caregiver/Analytics';
import Appointments from './pages/caregiver/Appointments';

import PedDashboard from './pages/pediatrician/Dashboard';
import PedPatientProfiles from './pages/pediatrician/PatientProfiles';
import PedNutritionMonitor from './pages/pediatrician/NutritionMonitor';
import PedAppointments from './pages/pediatrician/Appointments';
import PedAnalytics from './pages/pediatrician/Analytics';

import Messages from './pages/Messages';
import AIChat from './components/AIChat';

const ProtectedRoute = ({ children }) => {
  const { currentUser, loading } = useAuth();
  if (loading) return <div style={{ display: 'flex', height: '100vh', justifyContent: 'center', alignItems: 'center' }}>Loading...</div>;
  if (!currentUser) return <Navigate to="/login" replace />;
  return <>{children}<AIChat /></>;
};

const App = () => {
  return (
    <Router>
      <AuthProvider>
        <div className="app-container">
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Protected Caregiver Routes */}
            <Route path="/caregiver/dashboard" element={<ProtectedRoute><CaregiverDashboard /></ProtectedRoute>} />
            <Route path="/caregiver/children" element={<ProtectedRoute><ChildProfiles /></ProtectedRoute>} />
            <Route path="/caregiver/meal-logging" element={<ProtectedRoute><MealLogging /></ProtectedRoute>} />
            <Route path="/caregiver/meal-plans" element={<ProtectedRoute><MealPlans /></ProtectedRoute>} />
            <Route path="/caregiver/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
            <Route path="/caregiver/appointments" element={<ProtectedRoute><Appointments /></ProtectedRoute>} />
            <Route path="/caregiver/profile" element={<ProtectedRoute><Profile role="caregiver" /></ProtectedRoute>} />
            <Route path="/caregiver/messages" element={<ProtectedRoute><Messages role="caregiver" /></ProtectedRoute>} />
            
            {/* Protected Pediatrician Routes */}
            <Route path="/pediatrician/dashboard" element={<ProtectedRoute><PedDashboard /></ProtectedRoute>} />
            <Route path="/pediatrician/patients" element={<ProtectedRoute><PedPatientProfiles /></ProtectedRoute>} />
            <Route path="/pediatrician/nutrition" element={<ProtectedRoute><PedNutritionMonitor /></ProtectedRoute>} />
            <Route path="/pediatrician/appointments" element={<ProtectedRoute><PedAppointments /></ProtectedRoute>} />
            <Route path="/pediatrician/analytics" element={<ProtectedRoute><PedAnalytics /></ProtectedRoute>} />
            <Route path="/pediatrician/profile" element={<ProtectedRoute><Profile role="pediatrician" /></ProtectedRoute>} />
            <Route path="/pediatrician/messages" element={<ProtectedRoute><Messages role="pediatrician" /></ProtectedRoute>} />
          </Routes>
        </div>
      </AuthProvider>
    </Router>
  );
};

export default App;
