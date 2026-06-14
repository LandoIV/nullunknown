// src/routes/ProtectedRoute.jsx
// Protege rutas verificando sesión activa y rol del usuario.

import { Navigate } from 'react-router-dom'
import { getToken, getStoredUser } from '../services/auth.service'

/**
 * Ruta protegida.
 * @param {string|string[]} allowedRoles – roles que pueden acceder.
 *   Si es vacío/undefined, solo verifica que haya sesión activa.
 */
function ProtectedRoute({ children, allowedRoles }) {
  const token = getToken()
  const user  = getStoredUser()

  // Sin sesión → redirigir al login
  if (!token || !user) {
    return <Navigate to="/login" replace />
  }

  // Si se exigen roles específicos, verificar
  if (allowedRoles && allowedRoles.length > 0) {
    const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles]
    if (!roles.includes(user.role)) {
      // Redirigir al dashboard correspondiente según el rol real del usuario
      if (user.role === 'admin')  return <Navigate to="/admin"  replace />
      if (user.role === 'coach')  return <Navigate to="/coach"  replace />
      return <Navigate to="/user" replace />
    }
  }

  return children
}

export default ProtectedRoute
