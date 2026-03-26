import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import ErrorBoundary from './components/ErrorBoundary'
import Layout from './components/Layout'
import Notification from './components/Notification'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import PassengerPortal from './pages/PassengerPortal'
import StaffPortal from './pages/StaffPortal'
import InspectorPortal from './pages/InspectorPortal'
import AdminUsers from './pages/AdminUsers'
import AuthSecurity from './pages/AuthSecurity'
import ProfilePage from './pages/ProfilePage'
import SettingsPage from './pages/SettingsPage'
import HelpPage from './pages/HelpPage'

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="auth/security" element={<AuthSecurity />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="help" element={<HelpPage />} />
        <Route
          path="passenger"
          element={
            <ProtectedRoute allowedRoles={['passenger', 'admin']}>
              <PassengerPortal />
            </ProtectedRoute>
          }
        />
        <Route
          path="staff"
          element={
            <ProtectedRoute allowedRoles={['staff', 'admin']}>
              <StaffPortal />
            </ProtectedRoute>
          }
        />
        <Route
          path="inspector"
          element={
            <ProtectedRoute allowedRoles={['inspector', 'admin']}>
              <InspectorPortal />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/users"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminUsers />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ErrorBoundary>
          <AppRoutes />
          <Notification />
        </ErrorBoundary>
      </AuthProvider>
    </BrowserRouter>
  )
}
