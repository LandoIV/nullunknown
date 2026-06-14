// src/pages/Login.jsx
// Página de inicio de sesión conectada al backend.

import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { login, saveSession, isAuthenticated, getStoredUser } from '../services/auth.service'

function Login() {
  const navigate = useNavigate()

  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')
  const [errors,   setErrors]   = useState({})

  // Si ya hay sesión, redirigir automáticamente
  if (isAuthenticated()) {
    const user = getStoredUser()
    if (user?.role === 'admin') { navigate('/admin',  { replace: true }); return null }
    if (user?.role === 'coach') { navigate('/coach',  { replace: true }); return null }
    navigate('/user', { replace: true }); return null
  }

  function validate() {
    const newErrors = {}
    if (!email.trim()) {
      newErrors.email = 'El correo es obligatorio.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Ingresa un correo válido.'
    }
    if (!password) {
      newErrors.password = 'La contraseña es obligatoria.'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!validate()) return

    setLoading(true)
    try {
      const result = await login(email.trim(), password)

      if (!result.ok) {
        setError(result.message)
        return
      }

      saveSession(result.token, result.user)

      const role = result.user.role
      if      (role === 'admin') navigate('/admin',  { replace: true })
      else if (role === 'coach') navigate('/coach',  { replace: true })
      else                       navigate('/user',   { replace: true })

    } catch {
      setError('No se pudo conectar con el servidor. Verifica que el backend esté activo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        {/* Logo placeholder (SVG inline cuando no hay imagen) */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{
            width: 72, height: 72, borderRadius: '50%',
            background: 'linear-gradient(135deg, #F2B705, #d97706)',
            margin: '0 auto 12px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '2rem', fontWeight: 800, color: '#1c1c1c',
          }}>
            SC
          </div>
        </div>

        <h1 className="auth-title">SportClub</h1>
        <p className="auth-subtitle">Tu mejor versión comienza hoy</p>

        {error && <div className="auth-alert error">{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <label className="auth-label">Correo Electrónico</label>
          <input
            type="email"
            className={`auth-input ${errors.email ? 'is-invalid' : ''}`}
            placeholder="ejemplo@correo.com"
            value={email}
            onChange={e => { setEmail(e.target.value); setErrors(p => ({ ...p, email: '' })) }}
            autoComplete="email"
          />
          {errors.email && <p className="auth-error-text">{errors.email}</p>}

          <label className="auth-label">Contraseña</label>
          <input
            type="password"
            className={`auth-input ${errors.password ? 'is-invalid' : ''}`}
            placeholder="••••••••"
            value={password}
            onChange={e => { setPassword(e.target.value); setErrors(p => ({ ...p, password: '' })) }}
            autoComplete="current-password"
          />
          {errors.password && <p className="auth-error-text">{errors.password}</p>}

          <button type="submit" className="auth-btn-primary" disabled={loading}>
            {loading ? 'Ingresando...' : 'Iniciar Sesión'}
          </button>
        </form>

        <div className="auth-links">
          <Link to="/registro">¿No tienes cuenta? Regístrate</Link>
        </div>

        {/* Usuarios de prueba */}
        <div style={{
          marginTop: 24,
          padding: '14px',
          background: 'rgba(255,255,255,0.04)',
          borderRadius: 10,
          border: '1px solid rgba(255,255,255,0.08)',
        }}>
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.7rem', textAlign: 'center', marginBottom: 8, fontWeight: 700, letterSpacing: 1 }}>
            USUARIOS DE PRUEBA
          </p>
          {[
            { label: 'Usuario',        email: 'user1@demo.cl',   color: '#3b82f6' },
            { label: 'Coach',          email: 'coach1@demo.cl',   color: '#10b981' },
            { label: 'Administrador',  email: 'admin1@demo.cl',   color: '#a855f7' },
          ].map(({ label, email: em, color }) => (
            <button
              key={em}
              onClick={() => { setEmail(em); setPassword('12345678'); setError(''); setErrors({}) }}
              style={{
                width: '100%', marginBottom: 6, padding: '8px 12px',
                background: `${color}22`, border: `1px solid ${color}44`,
                borderRadius: 8, color: color, fontSize: '0.78rem', fontWeight: 600,
                cursor: 'pointer', textAlign: 'left',
              }}
            >
              {label} – {em}
            </button>
          ))}
          <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.68rem', textAlign: 'center', marginTop: 6 }}>
            Contraseña: 12345678
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login
