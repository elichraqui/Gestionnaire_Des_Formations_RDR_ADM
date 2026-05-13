import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import DashboardDR from './pages/DashboardDR';
import FormationsDR from './pages/FormationsDR';
import FormationDetailsDR from './pages/FormationDetailsDR';
import FormationAbsencesDR from './pages/FormationAbsencesDR';
import ThemeDetailsDR from './pages/ThemeDetailsDR';
import ProfileDR from './pages/ProfileDR';
import UsersAdmin from './pages/UsersAdmin';
import UserDetailsAdmin from './pages/UserDetailsAdmin';
import AddUserAdmin from './pages/AddUserAdmin';
import EditUserAdmin from './pages/EditUserAdmin';
import ProfileAdmin from './pages/ProfileAdmin';
import { AuthProvider } from './AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Route Publique */}
          <Route path="/login" element={<LoginPage />} />

          {/* Routes Responsable DR */}
          <Route element={<ProtectedRoute allowedRoles={['responsable_direction_regionale']} />}>
            <Route path="/resp-dr/dashboard" element={<DashboardDR />} />
            <Route path="/resp-dr/formations" element={<FormationsDR />} />
            <Route path="/resp-dr/formations/:id" element={<FormationDetailsDR />} />
            <Route path="/resp-dr/formations/:id/absences" element={<FormationAbsencesDR />} />
            <Route path="/resp-dr/formations/:formationId/themes/:themeId" element={<ThemeDetailsDR />} />
            <Route path="/resp-dr/profile" element={<ProfileDR />} />
          </Route>

          {/* Routes Admin */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin/users" element={<UsersAdmin />} />
            <Route path="/admin/users/add" element={<AddUserAdmin />} />
            <Route path="/admin/users/edit/:id" element={<EditUserAdmin />} />
            <Route path="/admin/users/:id" element={<UserDetailsAdmin />} />
            <Route path="/admin/profile" element={<ProfileAdmin />} />
          </Route>

          {/* Redirection par défaut */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
