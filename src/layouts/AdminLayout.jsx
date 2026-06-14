// src/layouts/AdminLayout.jsx
// Layout base del Administrador – color principal: Morado (#2E1A47)

import { NavLink, useNavigate } from 'react-router-dom'
import { clearSession, getStoredUser } from '../services/auth.service'

function AdminLayout({ children, activeSection, onSectionChange, sections }) {
  const navigate = useNavigate()
  const user     = getStoredUser()

  function handleLogout() {
    clearSession()
    navigate('/login', { replace: true })
  }

  return (
    <div className="dashboard-wrapper">
      {/* ── HEADER ──────────────────────────────────────────── */}
      <header className="sc-header" style={{ background: 'linear-gradient(135deg, #2E1A47, #3b2459)' }}>
        <div className="sc-header-brand">
          {/* Logo como ícono SVG cuando no hay imagen */}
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
            <div className="sc-header-subtitle">Panel Administrador</div>
          </div>
        </div>

        <div className="sc-header-actions">
          <span className="sc-header-username">
            👤 {user?.full_name || user?.email || 'Admin'}
          </span>
          <NavLink
            to="/perfil"
            style={{
              background: 'rgba(242,183,5,0.15)', border: '1px solid rgba(242,183,5,0.4)',
              color: '#F2B705', borderRadius: 8, padding: '7px 14px',
              fontSize: '0.82rem', fontWeight: 600, textDecoration: 'none',
              transition: 'background 0.2s',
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
      <nav className="sc-navbar" style={{ background: '#3b2459' }}>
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
      <footer className="sc-footer" style={{ background: '#2E1A47' }}>
        © 2026 SportClub – Todos los derechos reservados.
      </footer>
    </div>
  )
}

export default AdminLayout
