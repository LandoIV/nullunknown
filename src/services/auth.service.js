// src/services/auth.service.js
// Servicio de autenticación – conecta con el backend en http://localhost:3000

const API_BASE = 'http://localhost:3000'

/**
 * Devuelve el token almacenado en localStorage.
 * Si no existe, retorna null.
 */
export function getToken() {
  return localStorage.getItem('token')
}

/**
 * Devuelve el usuario almacenado en localStorage.
 * Si no existe o está malformado, retorna null.
 */
export function getStoredUser() {
  try {
    const raw = localStorage.getItem('user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

/**
 * Guarda el token y el usuario en localStorage.
 */
export function saveSession(token, user) {
  localStorage.setItem('token', token)
  localStorage.setItem('user', JSON.stringify(user))
}

/**
 * Elimina la sesión del localStorage.
 */
export function clearSession() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}

/**
 * Indica si el usuario tiene una sesión activa.
 */
export function isAuthenticated() {
  return Boolean(getToken())
}

/**
 * Retorna true si el usuario tiene el rol indicado.
 * @param {string} role - 'admin' | 'coach' | 'user'
 */
export function hasRole(role) {
  const user = getStoredUser()
  return user?.role === role
}

// ─── Llamadas a la API ────────────────────────────────────────────────────────

/**
 * Login: POST /api/auth/login
 * @returns {{ ok: boolean, token?: string, user?: object, message?: string }}
 */
export async function login(email, password) {
  const response = await fetch(`${API_BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })

  const data = await response.json()

  if (!response.ok || !data.ok) {
    return { ok: false, message: data.message || 'Credenciales incorrectas.' }
  }

  return { ok: true, token: data.data.token, user: data.data.user }
}

/**
 * Registro: POST /api/auth/register
 * Siempre crea usuarios con rol "user".
 * @returns {{ ok: boolean, message?: string }}
 */
export async function register(fullName, email, password, sport = '') {
  const body = {
    full_name: fullName,
    email,
    password,
    metadata: {
      sports: sport ? [{ name: sport }] : [],
    },
  }

  const response = await fetch(`${API_BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  const data = await response.json()

  if (!response.ok || !data.ok) {
    return { ok: false, message: data.message || 'Error al registrar usuario.' }
  }

  return { ok: true, message: 'Cuenta creada exitosamente.' }
}

/**
 * Mi perfil: GET /api/auth/me
 * @returns {{ ok: boolean, user?: object, message?: string }}
 */
export async function getMyProfile() {
  const token = getToken()
  if (!token) return { ok: false, message: 'Sin sesión activa.' }

  const response = await fetch(`${API_BASE}/api/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  })

  const data = await response.json()

  if (!response.ok || !data.ok) {
    return { ok: false, message: data.message || 'Error al obtener perfil.' }
  }

  return { ok: true, user: data.data }
}

/**
 * Actualizar perfil: PUT /api/auth/me
 * Campos permitidos por el backend: full_name, email, birth_date (YYYY-MM-DD), metadata
 * @param {object} updates
 * @returns {{ ok: boolean, user?: object, message?: string }}
 */
export async function updateMyProfile(updates) {
  const token = getToken()
  if (!token) return { ok: false, message: 'Sin sesión activa.' }

  const response = await fetch(`${API_BASE}/api/auth/me`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(updates),
  })

  const data = await response.json()

  if (!response.ok || !data.ok) {
    return { ok: false, message: data.message || 'Error al actualizar perfil.' }
  }

  return { ok: true, user: data.data }
}

/**
 * Cambiar contraseña: PUT /api/auth/me/password
 * El backend exige current_password, new_password y confirm_password.
 * @returns {{ ok: boolean, message?: string }}
 */
export async function changePassword(currentPassword, newPassword, confirmPassword) {
  const token = getToken()
  if (!token) return { ok: false, message: 'Sin sesión activa.' }

  const response = await fetch(`${API_BASE}/api/auth/me/password`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      current_password: currentPassword,
      new_password: newPassword,
      confirm_password: confirmPassword ?? newPassword,
    }),
  })

  const data = await response.json()

  if (!response.ok || !data.ok) {
    return { ok: false, message: data.message || 'Error al cambiar contraseña.' }
  }

  return { ok: true, message: 'Contraseña actualizada correctamente.' }
}
