// src/pages/user/UserDashboard.jsx
// Dashboard del Usuario final – color principal: Azul (#1d4ed8)

import { useState, useEffect } from 'react'
import UserLayout from '../../layouts/UserLayout'
import { getStoredUser, getMyProfile } from '../../services/auth.service'

// ─── Secciones del navbar ────────────────────────────────────────────────────
const SECTIONS = [
  { key: 'inicio',    icon: '🏠', label: 'Inicio'    },
  { key: 'clases',    icon: '📚', label: 'Clases'    },
  { key: 'reservas',  icon: '📋', label: 'Reservas'  },
  { key: 'progresos', icon: '📈', label: 'Progresos' },
]

// ─── Datos estáticos de ejemplo ──────────────────────────────────────────────
const CLASES_DISPONIBLES = [
  { nombre: 'Entrenamiento Funcional', coach: 'Carlos López',  dia: 'Lunes',   hora: '19:00', cupos: 3  },
  { nombre: 'Spinning',                coach: 'Ana Torres',    dia: 'Martes',  hora: '18:00', cupos: 5  },
  { nombre: 'Yoga',                    coach: 'María García',  dia: 'Miércoles', hora: '10:00', cupos: 8 },
  { nombre: 'Crossfit',                coach: 'Pedro Rojas',   dia: 'Jueves',  hora: '20:00', cupos: 2  },
]

const RESERVAS = [
  { clase: 'Entrenamiento Funcional', dia: 'Lunes 19:00',   estado: 'Confirmada' },
  { clase: 'Yoga',                    dia: 'Miércoles 10:00', estado: 'Confirmada' },
]

const PROGRESOS = [
  { mes: 'Abril',  clases: 8,  sesiones: 6, logro: 'Constancia inicial 🌱' },
  { mes: 'Mayo',   clases: 10, sesiones: 9, logro: 'Mejora de resistencia 💪' },
  { mes: 'Junio',  clases: 12, sesiones: 11, logro: 'Nivel intermedio 🏅' },
]

