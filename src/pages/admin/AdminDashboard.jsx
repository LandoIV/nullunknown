// src/pages/admin/AdminDashboard.jsx
// Dashboard del Administrador con CRUD completo de usuarios.
// Usa React-Bootstrap para modales y SweetAlert2 para confirmaciones/eliminaciones.

import { useState, useEffect, useCallback } from 'react'
import { Modal, Button, Form, Alert } from 'react-bootstrap'
import Swal from 'sweetalert2'
import AdminLayout from '../../layouts/AdminLayout'
import { getToken } from '../../services/auth.service'

import {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} from '../../services/user.service'

// ─── Secciones del navbar ────────────────────────────────────────────────────
const SECTIONS = [
  { key: 'usuarios',  icon: '👥', label: 'Gestión de Usuarios' },
  { key: 'deportes',  icon: '🏅', label: 'Gestión de Deportes' },
  { key: 'resumen',   icon: '📊', label: 'Resumen' },
]

// ─── Utilidades ─────────────────────────────────────────────────────────────
function formatDate(str) {
  if (!str) return '—'
  const d = new Date(str)
  if (isNaN(d)) return str
  return `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()}`
}

function RoleBadge({ role }) {
  const cls = { admin: 'admin', coach: 'coach', user: 'user' }[role] || 'user'
  return <span className={`role-badge ${cls}`}>{role}</span>
}

function Toast({ message, visible }) {
  if (!visible) return null
  return <div className="sc-toast">{message}</div>
}

// ─── Formulario inicial vacío ────────────────────────────────────────────────
const EMPTY_FORM = {
  full_name:    '',
  email:        '',
  role:         'user',
  password:     '',
  confirmPass:  '',
}

