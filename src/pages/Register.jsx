// src/pages/Register.jsx
// Página de registro de nuevos usuarios.

import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { register } from '../services/auth.service'

function Register() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    fullName:     '',
    email:        '',
    password:     '',
    confirmPass:  '',
    sport:        '',
  })

  const [errors,  setErrors]  = useState({})
  const [alert,   setAlert]   = useState({ msg: '', type: '' })
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
    setErrors(prev => ({ ...prev, [name]: '' }))
  }

  function validate() {
    const newErrors = {}

    if (!form.fullName.trim())
      newErrors.fullName = 'El nombre completo es obligatorio.'

    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      newErrors.email = 'Ingresa un correo electrónico válido.'

    if (!form.password || form.password.length < 8)
      newErrors.password = 'La contraseña debe tener mínimo 8 caracteres.'

    if (form.password !== form.confirmPass)
      newErrors.confirmPass = 'Las contraseñas no coinciden.'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setAlert({ msg: '', type: '' })
    if (!validate()) return

    setLoading(true)
    try {
      const result = await register(
        form.fullName.trim(),
        form.email.trim(),
        form.password,
        form.sport.trim(),
      )

      if (!result.ok) {
        setAlert({ msg: result.message, type: 'error' })
        return
      }

      setAlert({ msg: '¡Cuenta creada exitosamente! Redirigiendo al inicio de sesión...', type: 'success' })
      setTimeout(() => navigate('/login'), 2000)

    } catch {
      setAlert({ msg: 'No se pudo conectar con el servidor.', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card" style={{ maxWidth: 460 }}>
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <div style={{
            width: 60, height: 60, borderRadius: '50%',
            background: 'linear-gradient(135deg, #F2B705, #d97706)',
            margin: '0 auto 10px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.4rem', fontWeight: 800, color: '#1c1c1c',
          }}>
            SC
          </div>
        </div>

        <h1 className="auth-title" style={{ fontSize: '1.3rem' }}>Crear Cuenta</h1>
        <p className="auth-subtitle">Únete a SportClub hoy</p>

        {alert.msg && <div className={`auth-alert ${alert.type}`}>{alert.msg}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <label className="auth-label">Nombre Completo *</label>
          <input
            type="text"
            name="fullName"
            className={`auth-input ${errors.fullName ? 'is-invalid' : ''}`}
            placeholder="Tu nombre completo"
            value={form.fullName}
            onChange={handleChange}
          />
          {errors.fullName && <p className="auth-error-text">{errors.fullName}</p>}

          <label className="auth-label">Correo Electrónico *</label>
          <input
            type="email"
            name="email"
            className={`auth-input ${errors.email ? 'is-invalid' : ''}`}
            placeholder="ejemplo@correo.com"
            value={form.email}
            onChange={handleChange}
          />
          {errors.email && <p className="auth-error-text">{errors.email}</p>}

          <label className="auth-label">Contraseña *</label>
          <input
            type="password"
            name="password"
            className={`auth-input ${errors.password ? 'is-invalid' : ''}`}
            placeholder="Mínimo 8 caracteres"
            value={form.password}
            onChange={handleChange}
          />
          {errors.password && <p className="auth-error-text">{errors.password}</p>}

          <label className="auth-label">Confirmar Contraseña *</label>
          <input
            type="password"
            name="confirmPass"
            className={`auth-input ${errors.confirmPass ? 'is-invalid' : ''}`}
            placeholder="Repite tu contraseña"
            value={form.confirmPass}
            onChange={handleChange}
          />
          {errors.confirmPass && <p className="auth-error-text">{errors.confirmPass}</p>}

          <label className="auth-label">Deporte Favorito (opcional)</label>
          <input
            type="text"
            name="sport"
            className="auth-input"
            placeholder="Ej: Fútbol, Natación, Yoga..."
            value={form.sport}
            onChange={handleChange}
          />

          <button type="submit" className="auth-btn-primary" disabled={loading}>
            {loading ? 'Registrando...' : 'Crear Cuenta'}
          </button>
        </form>

        <div className="auth-links">
          <Link to="/login">¿Ya tienes cuenta? Inicia sesión</Link>
        </div>
      </div>
    </div>
  )
}

export default Register
