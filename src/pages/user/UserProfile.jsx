// src/pages/user/UserProfile.jsx
// Página de perfil personal – accesible por cualquier rol autenticado.
// Permite editar nombre, fecha de nacimiento e intereses.
// También permite cambiar la contraseña.

import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  getMyProfile,
  updateMyProfile,
  changePassword,
  clearSession,
  getStoredUser,
  saveSession,
  getToken,
} from '../../services/auth.service'

function formatDate(str) {
  if (!str) return '—'
  const d = new Date(str)
  if (isNaN(d)) return str
  return `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()}`
}

/**
 * Formatea valores DATEONLY ('YYYY-MM-DD', sin componente horario) a 'DD/MM/YYYY'.
 * Se hace por manipulación de string (sin pasar por Date) para evitar el
 * desfase de un día que ocurre en zonas horarias negativas (ej: Chile).
 */
function formatDateOnly(str) {
  if (!str) return '—'
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(str)
  if (!match) return formatDate(str)
  const [, year, month, day] = match
  return `${day}/${month}/${year}`
}

function roleBadge(role) {
  const colors = {
    admin: { bg: '#ede9fe', color: '#5b21b6', label: 'Administrador' },
    coach: { bg: '#d1fae5', color: '#065f46', label: 'Coach' },
    user:  { bg: '#dbeafe', color: '#1e40af', label: 'Usuario' },
  }
  const c = colors[role] || colors.user
  return (
    <span style={{
      background: c.bg, color: c.color,
      padding: '4px 14px', borderRadius: 20,
      fontSize: '0.78rem', fontWeight: 700,
    }}>
      {c.label}
    </span>
  )
}

// ─── Color por rol ────────────────────────────────────────────────────────────
const ROLE_COLORS = {
  admin: { header: '#2E1A47', nav: '#3b2459', accent: '#F2B705' },
  coach: { header: '#064e3b', nav: '#059669', accent: '#d1fae5' },
  user:  { header: '#1e3a8a', nav: '#1d4ed8', accent: '#bfdbfe' },
}