// ─── Componente principal ────────────────────────────────────────────────────
function AdminDashboard() {
  const token = getToken()

  // Estado de la lista
  const [users,   setUsers]   = useState([])
  const [loading, setLoading] = useState(true)

  // Estado del modal
  const [showModal,  setShowModal]  = useState(false)
  const [editingId,  setEditingId]  = useState(null)
  const [modalForm,  setModalForm]  = useState(EMPTY_FORM)
  const [modalErrors,setModalErrors]= useState({})
  const [modalAlert, setModalAlert] = useState({ msg: '', type: '' })
  const [saving,     setSaving]     = useState(false)

  // Toast
  const [toast, setToast] = useState({ msg: '', visible: false })

  // Sección activa del navbar
  const [activeSection, setActiveSection] = useState('usuarios')

  // ── Cargar usuarios ──────────────────────────────────────────────────────
  const loadUsers = useCallback(async () => {
    setLoading(true)
    const result = await getUsers(token)
    setLoading(false)
    if (result.ok) setUsers(result.users)
    else showToast('Error al cargar usuarios: ' + result.message)
  }, [token])

  useEffect(() => { loadUsers() }, [loadUsers])

  // ── Toast ────────────────────────────────────────────────────────────────
  function showToast(msg) {
    setToast({ msg, visible: true })
    setTimeout(() => setToast({ msg: '', visible: false }), 2800)
  }

  // ── Resumen ──────────────────────────────────────────────────────────────
  const totalUsers  = users.filter(u => u.role === 'user').length
  const totalCoaches = users.filter(u => u.role === 'coach').length
  const totalAdmins  = users.filter(u => u.role === 'admin').length

  // ── Abrir modal "Nuevo usuario" ─────────────────────────────────────────
  function openCreateModal() {
    setEditingId(null)
    setModalForm(EMPTY_FORM)
    setModalErrors({})
    setModalAlert({ msg: '', type: '' })
    setShowModal(true)
  }

  // ── Abrir modal "Editar usuario" ────────────────────────────────────────
  async function openEditModal(userId) {
    setModalErrors({})
    setModalAlert({ msg: '', type: '' })
    const result = await getUserById(token, userId)
    if (!result.ok) { showToast('No se pudo cargar el usuario.'); return }
    const u = result.user
    setEditingId(userId)
    setModalForm({
      full_name:   u.full_name || '',
      email:       u.email     || '',
      role:        u.role      || 'user',
      password:    '',
      confirmPass: '',
    })
    setShowModal(true)
  }

  // ── Cerrar modal ─────────────────────────────────────────────────────────
  function closeModal() {
    if (saving) return
    setShowModal(false)
  }

  // ── Manejar cambios en el formulario modal ───────────────────────────────
  function handleModalChange(e) {
    const { name, value } = e.target
    setModalForm(prev => ({ ...prev, [name]: value }))
    setModalErrors(prev => ({ ...prev, [name]: '' }))
  }

  // ── Validar formulario modal ─────────────────────────────────────────────
  function validateModal() {
    const newErrors = {}

    if (!modalForm.full_name.trim())
      newErrors.full_name = 'El nombre completo es obligatorio.'

    if (!modalForm.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(modalForm.email))
      newErrors.email = 'Ingresa un correo electrónico válido.'

    // Contraseña obligatoria solo al crear
    if (!editingId) {
      if (!modalForm.password || modalForm.password.length < 8)
        newErrors.password = 'La contraseña debe tener mínimo 8 caracteres.'
      if (modalForm.password !== modalForm.confirmPass)
        newErrors.confirmPass = 'Las contraseñas no coinciden.'
    } else {
      // Al editar, si se escribe algo en contraseña hay que confirmarla
      if (modalForm.password) {
        if (modalForm.password.length < 8)
          newErrors.password = 'La contraseña debe tener mínimo 8 caracteres.'
        if (modalForm.password !== modalForm.confirmPass)
          newErrors.confirmPass = 'Las contraseñas no coinciden.'
      }
    }

    setModalErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // ── Guardar usuario (crear o editar) ────────────────────────────────────
  async function handleSaveUser() {
    setModalAlert({ msg: '', type: '' })
    if (!validateModal()) return

    setSaving(true)
    try {
      const payload = {
        full_name: modalForm.full_name.trim(),
        email:     modalForm.email.trim(),
        role:      modalForm.role,
      }
      if (!editingId || modalForm.password)
        payload.password = modalForm.password

      let result
      if (editingId) {
        result = await updateUser(token, editingId, payload)
      } else {
        result = await createUser(token, payload)
      }

      if (!result.ok) {
        setModalAlert({ msg: result.message, type: 'danger' })
        return
      }

      setShowModal(false)
      showToast(editingId ? '✅ Usuario actualizado correctamente.' : '✅ Usuario creado correctamente.')
      await loadUsers()

    } catch {
      setModalAlert({ msg: 'Error de conexión con el servidor.', type: 'danger' })
    } finally {
      setSaving(false)
    }
  }

  // ── Eliminar usuario con SweetAlert2 ────────────────────────────────────
  async function handleDeleteUser(userId, userName) {
    const result = await Swal.fire({
      title:              '¿Eliminar usuario?',
      html:               `<span style="color:#64748b">¿Estás seguro de que deseas eliminar a <strong>${userName}</strong>? Esta acción no se puede deshacer.</span>`,
      icon:               'warning',
      showCancelButton:   true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor:  '#64748b',
      confirmButtonText:  'Sí, eliminar',
      cancelButtonText:   'Cancelar',
      borderRadius:       '14px',
    })

    if (!result.isConfirmed) return

    const deleteResult = await deleteUser(token, userId)

    if (deleteResult.ok) {
      await Swal.fire({
        title:             '¡Eliminado!',
        text:              'El usuario ha sido eliminado correctamente.',
        icon:              'success',
        confirmButtonColor:'#2E1A47',
        timer:             1800,
        showConfirmButton: false,
      })
      await loadUsers()
    } else {
      Swal.fire({
        title:             'Error',
        text:              deleteResult.message,
        icon:              'error',
        confirmButtonColor:'#2E1A47',
      })
    }
  }

  // ── Renderizar contenido según sección activa ────────────────────────────
  function renderContent() {
    if (activeSection === 'resumen') {  if (activeSection === 'deportes') {
    return <AdminSportsManagement />
  }

      return (
        <>
          <div className="bienvenida-box" style={{ borderColor: '#2E1A47' }}>
            <h2 style={{ color: '#2E1A47' }}>
              📊 Resumen del Sistema
            </h2>
            <p>Vista general de los usuarios registrados en SportClub.</p>
          </div>

          <div className="summary-cards">
            {[
              { icon: '👥', label: 'Usuarios',        value: totalUsers,   color: '#3b82f6' },
              { icon: '🏋️', label: 'Coaches',         value: totalCoaches, color: '#059669' },
              { icon: '👑', label: 'Administradores', value: totalAdmins,  color: '#7c3aed' },
              { icon: '📋', label: 'Total Registros', value: users.length, color: '#F2B705' },
            ].map(({ icon, label, value, color }) => (
              <div key={label} className="summary-card">
                <div className="card-icon">{icon}</div>
                <h4>{label}</h4>
                <div className="card-number" style={{ color }}>{value}</div>
                <style>{`.summary-card::before { background: ${color}; }`}</style>
              </div>
            ))}
          </div>
        </>
      )
    }

    // Sección: Gestión de Usuarios
    return (
      <>
        <div className="bienvenida-box" style={{ borderColor: '#2E1A47' }}>
          <h2 style={{ color: '#2E1A47' }}>
            👥 Gestión de Usuarios
          </h2>
          <p>Administra los usuarios del sistema: crea, edita o elimina registros.</p>
        </div>

        {/* Tarjetas resumen rápido */}
        <div className="summary-cards" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
          {[
            { icon: '👥', label: 'Usuarios',        value: totalUsers,   color: '#3b82f6' },
            { icon: '🏋️', label: 'Coaches',         value: totalCoaches, color: '#059669' },
            { icon: '👑', label: 'Administradores', value: totalAdmins,  color: '#7c3aed' },
          ].map(({ icon, label, value, color }) => (
            <div key={label} className="summary-card" style={{ borderTop: `4px solid ${color}` }}>
              <div className="card-icon">{icon}</div>
              <h4>{label}</h4>
              <div className="card-number" style={{ color }}>{value}</div>
            </div>
          ))}
        </div>

        {/* Tabla de usuarios */}
        <div className="section-box">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ marginBottom: 0, border: 'none', paddingBottom: 0 }}>
              📋 Lista de Usuarios
            </h3>
            <button
              onClick={openCreateModal}
              style={{
                background: '#2E1A47', color: '#fff', border: 'none',
                borderRadius: 8, padding: '9px 18px',
                fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 6,
              }}
            >
              + Nuevo Usuario
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="sc-table">
              <thead style={{ background: '#2E1A47' }}>
                <tr>
                  <th>ID</th>
                  <th>Nombre Completo</th>
                  <th>Correo</th>
                  <th>Rol</th>
                  <th>Registro</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: 28, color: '#94a3b8' }}>
                      Cargando usuarios...
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: 28, color: '#94a3b8' }}>
                      Sin usuarios registrados.
                    </td>
                  </tr>
                ) : (
                  users.map(u => (
                    <tr key={u.id}>
                      <td style={{ color: '#94a3b8', fontWeight: 600 }}>#{u.id}</td>
                      <td style={{ fontWeight: 600 }}>{u.full_name || '—'}</td>
                      <td>{(u.email || '').toLowerCase()}</td>
                      <td><RoleBadge role={u.role} /></td>
                      <td style={{ color: '#64748b' }}>{formatDate(u.created_at)}</td>
                      <td>
                        <button
                          className="btn-action edit"
                          onClick={() => openEditModal(u.id)}
                        >
                          ✏️ Editar
                        </button>
                        <button
                          className="btn-action delete"
                          onClick={() => handleDeleteUser(u.id, u.full_name || u.email)}
                        >
                          🗑️ Eliminar
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </>
    )
  }

  return (
    <AdminLayout
      sections={SECTIONS}
      activeSection={activeSection}
      onSectionChange={setActiveSection}
    >
      {renderContent()}

      {/* ── MODAL CREAR / EDITAR (React-Bootstrap) ──────────────── */}
      <Modal show={showModal} onHide={closeModal} centered size="lg">
        <Modal.Header
          closeButton
          style={{ background: '#2E1A47', color: '#fff', borderBottom: 'none' }}
        >
          <Modal.Title style={{ fontSize: '1rem', fontWeight: 700 }}>
            {editingId ? '✏️ Editar Usuario' : '+ Nuevo Usuario'}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body style={{ padding: '28px 32px' }}>
          {modalAlert.msg && (
            <Alert variant={modalAlert.type} style={{ fontSize: '0.85rem' }}>
              {modalAlert.msg}
            </Alert>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>

            {/* Nombre */}
            <Form.Group style={{ gridColumn: '1 / -1' }}>
              <Form.Label style={{ fontWeight: 600, fontSize: '0.82rem', color: '#475569' }}>
                Nombre Completo *
              </Form.Label>
              <Form.Control
                type="text"
                name="full_name"
                placeholder="Ej: Juan Pérez"
                value={modalForm.full_name}
                onChange={handleModalChange}
                isInvalid={!!modalErrors.full_name}
              />
              <Form.Control.Feedback type="invalid">
                {modalErrors.full_name}
              </Form.Control.Feedback>
            </Form.Group>

            {/* Email */}
            <Form.Group>
              <Form.Label style={{ fontWeight: 600, fontSize: '0.82rem', color: '#475569' }}>
                Correo Electrónico *
              </Form.Label>
              <Form.Control
                type="email"
                name="email"
                placeholder="correo@ejemplo.cl"
                value={modalForm.email}
                onChange={handleModalChange}
                isInvalid={!!modalErrors.email}
              />
              <Form.Control.Feedback type="invalid">
                {modalErrors.email}
              </Form.Control.Feedback>
            </Form.Group>

            {/* Rol */}
            <Form.Group>
              <Form.Label style={{ fontWeight: 600, fontSize: '0.82rem', color: '#475569' }}>
                Rol
              </Form.Label>
              <Form.Select
                name="role"
                value={modalForm.role}
                onChange={handleModalChange}
              >
                <option value="user">Usuario</option>
                <option value="coach">Coach</option>
                <option value="admin">Administrador</option>
              </Form.Select>
            </Form.Group>

            {/* Contraseña */}
            <Form.Group>
              <Form.Label style={{ fontWeight: 600, fontSize: '0.82rem', color: '#475569' }}>
                Contraseña {editingId ? '(dejar vacío para no cambiar)' : '*'}
              </Form.Label>
              <Form.Control
                type="password"
                name="password"
                placeholder={editingId ? 'Nueva contraseña (opcional)' : 'Mínimo 8 caracteres'}
                value={modalForm.password}
                onChange={handleModalChange}
                isInvalid={!!modalErrors.password}
              />
              <Form.Control.Feedback type="invalid">
                {modalErrors.password}
              </Form.Control.Feedback>
            </Form.Group>

            {/* Confirmar contraseña */}
            <Form.Group>
              <Form.Label style={{ fontWeight: 600, fontSize: '0.82rem', color: '#475569' }}>
                Confirmar Contraseña {editingId && !modalForm.password ? '' : '*'}
              </Form.Label>
              <Form.Control
                type="password"
                name="confirmPass"
                placeholder="Repetir contraseña"
                value={modalForm.confirmPass}
                onChange={handleModalChange}
                isInvalid={!!modalErrors.confirmPass}
                disabled={editingId && !modalForm.password}
              />
              <Form.Control.Feedback type="invalid">
                {modalErrors.confirmPass}
              </Form.Control.Feedback>
            </Form.Group>

          </div>
        </Modal.Body>

        <Modal.Footer style={{ borderTop: '1px solid #e2e8f0', padding: '16px 32px' }}>
          <Button variant="outline-secondary" onClick={closeModal} disabled={saving}>
            Cancelar
          </Button>
          <Button
            onClick={handleSaveUser}
            disabled={saving}
            style={{ background: '#2E1A47', border: 'none', fontWeight: 600 }}
          >
            {saving ? 'Guardando...' : 'Guardar'}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Toast */}
      <Toast message={toast.msg} visible={toast.visible} />
    </AdminLayout>
  )
}

export default AdminDashboard
