// src/pages/coach/CoachDashboard.jsx
// Dashboard del Coach – muestra alumnos desde la API y datos estáticos de clases.

import { useState, useEffect } from 'react'
import CoachLayout from '../../layouts/CoachLayout'
import { getToken, getStoredUser } from '../../services/auth.service'
import { getUsers } from '../../services/user.service'

// ─── Secciones del navbar ────────────────────────────────────────────────────
const SECTIONS = [
  { key: 'inicio',   icon: '🏠', label: 'Inicio'   },
  { key: 'alumnos',  icon: '👥', label: 'Alumnos'  },
  { key: 'clases',   icon: '📚', label: 'Clases'   },
  { key: 'horarios', icon: '🕒', label: 'Horarios' },
]

// ─── Datos estáticos de clases ────────────────────────────────────────────────
const CLASES = [
  { nombre: 'Entrenamiento Funcional', dia: 'Martes',  hora: '19:00', alumnos: 12 },
  { nombre: 'Spinning',                dia: 'Jueves',  hora: '18:00', alumnos: 8  },
  { nombre: 'Yoga',                    dia: 'Sábado',  hora: '10:00', alumnos: 15 },
]

const HORARIOS = [
  { dia: 'Lunes',   inicio: '17:00', fin: '20:00' },
  { dia: 'Martes',  inicio: '18:00', fin: '21:00' },
  { dia: 'Jueves',  inicio: '17:00', fin: '19:00' },
  { dia: 'Sábado',  inicio: '09:00', fin: '12:00' },
]

