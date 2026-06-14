// src/layouts/UserLayout.jsx
// Layout base del Usuario – color principal: Azul (#1d4ed8)

import { NavLink, useNavigate } from 'react-router-dom'
import { clearSession, getStoredUser } from '../services/auth.service'

function UserLayout({ children, activeSection, onSectionChange, sections }) {
  const navigate = useNavigate()
  const user     = getStoredUser()

  function handleLogout() {
    clearSession()
    navigate('/login', { replace: true })
  }

  return (
    <div className="dashboard-wrapper">
      {/* ── HEADER ──────────────────────────────────────────── */}
      <header className="sc-header" style={{ background: 'linear-gradient(135deg, #1e3a8a, #1d4ed8)' }}>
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
            <div className="sc-header-subtitle">Portal del Usuario</div>
          </div>
        </div>

        <div className="sc-header-actions">
          <span className="sc-header-username" style={{ color: '#bfdbfe' }}>
            👤 {user?.full_name || user?.email || 'Usuario'}
          </span>
          <NavLink
            to="/perfil"
            style={{
              background: 'rgba(59,130,246,0.25)', border: '1px solid rgba(59,130,246,0.5)',
              color: '#bfdbfe', borderRadius: 8, padding: '7px 14px',
              fontSize: '0.82rem', fontWeight: 600, textDecoration: 'none',
            }}
          >
            Mi Perfil
          </NavLink>
          <button
            onClick={handleLogout}
            style={{
              background: 'linear-gradient(135deg, #dc2626, #b91c1c)',
              color: '#fff', border: 'none', borderRadius: 8,
              padding: '7px 14px', fontSize: '0.82rem', fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Cerrar Sesión
          </button>
        </div>
      </header>

      {/* ── NAVBAR ──────────────────────────────────────────── */}
      <nav className="sc-navbar" style={{ background: '#1d4ed8' }}>
        <ul>
          {sections?.map(section => (
            <li key={section.key}>
              <a
                href="#"
                className={activeSection === section.key ? 'active' : ''}
                onClick={e => { e.preventDefault(); onSectionChange?.(section.key) }}
              >
                {section.icon} {section.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* ── CONTENIDO PRINCIPAL ─────────────────────────────── */}
      <main className="dashboard-main">
        {children}
      </main>

      {/* ── FOOTER ──────────────────────────────────────────── */}
      <footer className="sc-footer" style={{ background: '#1e3a8a' }}>
        © 2026 SportClub – Tu mejor versión comienza hoy.
      </footer>
    </div>
  )
}

export default UserLayout