function UserDashboard() {
  const storedUser = getStoredUser()

  const [profile,       setProfile]       = useState(storedUser)
  const [activeSection, setActiveSection] = useState('inicio')

  useEffect(() => {
    async function loadProfile() {
      const result = await getMyProfile()
      if (result.ok) {
        setProfile(result.user)
      }
    }
    loadProfile()
  }, [])

  function renderContent() {
    switch (activeSection) {

      case 'clases':
        return (
          <>
            <div className="bienvenida-box" style={{ borderColor: '#1d4ed8' }}>
              <h2 style={{ color: '#1d4ed8' }}>📚 Clases Disponibles</h2>
              <p>Explora las clases disponibles y reserva tu lugar.</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
              {CLASES_DISPONIBLES.map(clase => (
                <div key={clase.nombre} className="section-box" style={{ borderTop: '4px solid #1d4ed8', marginBottom: 0 }}>
                  <h3 style={{ color: '#1d4ed8', borderBottom: 'none', paddingBottom: 0, fontSize: '1rem' }}>
                    🏃 {clase.nombre}
                  </h3>
                  <div style={{ marginTop: 12 }}>
                    {[
                      { icon: '👤', label: 'Coach',  value: clase.coach },
                      { icon: '📅', label: 'Día',    value: clase.dia   },
                      { icon: '⏰', label: 'Hora',   value: clase.hora  },
                      { icon: '🪑', label: 'Cupos',  value: clase.cupos },
                    ].map(({ icon, label, value }) => (
                      <div key={label} style={{
                        display: 'flex', justifyContent: 'space-between',
                        padding: '7px 0', borderBottom: '1px solid #eff6ff',
                        fontSize: '0.875rem',
                      }}>
                        <span style={{ color: '#64748b' }}>{icon} {label}</span>
                        <span style={{ fontWeight: 600 }}>{value}</span>
                      </div>
                    ))}
                  </div>
                  <button style={{
                    width: '100%', marginTop: 16, padding: '9px',
                    background: '#1d4ed8', color: '#fff', border: 'none',
                    borderRadius: 8, fontWeight: 700, cursor: 'pointer', fontSize: '0.85rem',
                  }}>
                    Reservar cupo
                  </button>
                </div>
              ))}
            </div>
          </>
        )

      case 'reservas':
        return (
          <>
            <div className="bienvenida-box" style={{ borderColor: '#1d4ed8' }}>
              <h2 style={{ color: '#1d4ed8' }}>📋 Mis Reservas</h2>
              <p>Clases que tienes confirmadas para esta semana.</p>
            </div>
            <div className="section-box">
              <h3>Reservas Activas</h3>
              <table className="sc-table">
                <thead style={{ background: '#1d4ed8' }}>
                  <tr>
                    <th>Clase</th>
                    <th>Día y Hora</th>
                    <th>Estado</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {RESERVAS.map((r, i) => (
                    <tr key={i}>
                      <td style={{ fontWeight: 600 }}>{r.clase}</td>
                      <td>{r.dia}</td>
                      <td>
                        <span style={{
                          background: '#dbeafe', color: '#1e40af',
                          padding: '3px 10px', borderRadius: 20,
                          fontSize: '0.72rem', fontWeight: 700,
                        }}>
                          {r.estado}
                        </span>
                      </td>
                      <td>
                        <button style={{
                          background: '#fee2e2', color: '#b91c1c', border: 'none',
                          borderRadius: 6, padding: '4px 12px',
                          fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer',
                        }}>
                          Cancelar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )

      case 'progresos':
        return (
          <>
            <div className="bienvenida-box" style={{ borderColor: '#1d4ed8' }}>
              <h2 style={{ color: '#1d4ed8' }}>📈 Mis Progresos</h2>
              <p>Seguimiento de tu actividad y logros en SportClub.</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20 }}>
              {PROGRESOS.map(p => (
                <div key={p.mes} className="section-box" style={{ borderTop: '4px solid #1d4ed8', marginBottom: 0 }}>
                  <div style={{ fontWeight: 700, color: '#1d4ed8', fontSize: '1.1rem', marginBottom: 12 }}>
                    {p.mes}
                  </div>
                  <div style={{
                    display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14,
                  }}>
                    {[
                      { label: 'Clases disponibles', value: p.clases },
                      { label: 'Sesiones asistidas', value: p.sesiones },
                    ].map(({ label, value }) => (
                      <div key={label} style={{
                        background: '#eff6ff', borderRadius: 8, padding: '12px',
                        textAlign: 'center',
                      }}>
                        <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#1d4ed8' }}>{value}</div>
                        <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: 2 }}>{label}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{
                    background: '#dbeafe', borderRadius: 8, padding: '8px 12px',
                    fontSize: '0.82rem', color: '#1e40af', fontWeight: 600, textAlign: 'center',
                  }}>
                    {p.logro}
                  </div>
                </div>
              ))}
            </div>
          </>
        )

      // Inicio (default)
      default:
        return (
          <>
            <div className="bienvenida-box" style={{ borderColor: '#1d4ed8' }}>
              <h2 style={{ color: '#1d4ed8' }}>
                ¡Hola, {profile?.full_name || 'Usuario'}! 👋
              </h2>
              <p>
                Bienvenido a <strong>SportClub</strong>. Tu mejor versión comienza hoy.
                Aquí puedes ver tus clases, reservas y progresos.
              </p>
            </div>

            {/* Resumen */}
            <div className="summary-cards">
              {[
                { icon: '📋', label: 'Reservas Activas', value: RESERVAS.length,            color: '#1d4ed8' },
                { icon: '📚', label: 'Clases Disponibles', value: CLASES_DISPONIBLES.length, color: '#0891b2' },
                { icon: '📈', label: 'Meses de Progreso',  value: PROGRESOS.length,          color: '#7c3aed' },
              ].map(({ icon, label, value, color }) => (
                <div key={label} className="summary-card" style={{ borderTop: `4px solid ${color}` }}>
                  <div className="card-icon">{icon}</div>
                  <h4>{label}</h4>
                  <div className="card-number" style={{ color }}>{value}</div>
                </div>
              ))}
            </div>

            {/* Mis Reservas */}
            <div className="section-box">
              <h3>📋 Mis Próximas Clases</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {RESERVAS.map((r, i) => (
                  <div key={i} style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    background: '#eff6ff', borderRadius: 10, padding: '14px 18px',
                    borderLeft: '4px solid #1d4ed8',
                  }}>
                    <div>
                      <div style={{ fontWeight: 700, color: '#1e293b' }}>{r.clase}</div>
                      <div style={{ fontSize: '0.82rem', color: '#64748b' }}>📅 {r.dia}</div>
                    </div>
                    <span style={{
                      background: '#dbeafe', color: '#1e40af',
                      padding: '4px 12px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 700,
                    }}>
                      {r.estado}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Última sesión */}
            <div className="section-box">
              <h3>🏅 Último Logro</h3>
              <div style={{
                background: 'linear-gradient(135deg, #1d4ed8, #7c3aed)',
                borderRadius: 12, padding: '24px',
                color: '#fff', textAlign: 'center',
              }}>
                <div style={{ fontSize: '2.5rem', marginBottom: 10 }}>🏅</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 6 }}>
                  Nivel Intermedio Alcanzado
                </div>
                <div style={{ fontSize: '0.85rem', opacity: 0.85 }}>
                  11 de 12 sesiones completadas en Junio
                </div>
              </div>
            </div>
          </>
        )
    }
  }

  return (
    <UserLayout
      sections={SECTIONS}
      activeSection={activeSection}
      onSectionChange={setActiveSection}
    >
      {renderContent()}
    </UserLayout>
  )
}

export default UserDashboard
