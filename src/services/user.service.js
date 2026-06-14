// src/services/user.service.js
// Servicio de gestión de usuarios – conecta con el backend en http://localhost:3000

const API_BASE = 'http://localhost:3000'

function authHeaders(token) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }
}

/**
 * Listar todos los usuarios (opcionalmente filtrar por rol).
 * GET /api/users   o   GET /api/users?role=user
 * @returns {{ ok: boolean, users?: Array, message?: string }}
 */
export async function getUsers(token, role = '') {
  const url = role
    ? `${API_BASE}/api/users?role=${role}`
    : `${API_BASE}/api/users`

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  })

  const data = await response.json()

  if (!response.ok || !data.ok) {
    return { ok: false, message: data.message || 'Error al listar usuarios.' }
  }

  return { ok: true, users: data.data || [] }
}

/**
 * Obtener un usuario por ID.
 * GET /api/users/:id
 * @returns {{ ok: boolean, user?: object, message?: string }}
 */
export async function getUserById(token, id) {
  const response = await fetch(`${API_BASE}/api/users/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  })

  const data = await response.json()

  if (!response.ok || !data.ok) {
    return { ok: false, message: data.message || 'Error al obtener usuario.' }
  }

  return { ok: true, user: data.data }
}

/**
 * Crear un nuevo usuario con cualquier rol (requiere admin).
 * POST /api/users
 * @param {{ full_name, email, password, role }} userData
 * @returns {{ ok: boolean, user?: object, message?: string }}
 */
export async function createUser(token, userData) {
  const response = await fetch(`${API_BASE}/api/users`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(userData),
  })

  const data = await response.json()

  if (!response.ok || !data.ok) {
    return { ok: false, message: data.message || 'Error al crear usuario.' }
  }

  return { ok: true, user: data.data }
}

/**
 * Actualizar un usuario existente.
 * PUT /api/users/:id
 * @param {object} updates - { full_name, email, role, password? }
 * @returns {{ ok: boolean, user?: object, message?: string }}
 */
export async function updateUser(token, id, updates) {
  const response = await fetch(`${API_BASE}/api/users/${id}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(updates),
  })

  const data = await response.json()

  if (!response.ok || !data.ok) {
    return { ok: false, message: data.message || 'Error al actualizar usuario.' }
  }

  return { ok: true, user: data.data }
}

/**
 * Eliminar un usuario.
 * DELETE /api/users/:id
 * @returns {{ ok: boolean, message?: string }}
 */
export async function deleteUser(token, id) {
  const response = await fetch(`${API_BASE}/api/users/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })

  if (response.ok) {
    return { ok: true, message: 'Usuario eliminado correctamente.' }
  }

  let message = 'Error al eliminar usuario.'
  try {
    const data = await response.json()
    message = data.message || message
  } catch { /* ignore */ }

  return { ok: false, message }
}
