// src/App.jsx
// Configuración de rutas con React Router v6.

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './routes/ProtectedRoute'
import Login         from './pages/Login'
import Register      from './pages/Register'
import AdminDashboard  from './pages/admin/AdminDashboard'
import CoachDashboard  from './pages/coach/CoachDashboard'
import UserDashboard   from './pages/user/UserDashboard'
import UserProfile     from './pages/user/UserProfile'
import { getStoredUser, isAuthenticated } from './services/auth.service'

/**
 * Redirige automáticamente al dashboard del rol del usuario autenticado.
 * Si no hay sesión, va al login.
 */
function RootRedirect() {
  if (!isAuthenticated()) return <Navigate to="/login" replace />
  const user = getStoredUser()
  if (user?.role === 'admin') return <Navigate to="/admin"  replace />
  if (user?.role === 'coach') return <Navigate to="/coach"  replace />
  return <Navigate to="/user" replace />
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Raíz: redirige según rol */}
        <Route path="/" element={<RootRedirect />} />

        {/* Rutas públicas */}
        <Route path="/login"    element={<Login />} />
        <Route path="/registro" element={<Register />} />

        {/* Dashboard Administrador */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Dashboard Coach */}
        <Route
          path="/coach"
          element={
            <ProtectedRoute allowedRoles={['coach']}>
              <CoachDashboard />
            </ProtectedRoute>
          }
        />

        {/* Dashboard Usuario */}
        <Route
          path="/user"
          element={
            <ProtectedRoute allowedRoles={['user']}>
              <UserDashboard />
            </ProtectedRoute>
          }
        />

        {/* Perfil de usuario (accesible por cualquier rol autenticado) */}
        <Route
          path="/perfil"
          element={
            <ProtectedRoute>
              <UserProfile />
            </ProtectedRoute>
          }
        />

        {/* Ruta no encontrada */}
        <Route path="*" element={<RootRedirect />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
