// src/services/sport.service.js
// Servicio de gestión de deportes – conecta con el backend en http://localhost:3000

const API_BASE = 'http://localhost:3000'

function authHeaders(token) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }
}

/**
 * Listar todos los deportes.
 * GET /api/sports
 * @returns {{ ok: boolean, sports?: Array, message?: string }}
 */
export async function getSports(token) {
  const response = await fetch(`${API_BASE}/api/sports`, {
    headers: { Authorization: `Bearer ${token}` },
  })

  const data = await response.json()

  if (!response.ok || !data.ok) {
    return { ok: false, message: data.message || 'Error al listar deportes.' }
  }

  return { ok: true, sports: data.data || [] }
}

/**
 * Obtener un deporte por ID.
 * GET /api/sports/:id
 * @returns {{ ok: boolean, sport?: object, message?: string }}
 */
export async function getSportById(token, id) {
  const response = await fetch(`${API_BASE}/api/sports/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  })

  const data = await response.json()

  if (!response.ok || !data.ok) {
    return { ok: false, message: data.message || 'Error al obtener deporte.' }
  }

  return { ok: true, sport: data.data }
}

/**
 * Crear un nuevo deporte.
 * POST /api/sports
 * @param {{ name, objective, duration, status }} sportData
 * @returns {{ ok: boolean, sport?: object, message?: string }}
 */
export async function createSport(token, sportData) {
  const response = await fetch(`${API_BASE}/api/sports`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(sportData),
  })

  const data = await response.json()

  if (!response.ok || !data.ok) {
    return { ok: false, message: data.message || 'Error al crear deporte.' }
  }

  return { ok: true, sport: data.data }
}

/**
 * Actualizar un deporte existente.
 * PUT /api/sports/:id
 * @param {object} updates - { name, objective, duration, status }
 * @returns {{ ok: boolean, sport?: object, message?: string }}
 */
export async function updateSport(token, id, updates) {
  const response = await fetch(`${API_BASE}/api/sports/${id}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(updates),
  })

  const data = await response.json()

  if (!response.ok || !data.ok) {
    return { ok: false, message: data.message || 'Error al actualizar deporte.' }
  }

  return { ok: true, sport: data.data }
}

/**
 * Eliminar un deporte.
 * DELETE /api/sports/:id
 * @returns {{ ok: boolean, message?: string }}
 */
export async function deleteSport(token, id) {
  const response = await fetch(`${API_BASE}/api/sports/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })

  if (response.ok) {
    return { ok: true, message: 'Deporte eliminado correctamente.' }
  }

  let message = 'Error al eliminar deporte.'
  try {
    const data = await response.json()
    message = data.message || message
  } catch { /* ignore */ }

  return { ok: false, message }
}

/**
 * Cambiar el estado de un deporte.
 * PATCH /api/sports/:id/status
 * @param {boolean} status
 * @returns {{ ok: boolean, sport?: object, message?: string }}
 */
export async function updateSportStatus(token, id, status) {
  const response = await fetch(`${API_BASE}/api/sports/${id}/status`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify({ status }),
  })

  const data = await response.json()

  if (!response.ok || !data.ok) {
    return { ok: false, message: data.message || 'Error al cambiar estado del deporte.' }
  }

  return { ok: true, sport: data.data }
}
