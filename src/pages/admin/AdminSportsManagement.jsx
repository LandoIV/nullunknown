// src/pages/admin/AdminSportsManagement.jsx
import { useEffect, useState, useCallback } from 'react'
import {
  Table,
  Button,
  Modal,
  Form,
  Badge,
  Spinner,
  FormCheck,
} from 'react-bootstrap'
import Swal from 'sweetalert2'
import {
  getSports,
  createSport,
  updateSport,
  deleteSport,
  updateSportStatus,
} from '../../services/sport.service'
import { getToken } from '../../services/auth.service'

// ── Utilidad: formatea una fecha ISO como "15 de Julio de 2026" ──────────────
const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]

function formatFecha(isoString) {
  if (!isoString) return '—'
  const d = new Date(isoString)
  const dia = String(d.getUTCDate()).padStart(2, '0')
  const mes = MESES[d.getUTCMonth()]
  const anio = d.getUTCFullYear()
  return `${dia} de ${mes} de ${anio}`
}

// ── Estado inicial del formulario ─────────────────────────────────────────────
const FORM_INICIAL = { name: '', objective: '', duration: '', status: true }

// ── Componente principal ──────────────────────────────────────────────────────
export default function AdminSportsManagement() {
  const token = getToken()

  const [deportes, setDeportes] = useState([])
  const [cargando, setCargando] = useState(false)

  // Modal crear / editar
  const [showModal, setShowModal] = useState(false)
  const [modoEditar, setModoEditar] = useState(false)
  const [deporteSeleccionado, setDeporteSeleccionado] = useState(null)
  const [form, setForm] = useState(FORM_INICIAL)
  const [errores, setErrores] = useState({})
  const [guardando, setGuardando] = useState(false)

  // ── Cargar deportes ─────────────────────────────────────────────────────────
  const cargarDeportes = useCallback(async () => {
    setCargando(true)
    const res = await getSports(token)
    if (res.ok) {
      setDeportes(res.sports)
    } else {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: res.message || 'No se pudo cargar la lista de deportes.',
        confirmButtonColor: '#7c3aed',
      })
    }
    setCargando(false)
  }, [token])

  useEffect(() => {
    cargarDeportes()
  }, [cargarDeportes])

  // ── Validar formulario ──────────────────────────────────────────────────────
  function validarForm() {
    const e = {}
    if (!form.name.trim()) e.name = 'El nombre es obligatorio.'
    if (!form.objective.trim()) e.objective = 'El objetivo es obligatorio.'
    if (!form.duration || isNaN(form.duration) || Number(form.duration) <= 0)
      e.duration = 'La duración es obligatoria y debe ser un número positivo.'
    return e
  }

  // ── Abrir modal crear ───────────────────────────────────────────────────────
  function abrirCrear() {
    setModoEditar(false)
    setDeporteSeleccionado(null)
    setForm(FORM_INICIAL)
    setErrores({})
    setShowModal(true)
  }

  // ── Abrir modal editar ──────────────────────────────────────────────────────
  function abrirEditar(deporte) {
    setModoEditar(true)
    setDeporteSeleccionado(deporte)
    setForm({
      name: deporte.name,
      objective: deporte.objective,
      duration: String(deporte.duration),
      status: deporte.status,
    })
    setErrores({})
    setShowModal(true)
  }

  // ── Guardar (crear o editar) ─────────────────────────────────────────────────
  async function handleGuardar() {
    const e = validarForm()
    if (Object.keys(e).length > 0) {
      setErrores(e)
      return
    }

    setGuardando(true)
    const payload = {
      name: form.name.trim(),
      objective: form.objective.trim(),
      duration: Number(form.duration),
      status: form.status,
    }

    let res
    if (modoEditar) {
      res = await updateSport(token, deporteSeleccionado.id, payload)
    } else {
      res = await createSport(token, payload)
    }

    setGuardando(false)

    if (res.ok) {
      setShowModal(false)
      await cargarDeportes()
      Swal.fire({
        icon: 'success',
        title: '¡Éxito!',
        text: modoEditar
          ? 'Deporte actualizado correctamente.'
          : 'Deporte creado correctamente.',
        confirmButtonColor: '#7c3aed',
        timer: 2000,
        timerProgressBar: true,
      })
    } else {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: res.message || 'No se pudo guardar el deporte.',
        confirmButtonColor: '#7c3aed',
      })
    }
  }

  // ── Eliminar ────────────────────────────────────────────────────────────────
  async function handleEliminar(deporte) {
    const confirm = await Swal.fire({
      icon: 'warning',
      title: '¿Estás seguro?',
      text: `¿Está seguro de eliminar el deporte "${deporte.name}"?`,
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6b7280',
    })

    if (!confirm.isConfirmed) return

    const res = await deleteSport(token, deporte.id)

    if (res.ok) {
      await cargarDeportes()
      Swal.fire({
        icon: 'success',
        title: 'Eliminado',
        text: 'El deporte fue eliminado correctamente.',
        confirmButtonColor: '#7c3aed',
        timer: 2000,
        timerProgressBar: true,
      })
    } else {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: res.message || 'No se pudo eliminar el deporte.',
        confirmButtonColor: '#7c3aed',
      })
    }
  }

  // ── Cambiar estado con Switch ────────────────────────────────────────────────
  async function handleToggleEstado(deporte) {
    const nuevoEstado = !deporte.status

    const res = await updateSportStatus(token, deporte.id, nuevoEstado)

    if (res.ok) {
      setDeportes((prev) =>
        prev.map((d) =>
          d.id === deporte.id ? { ...d, status: nuevoEstado } : d
        )
      )
      Swal.fire({
        icon: 'success',
        title: 'Estado actualizado',
        text: `El deporte ahora está ${nuevoEstado ? 'Activo' : 'Inactivo'}.`,
        confirmButtonColor: '#7c3aed',
        timer: 1500,
        timerProgressBar: true,
      })
    } else {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: res.message || 'No se pudo cambiar el estado.',
        confirmButtonColor: '#7c3aed',
      })
    }
  }

  // ── Cambios del formulario ───────────────────────────────────────────────────
  function handleChange(e) {
    const { name, value, type, checked } = e.target
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
    setErrores((prev) => ({ ...prev, [name]: undefined }))
  }

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <div className="p-4">
      {/* Encabezado */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-0" style={{ color: '#7c3aed' }}>
            Gestión de Deportes
          </h2>
          <small className="text-muted">
            Administra los deportes disponibles en SportClub
          </small>
        </div>
        <div className="d-flex gap-2">
          <Button
            variant="outline-secondary"
            onClick={cargarDeportes}
            disabled={cargando}
          >
            {cargando ? (
              <>
                <Spinner size="sm" className="me-1" /> Cargando…
              </>
            ) : (
              '🔄 Refrescar'
            )}
          </Button>
          <Button
            style={{ backgroundColor: '#7c3aed', border: 'none' }}
            onClick={abrirCrear}
          >
            + Nuevo Deporte
          </Button>
        </div>
      </div>

      {/* Tabla */}
      {cargando ? (
        <div className="text-center py-5">
          <Spinner animation="border" style={{ color: '#7c3aed' }} />
          <p className="mt-2 text-muted">Cargando deportes…</p>
        </div>
      ) : deportes.length === 0 ? (
        <div className="text-center py-5 text-muted">
          <p>No hay deportes registrados. ¡Crea el primero!</p>
        </div>
      ) : (
        <div className="table-responsive rounded shadow-sm">
          <Table bordered hover className="mb-0 align-middle">
            <thead style={{ backgroundColor: '#7c3aed', color: '#fff' }}>
              <tr>
                <th>#</th>
                <th>Nombre</th>
                <th>Objetivo</th>
                <th>Duración (min)</th>
                <th>Estado</th>
                <th>Fecha de Creación</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {deportes.map((deporte, idx) => (
                <tr key={deporte.id}>
                  <td>{idx + 1}</td>
                  <td className="fw-semibold">{deporte.name}</td>
                  <td style={{ maxWidth: 260 }}>{deporte.objective}</td>
                  <td>{deporte.duration} min</td>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      <FormCheck
                        type="switch"
                        id={`switch-${deporte.id}`}
                        checked={deporte.status}
                        onChange={() => handleToggleEstado(deporte)}
                        label=""
                      />
                      <Badge bg={deporte.status ? 'success' : 'secondary'}>
                        {deporte.status ? 'Activo' : 'Inactivo'}
                      </Badge>
                    </div>
                  </td>
                  <td>{formatFecha(deporte.created_at)}</td>
                  <td>
                    <div className="d-flex gap-2">
                      <Button
                        size="sm"
                        variant="outline-primary"
                        onClick={() => abrirEditar(deporte)}
                      >
                        ✏️ Editar
                      </Button>
                      <Button
                        size="sm"
                        variant="outline-danger"
                        onClick={() => handleEliminar(deporte)}
                      >
                        🗑️ Eliminar
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      )}

      {/* Modal Crear / Editar */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header
          closeButton
          style={{ backgroundColor: '#7c3aed', color: '#fff' }}
        >
          <Modal.Title>
            {modoEditar ? '✏️ Editar Deporte' : '➕ Nuevo Deporte'}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {/* Nombre */}
          <Form.Group className="mb-3">
            <Form.Label className="fw-semibold">
              Nombre <span className="text-danger">*</span>
            </Form.Label>
            <Form.Control
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Ej: CrossFit"
              isInvalid={!!errores.name}
            />
            <Form.Control.Feedback type="invalid">
              {errores.name}
            </Form.Control.Feedback>
          </Form.Group>

          {/* Objetivo */}
          <Form.Group className="mb-3">
            <Form.Label className="fw-semibold">
              Objetivo <span className="text-danger">*</span>
            </Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              name="objective"
              value={form.objective}
              onChange={handleChange}
              placeholder="Ej: Mejorar fuerza, resistencia y condición física general."
              isInvalid={!!errores.objective}
            />
            <Form.Control.Feedback type="invalid">
              {errores.objective}
            </Form.Control.Feedback>
          </Form.Group>

          {/* Duración */}
          <Form.Group className="mb-3">
            <Form.Label className="fw-semibold">
              Duración (minutos) <span className="text-danger">*</span>
            </Form.Label>
            <Form.Control
              type="number"
              name="duration"
              value={form.duration}
              onChange={handleChange}
              placeholder="Ej: 60"
              min="1"
              isInvalid={!!errores.duration}
            />
            <Form.Control.Feedback type="invalid">
              {errores.duration}
            </Form.Control.Feedback>
          </Form.Group>

          {/* Estado */}
          <Form.Group className="mb-1">
            <Form.Label className="fw-semibold">Estado</Form.Label>
            <div>
              <FormCheck
                type="switch"
                id="switch-form-status"
                name="status"
                checked={form.status}
                onChange={handleChange}
                label={form.status ? 'Activo' : 'Inactivo'}
              />
            </div>
          </Form.Group>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Cancelar
          </Button>
          <Button
            style={{ backgroundColor: '#7c3aed', border: 'none' }}
            onClick={handleGuardar}
            disabled={guardando}
          >
            {guardando ? (
              <>
                <Spinner size="sm" className="me-1" /> Guardando…
              </>
            ) : modoEditar ? (
              'Guardar cambios'
            ) : (
              'Crear deporte'
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}