function CoachDashboard() {
  const token = getToken()
  const user  = getStoredUser()

  const [students, setStudents] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [activeSection, setActiveSection] = useState('inicio')

  useEffect(() => {
    async function loadStudents() {
      setLoading(true)
      const result = await getUsers(token)
      setLoading(false)
      if (result.ok) {
        // Filtrar solo usuarios con rol "user" (alumnos)
        setStudents(result.users.filter(u => u.role === 'user'))
      }
    }
    loadStudents()
  }, [token])

  // ── Contenido según sección ────────────────────────────────────────────────
  function renderContent() {
    switch (activeSection) {

      case 'alumnos':
        return (
          <>
            <div className="bienvenida-box" style={{ borderColor: '#059669' }}>
              <h2 style={{ color: '#059669' }}>👥 Lista de Alumnos</h2>
              <p>Todos los usuarios registrados en SportClub.</p>
            </div>
            <div className="section-box">
              <h3>
                <span style={{ color: '#059669' }}>👥</span> Alumnos Registrados
                <span style={{
                  marginLeft: 10, background: '#d1fae5', color: '#065f46',
                  padding: '2px 10px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 700,
                }}>
                  {students.length}
                </span>
              </h3>
              <div style={{ overflowX: 'auto' }}>
                <table className="sc-table">
                  <thead style={{ background: '#059669' }}>
                    <tr>
                      <th>Nombre</th>
                      <th>Correo</th>
                      <th>Fecha de Registro</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan={4} style={{ textAlign: 'center', padding: 28, color: '#94a3b8' }}>
                          Cargando alumnos...
                        </td>
                      </tr>
                    ) : students.length === 0 ? (
                      <tr>
                        <td colSpan={4} style={{ textAlign: 'center', padding: 28, color: '#94a3b8' }}>
                          Sin alumnos registrados.
                        </td>
                      </tr>
                    ) : (
                      students.map(s => {
                        const initial = (s.full_name || s.email || '?')[0].toUpperCase()
                        return (
                          <tr key={s.id}>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <div style={{
                                  width: 34, height: 34, borderRadius: '50%',
                                  background: 'linear-gradient(135deg, #064e3b, #059669)',
                                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                                  color: '#fff', fontWeight: 700, fontSize: '0.85rem', flexShrink: 0,
                                }}>
                                  {initial}
                                </div>
                                <span style={{ fontWeight: 600 }}>{s.full_name || '—'}</span>
                              </div>
                            </td>
                            <td>{(s.email || '').toLowerCase()}</td>
                            <td style={{ color: '#64748b' }}>
                              {s.created_at
                                ? new Date(s.created_at).toLocaleDateString('es-CL')
                                : '—'}
                            </td>
                            <td>
                              <span style={{
                                background: '#d1fae5', color: '#065f46',
                                padding: '3px 10px', borderRadius: 20,
                                fontSize: '0.72rem', fontWeight: 700,
                              }}>
                                Activo
                              </span>
                            </td>
                          </tr>
                        )
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )

      case 'clases':
        return (
          <>
            <div className="bienvenida-box" style={{ borderColor: '#059669' }}>
              <h2 style={{ color: '#059669' }}>📚 Clases Asignadas</h2>
              <p>Tus clases activas para este período.</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
              {CLASES.map(clase => (
                <div key={clase.nombre} className="section-box" style={{ borderTop: '4px solid #059669', marginBottom: 0 }}>
                  <h3 style={{ color: '#059669', borderBottom: 'none', paddingBottom: 0, fontSize: '1rem' }}>
                    🏃 {clase.nombre}
                  </h3>
                  <div style={{ marginTop: 12 }}>
                    {[
                      { icon: '📅', label: 'Día',     value: clase.dia },
                      { icon: '⏰', label: 'Hora',    value: clase.hora },
                      { icon: '👥', label: 'Alumnos', value: clase.alumnos },
                    ].map(({ icon, label, value }) => (
                      <div key={label} style={{
                        display: 'flex', justifyContent: 'space-between',
                        padding: '8px 0', borderBottom: '1px solid #f0fdf4',
                        fontSize: '0.875rem',
                      }}>
                        <span style={{ color: '#64748b' }}>{icon} {label}</span>
                        <span style={{ fontWeight: 600, color: '#1e293b' }}>{value}</span>
                      </div>
                    ))}
                  </div>
                  <div style={{ marginTop: 14 }}>
                    <div style={{
                      background: '#f0fdf4', borderRadius: 8, padding: '6px 12px',
                      fontSize: '0.78rem', color: '#065f46', fontWeight: 600, textAlign: 'center',
                    }}>
                      ✅ Clase activa
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )

      case 'horarios':
        return (
          <>
            <div className="bienvenida-box" style={{ borderColor: '#059669' }}>
              <h2 style={{ color: '#059669' }}>🕒 Mis Horarios</h2>
              <p>Tus bloques de trabajo asignados esta semana.</p>
            </div>
            <div className="section-box">
              <h3>Horario Semanal</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 }}>
                {HORARIOS.map(h => (
                  <div key={h.dia} style={{
                    background: '#f0fdf4', borderRadius: 12, padding: '18px',
                    borderLeft: '4px solid #059669',
                  }}>
                    <div style={{ fontWeight: 700, color: '#059669', marginBottom: 6 }}>{h.dia}</div>
                    <div style={{ fontSize: '1.3rem', fontWeight: 700, color: '#1e293b' }}>
                      {h.inicio} – {h.fin}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: 4 }}>
                      {(() => {
                        const [h1, m1] = h.inicio.split(':').map(Number)
                        const [h2, m2] = h.fin.split(':').map(Number)
                        const mins = (h2 * 60 + m2) - (h1 * 60 + m1)
                        return `${Math.floor(mins / 60)}h ${mins % 60 > 0 ? mins % 60 + 'min' : ''}`
                      })()} de trabajo
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )

      // Caso 'inicio' (default)
      default:
        return (
          <>
            <div className="bienvenida-box" style={{ borderColor: '#059669' }}>
              <h2 style={{ color: '#059669' }}>
                ¡Bienvenido, {user?.full_name || 'Coach'}! 👋
              </h2>
              <p>
                En <strong>SportClub</strong> acompañamos a cada persona en su proceso de superación.
                Tu liderazgo es clave para inspirar y transformar vidas a través del deporte.
              </p>
            </div>

            {/* Resumen rápido */}
            <div className="summary-cards">
              {[
                { icon: '👥', label: 'Alumnos',      value: loading ? '...' : students.length, color: '#059669' },
                { icon: '📚', label: 'Clases',        value: CLASES.length,                    color: '#0891b2' },
                { icon: '🕒', label: 'Días de Clase', value: HORARIOS.length,                  color: '#7c3aed' },
              ].map(({ icon, label, value, color }) => (
                <div key={label} className="summary-card" style={{ borderTop: `4px solid ${color}` }}>
                  <div className="card-icon">{icon}</div>
                  <h4>{label}</h4>
                  <div className="card-number" style={{ color }}>{value}</div>
                </div>
              ))}
            </div>

            {/* Vista previa alumnos */}
            <div className="section-box">
              <h3>👥 Últimos Alumnos</h3>
              {loading ? (
                <p style={{ color: '#94a3b8', fontSize: '0.875rem' }}>Cargando alumnos...</p>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  {students.slice(0, 6).map(s => (
                    <div key={s.id} style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      background: '#f0fdf4', borderRadius: 10,
                      padding: '8px 14px', fontSize: '0.85rem',
                    }}>
                      <div style={{
                        width: 30, height: 30, borderRadius: '50%',
                        background: '#059669', color: '#fff',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: 700, fontSize: '0.78rem',
                      }}>
                        {(s.full_name || s.email || '?')[0].toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 600 }}>{s.full_name || s.email}</span>
                    </div>
                  ))}
                  {students.length > 6 && (
                    <div style={{
                      background: '#e0f2fe', color: '#0284c7',
                      borderRadius: 10, padding: '8px 14px', fontSize: '0.85rem', fontWeight: 600,
                    }}>
                      +{students.length - 6} más
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Próximas clases */}
            <div className="section-box">
              <h3>📅 Próximas Clases</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
                {CLASES.map(c => (
                  <div key={c.nombre} style={{
                    background: '#f0fdf4', borderRadius: 10, padding: '14px',
                    borderLeft: '3px solid #059669',
                  }}>
                    <div style={{ fontWeight: 700, color: '#065f46', fontSize: '0.9rem' }}>{c.nombre}</div>
                    <div style={{ color: '#64748b', fontSize: '0.8rem', marginTop: 4 }}>
                      📅 {c.dia} · ⏰ {c.hora} · 👥 {c.alumnos}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )
    }
  }

  return (
    <CoachLayout
      sections={SECTIONS}
      activeSection={activeSection}
      onSectionChange={setActiveSection}
    >
      {renderContent()}
    </CoachLayout>
  )
}

export default CoachDashboard