function UserProfile() {
  const navigate  = useNavigate()
  const stored    = getStoredUser()
  const roleColor = ROLE_COLORS[stored?.role] || ROLE_COLORS.user

  const [profile,    setProfile]    = useState(stored)
  const [editMode,   setEditMode]   = useState(false)
  const [editForm,   setEditForm]   = useState({ full_name: '', birth_date: '', sport: '' })
  const [editAlert,  setEditAlert]  = useState({ msg: '', type: '' })
  const [editErrors, setEditErrors] = useState({})
  const [savingProfile, setSavingProfile] = useState(false)

  const [passForm,   setPassForm]   = useState({ current: '', newPass: '', confirm: '' })
  const [passAlert,  setPassAlert]  = useState({ msg: '', type: '' })
  const [passErrors, setPassErrors] = useState({})
  const [savingPass, setSavingPass] = useState(false)

  // ── Cargar perfil ──────────────────────────────────────────────────────────
  useEffect(() => {
    async function loadProfile() {
      const result = await getMyProfile()
      if (result.ok) {
        setProfile(result.user)
        const rawBirthDate = result.user.birth_date || ''
        const favoriteSport = result.user.metadata?.sports?.[0]?.name || ''
        setEditForm({
          full_name:  result.user.full_name || '',
          // El backend devuelve birth_date como 'YYYY-MM-DD' (DATEONLY).
          // Si llegara con hora incluida, se recorta a la fecha.
          birth_date: rawBirthDate.includes('T') ? rawBirthDate.split('T')[0] : rawBirthDate,
          sport: favoriteSport,
        })
      }
    }
    loadProfile()
  }, [])

  // ── Guardar perfil ─────────────────────────────────────────────────────────
  async function handleSaveProfile() {
    setEditErrors({})
    if (!editForm.full_name.trim()) {
      setEditErrors({ full_name: 'El nombre es obligatorio.' })
      return
    }
    setSavingProfile(true)

    // El backend (PUT /api/auth/me) solo acepta: full_name, email, birth_date, metadata
    const body = { full_name: editForm.full_name.trim() }

    // birth_date debe tener formato YYYY-MM-DD (lo entrega el <input type="date">)
    body.birth_date = editForm.birth_date || null

    // metadata.sports: se conserva el resto de la metadata existente y se
    // actualiza/agrega el deporte favorito ingresado por el usuario.
    if (editForm.sport.trim()) {
      const existingMetadata = profile?.metadata || { sports: [] }
      const existingSports = Array.isArray(existingMetadata.sports) ? existingMetadata.sports : []
      const existingFrequency = existingSports[0]?.frequency_per_week

      body.metadata = {
        ...existingMetadata,
        sports: [{
          name: editForm.sport.trim(),
          ...(existingFrequency !== undefined ? { frequency_per_week: existingFrequency } : {}),
        }],
      }
    }

    const result = await updateMyProfile(body)
    setSavingProfile(false)

    if (!result.ok) {
      setEditAlert({ msg: result.message, type: 'error' })
      return
    }
    setEditAlert({ msg: 'Perfil actualizado correctamente.', type: 'success' })
    setEditMode(false)
    // Refrescar
    const fresh = await getMyProfile()
    if (fresh.ok) {
      setProfile(fresh.user)
      // Actualizar también el localStorage
      const token = getToken()
      if (token) saveSession(token, fresh.user)
    }
    setTimeout(() => setEditAlert({ msg: '', type: '' }), 3500)
  }

  // ── Cambiar contraseña ─────────────────────────────────────────────────────
  async function handleChangePassword() {
    setPassErrors({})
    const newErrors = {}
    if (!passForm.current) newErrors.current = 'La contraseña actual es obligatoria.'
    if (!passForm.newPass || passForm.newPass.length < 8)
      newErrors.newPass = 'La contraseña debe tener mínimo 8 caracteres.'
    if (passForm.newPass !== passForm.confirm)
      newErrors.confirm = 'Las contraseñas no coinciden.'
    if (Object.keys(newErrors).length > 0) { setPassErrors(newErrors); return }

    setSavingPass(true)
    const result = await changePassword(passForm.current, passForm.newPass, passForm.confirm)
    setSavingPass(false)

    if (!result.ok) {
      setPassAlert({ msg: result.message, type: 'error' })
      return
    }
    setPassAlert({ msg: 'Contraseña actualizada correctamente.', type: 'success' })
    setPassForm({ current: '', newPass: '', confirm: '' })
    setTimeout(() => setPassAlert({ msg: '', type: '' }), 3500)
  }

  // ── Volver al dashboard según rol ─────────────────────────────────────────
  function handleBack() {
    const role = stored?.role
    if (role === 'admin')  navigate('/admin')
    else if (role === 'coach') navigate('/coach')
    else navigate('/user')
  }

  function handleLogout() {
    clearSession()
    navigate('/login', { replace: true })
  }

  const initial = (profile?.full_name || profile?.email || '?')[0].toUpperCase()

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

      {/* ── HEADER ──────────────────────────────────────────────────────────── */}
      <header className="sc-header" style={{ background: `linear-gradient(135deg, ${roleColor.header}, ${roleColor.nav})` }}>
        <div className="sc-header-brand">
          <div style={{
            width: 42, height: 42, borderRadius: 10,
            background: 'linear-gradient(135deg, #F2B705, #d97706)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 800, fontSize: '0.95rem', color: '#1c1c1c', flexShrink: 0,
          }}>
            SC
          </div>
          <div>
            <div className="sc-header-title">SportClub</div>
            <div className="sc-header-subtitle">Mi Perfil</div>
          </div>
        </div>
        <div className="sc-header-actions">
          <button
            onClick={handleBack}
            style={{
              background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.3)',
              color: '#fff', borderRadius: 8, padding: '7px 14px',
              fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer',
            }}
          >
            ← Volver al Dashboard
          </button>
          <button
            onClick={handleLogout}
            style={{
              background: 'linear-gradient(135deg, #dc2626, #b91c1c)',
              color: '#fff', border: 'none', borderRadius: 8,
              padding: '7px 14px', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer',
            }}
          >
            Cerrar Sesión
          </button>
        </div>
      </header>

      {/* ── CONTENIDO ─────────────────────────────────────────────────────── */}
      <main style={{ flex: 1, padding: '32px', maxWidth: 960, margin: '0 auto', width: '100%' }}>

        {/* Alerta edición */}
        {editAlert.msg && (
          <div style={{
            marginBottom: 20, padding: '12px 16px', borderRadius: 10,
            background: editAlert.type === 'success' ? '#d1fae5' : '#fee2e2',
            color:      editAlert.type === 'success' ? '#065f46' : '#b91c1c',
            border:     editAlert.type === 'success' ? '1px solid #34d399' : '1px solid #f87171',
            fontSize: '0.875rem', fontWeight: 600,
          }}>
            {editAlert.msg}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 24 }}>

          {/* ── Columna lateral ─────────────────────────────────────────── */}
          <aside>
            <div className="section-box" style={{ textAlign: 'center', borderTop: `4px solid ${roleColor.nav}` }}>
              {/* Avatar */}
              <div style={{
                width: 80, height: 80, borderRadius: '50%',
                background: `linear-gradient(135deg, ${roleColor.header}, ${roleColor.nav})`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '2rem', color: '#fff', fontWeight: 700,
                margin: '0 auto 14px',
              }}>
                {initial}
              </div>
              <div style={{ fontWeight: 700, fontSize: '1rem', color: '#1e293b', marginBottom: 4 }}>
                {profile?.full_name || '—'}
              </div>
              <div style={{ color: '#64748b', fontSize: '0.82rem', marginBottom: 12 }}>
                Miembro de SportClub
              </div>
              {roleBadge(profile?.role)}

              <hr style={{ margin: '16px 0', borderColor: '#f0f0f0' }} />

              {[
                { icon: '✉️', value: (profile?.email || '').toLowerCase() },
                { icon: '📅', value: `Registro: ${formatDate(profile?.created_at)}` },
                { icon: '🎂', value: `Nacimiento: ${formatDateOnly(profile?.birth_date)}` },
              ].map(({ icon, value }) => (
                <div key={icon} style={{
                  display: 'flex', alignItems: 'flex-start', gap: 8,
                  fontSize: '0.8rem', color: '#475569', marginBottom: 8, textAlign: 'left',
                }}>
                  <span>{icon}</span>
                  <span style={{ wordBreak: 'break-all' }}>{value}</span>
                </div>
              ))}
            </div>
          </aside>

          {/* ── Columna derecha ──────────────────────────────────────────── */}
          <section>

            {/* ── Información personal ────────────────────────────────── */}
            <div className="section-box" style={{ marginBottom: 20, borderTop: `4px solid ${roleColor.nav}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 style={{ margin: 0, border: 'none', padding: 0, fontSize: '0.95rem' }}>
                  ℹ️ Información Personal
                </h3>
                {!editMode && (
                  <button
                    onClick={() => { setEditMode(true); setEditAlert({ msg: '', type: '' }) }}
                    style={{
                      background: roleColor.nav, color: '#fff', border: 'none',
                      borderRadius: 8, padding: '7px 16px',
                      fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer',
                    }}
                  >
                    ✏️ Editar Perfil
                  </button>
                )}
              </div>

              {editMode ? (
                <div>
                  {/* Nombre */}
                  <div style={{ marginBottom: 14 }}>
                    <label style={{ display: 'block', fontWeight: 600, fontSize: '0.8rem', color: '#475569', marginBottom: 5 }}>
                      Nombre Completo *
                    </label>
                    <input
                      type="text"
                      value={editForm.full_name}
                      onChange={e => setEditForm(p => ({ ...p, full_name: e.target.value }))}
                      style={{
                        width: '100%', padding: '9px 12px',
                        border: `1px solid ${editErrors.full_name ? '#f87171' : '#e2e8f0'}`,
                        borderRadius: 8, fontSize: '0.875rem', outline: 'none',
                      }}
                    />
                    {editErrors.full_name && (
                      <p style={{ color: '#f87171', fontSize: '0.75rem', marginTop: 4 }}>{editErrors.full_name}</p>
                    )}
                  </div>

                  {/* Email (solo lectura) */}
                  <div style={{ marginBottom: 14 }}>
                    <label style={{ display: 'block', fontWeight: 600, fontSize: '0.8rem', color: '#475569', marginBottom: 5 }}>
                      Correo (no editable)
                    </label>
                    <input
                      type="email"
                      value={profile?.email || ''}
                      disabled
                      style={{
                        width: '100%', padding: '9px 12px',
                        border: '1px solid #e2e8f0', borderRadius: 8,
                        fontSize: '0.875rem', background: '#f8fafc', color: '#94a3b8',
                      }}
                    />
                  </div>

                  {/* Fecha de nacimiento */}
                  <div style={{ marginBottom: 14 }}>
                    <label style={{ display: 'block', fontWeight: 600, fontSize: '0.8rem', color: '#475569', marginBottom: 5 }}>
                      Fecha de Nacimiento
                    </label>
                    <input
                      type="date"
                      value={editForm.birth_date}
                      onChange={e => setEditForm(p => ({ ...p, birth_date: e.target.value }))}
                      style={{
                        width: '100%', padding: '9px 12px',
                        border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.875rem', outline: 'none',
                      }}
                    />
                  </div>

                  {/* Deporte */}
                  <div style={{ marginBottom: 20 }}>
                    <label style={{ display: 'block', fontWeight: 600, fontSize: '0.8rem', color: '#475569', marginBottom: 5 }}>
                      Deporte Favorito
                    </label>
                    <input
                      type="text"
                      placeholder="Ej: Fútbol, Natación, Yoga..."
                      value={editForm.sport}
                      onChange={e => setEditForm(p => ({ ...p, sport: e.target.value }))}
                      style={{
                        width: '100%', padding: '9px 12px',
                        border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.875rem', outline: 'none',
                      }}
                    />
                  </div>

                  <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                    <button
                      onClick={() => { setEditMode(false); setEditErrors({}) }}
                      style={{
                        padding: '8px 18px', background: '#fff', color: '#64748b',
                        border: '1px solid #e2e8f0', borderRadius: 8,
                        fontSize: '0.85rem', cursor: 'pointer',
                      }}
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={handleSaveProfile}
                      disabled={savingProfile}
                      style={{
                        padding: '8px 18px', background: roleColor.nav, color: '#fff',
                        border: 'none', borderRadius: 8, fontWeight: 700,
                        fontSize: '0.85rem', cursor: 'pointer',
                      }}
                    >
                      {savingProfile ? 'Guardando...' : '✔ Guardar cambios'}
                    </button>
                  </div>
                </div>
              ) : (
                <p style={{ color: '#64748b', fontSize: '0.875rem' }}>
                  Haz clic en <strong>Editar Perfil</strong> para modificar tus datos personales.
                </p>
              )}
            </div>

            {/* ── Cambiar contraseña ──────────────────────────────────── */}
            <div className="section-box" style={{ borderTop: `4px solid ${roleColor.nav}` }}>
              <h3 style={{ fontSize: '0.95rem' }}>🔒 Cambiar Contraseña</h3>

              {passAlert.msg && (
                <div style={{
                  padding: '10px 14px', borderRadius: 8, marginBottom: 14,
                  background: passAlert.type === 'success' ? '#d1fae5' : '#fee2e2',
                  color:      passAlert.type === 'success' ? '#065f46' : '#b91c1c',
                  border:     passAlert.type === 'success' ? '1px solid #34d399' : '1px solid #f87171',
                  fontSize: '0.82rem', fontWeight: 600,
                }}>
                  {passAlert.msg}
                </div>
              )}

              {/* Contraseña actual */}
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.8rem', color: '#475569', marginBottom: 5 }}>
                  Contraseña Actual *
                </label>
                <input
                  type="password"
                  value={passForm.current}
                  onChange={e => setPassForm(p => ({ ...p, current: e.target.value }))}
                  placeholder="Tu contraseña actual"
                  style={{
                    width: '100%', padding: '9px 12px',
                    border: `1px solid ${passErrors.current ? '#f87171' : '#e2e8f0'}`,
                    borderRadius: 8, fontSize: '0.875rem', outline: 'none',
                  }}
                />
                {passErrors.current && (
                  <p style={{ color: '#f87171', fontSize: '0.75rem', marginTop: 4 }}>{passErrors.current}</p>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 20 }}>
                {/* Nueva contraseña */}
                <div>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: '0.8rem', color: '#475569', marginBottom: 5 }}>
                    Nueva Contraseña *
                  </label>
                  <input
                    type="password"
                    value={passForm.newPass}
                    onChange={e => setPassForm(p => ({ ...p, newPass: e.target.value }))}
                    placeholder="Mínimo 8 caracteres"
                    style={{
                      width: '100%', padding: '9px 12px',
                      border: `1px solid ${passErrors.newPass ? '#f87171' : '#e2e8f0'}`,
                      borderRadius: 8, fontSize: '0.875rem', outline: 'none',
                    }}
                  />
                  {passErrors.newPass && (
                    <p style={{ color: '#f87171', fontSize: '0.75rem', marginTop: 4 }}>{passErrors.newPass}</p>
                  )}
                </div>

                {/* Confirmar contraseña */}
                <div>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: '0.8rem', color: '#475569', marginBottom: 5 }}>
                    Confirmar Nueva Contraseña *
                  </label>
                  <input
                    type="password"
                    value={passForm.confirm}
                    onChange={e => setPassForm(p => ({ ...p, confirm: e.target.value }))}
                    placeholder="Repetir contraseña"
                    style={{
                      width: '100%', padding: '9px 12px',
                      border: `1px solid ${passErrors.confirm ? '#f87171' : '#e2e8f0'}`,
                      borderRadius: 8, fontSize: '0.875rem', outline: 'none',
                    }}
                  />
                  {passErrors.confirm && (
                    <p style={{ color: '#f87171', fontSize: '0.75rem', marginTop: 4 }}>{passErrors.confirm}</p>
                  )}
                </div>
              </div>

              <p style={{ fontSize: '0.78rem', color: '#94a3b8', marginBottom: 14 }}>
                ℹ️ La contraseña debe tener al menos 8 caracteres.
              </p>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  onClick={handleChangePassword}
                  disabled={savingPass}
                  style={{
                    padding: '9px 20px', background: '#16a34a', color: '#fff',
                    border: 'none', borderRadius: 8, fontWeight: 700,
                    fontSize: '0.85rem', cursor: 'pointer',
                  }}
                >
                  {savingPass ? 'Actualizando...' : '🔒 Actualizar Contraseña'}
                </button>
              </div>
            </div>

          </section>
        </div>
      </main>

      {/* ── FOOTER ────────────────────────────────────────────────────────── */}
      <footer className="sc-footer" style={{ background: roleColor.header }}>
        © 2026 SportClub – Tu mejor versión comienza hoy.
      </footer>
    </div>
  )
}

export default UserProfile
