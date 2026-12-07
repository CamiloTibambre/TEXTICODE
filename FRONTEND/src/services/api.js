// src/services/api.js
// Archivo para consumir la API desde Vue
// Colócalo en: texticode-vue/src/services/api.js

const BASE    = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

async function request(url, options = {}) {
  const { headers = {}, ...rest } = options
  const res = await fetch(`${BASE}${url}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(),
      ...headers,
    },
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Error en la API')
  return data
}

// ── MATERIALES POR CLIENTE (vista de Alertas) ─────────────
export const getMaterialesPorCliente = (idCliente) => request(`/materiales/cliente/${idCliente}`)

// ── USUARIOS ──────────────────────────────────────────────
export const getUsuarios        = ()         => request('/usuarios')
export const getUsuario         = (id)       => request(`/usuarios/${id}`)
export const loginUsuario       = (body)     => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }) // ✅ corregido
export const crearUsuario       = (body)     => request('/usuarios', { method: 'POST', body: JSON.stringify(body) })
export const actualizarUsuario  = (id, body) => request(`/usuarios/${id}`, { method: 'PUT', body: JSON.stringify(body) })
export const eliminarUsuario    = (id)       => request(`/usuarios/${id}`, { method: 'DELETE' })

// ── MATERIALES ────────────────────────────────────────────
export const getMateriales       = ()         => request('/materiales')
export const getMaterial         = (id)       => request(`/materiales/${id}`)
export const getStockBajo        = ()         => request('/materiales/alertas/stock-bajo')
export const crearMaterial       = (body)     => request('/materiales', { method: 'POST', body: JSON.stringify(body) })
export const actualizarMaterial  = (id, body) => request(`/materiales/${id}`, { method: 'PUT', body: JSON.stringify(body) })
export const eliminarMaterial    = (id)       => request(`/materiales/${id}`, { method: 'DELETE' })
// Inventario reconstruido al final de un período (formato 'YYYY-MM'),
// a partir de la bitácora de movimientos. Solo devuelve datos reales
// desde el momento en que se activó el historial — no inventa stock
// para meses anteriores a esa fecha.
export const getHistorialInventario = (periodo) => request(`/materiales/reportes/historial?periodo=${encodeURIComponent(periodo)}`)

// ── ÓRDENES DE PRODUCCIÓN ─────────────────────────────────
export const getOrdenes           = ()         => request('/ordenes')
export const getOrden             = (id)       => request(`/ordenes/${id}`)
export const getOrdenesByEstado   = (estado)   => request(`/ordenes/estado/${encodeURIComponent(estado)}`)
export const getOrdenesDeOperario = (id)       => request(`/ordenes/operario/${id}`)
export const getOrdenesDeCliente  = (id)       => request(`/ordenes/cliente/${id}`)
export const crearOrden           = (body)     => request('/ordenes', { method: 'POST', body: JSON.stringify(body) })
export const actualizarOrden      = (id, body) => request(`/ordenes/${id}`, { method: 'PUT', body: JSON.stringify(body) })
export const eliminarOrden        = (id)       => request(`/ordenes/${id}`, { method: 'DELETE' })

// ── COMPROBANTES ──────────────────────────────────────────
export const getComprobantes           = ()          => request('/comprobantes')
export const getComprobantesPorCliente = (idCliente) => request(`/comprobantes/cliente/${idCliente}`)
export const getComprobante            = (id)        => request(`/comprobantes/${id}`)
export const crearComprobante          = (body)      => request('/comprobantes', { method: 'POST', body: JSON.stringify(body) })
export const actualizarComprobante     = (id, body)  => request(`/comprobantes/${id}`, { method: 'PUT', body: JSON.stringify(body) })
export const eliminarComprobante       = (id)        => request(`/comprobantes/${id}`, { method: 'DELETE' })

// ── ROLES ─────────────────────────────────────────────────
export const getRoles    = ()         => request('/roles')
export const getRol      = (id)       => request(`/roles/${id}`)
export const crearRol    = (body)     => request('/roles', { method: 'POST', body: JSON.stringify(body) })
export const eliminarRol = (id)       => request(`/roles/${id}`, { method: 'DELETE' })

// ── ROLES (superadmin) ────────────────────────────────────
export const getRolesGlobales     = ()         => request('/superadmin/roles')
export const crearRolGlobal       = (body)     => request('/superadmin/roles', { method: 'POST', body: JSON.stringify(body) })
export const actualizarRolGlobal  = (id, body) => request(`/superadmin/roles/${id}`, { method: 'PUT', body: JSON.stringify(body) })
export const desactivarRolGlobal  = (id)       => request(`/superadmin/roles/${id}/desactivar`, { method: 'PATCH' })
export const activarRolGlobal     = (id)       => request(`/superadmin/roles/${id}/activar`, { method: 'PATCH' })

// ── ORDEN MATERIAL ────────────────────────────────────────
export const getMaterialesDeOrden  = (idOrden)              => request(`/orden-material/orden/${idOrden}`)
// Materiales y fases de todas las órdenes de la empresa en una sola petición cada uno
export const getMaterialesDeTodasLasOrdenes = () => request('/orden-material')
export const agregarMaterialOrden  = (body)                 => request('/orden-material', { method: 'POST', body: JSON.stringify(body) })
export const eliminarMaterialOrden = (idOrden, idProducto)  => request(`/orden-material/${idOrden}/${idProducto}`, { method: 'DELETE' })

// ── ORDEN OPERARIO (FASES) ────────────────────────────────
export const getFasesDeOrden      = (idOrden)  => request(`/orden-operario/orden/${idOrden}`)
export const getFasesDeTodasLasOrdenes = () => request('/orden-operario')
export const getFasesDeOperario   = (idOperario) => request(`/orden-operario/operario/${idOperario}`)
export const getHistorialFasesDeOperario = (idOperario) => request(`/orden-operario/operario/${idOperario}/historial`)
export const completarFaseOperario = (id, body = {}) => request(`/orden-operario/${id}/completar`, { method: 'PATCH', body: JSON.stringify(body) })
export const crearFaseOperario    = (body)     => request('/orden-operario', { method: 'POST', body: JSON.stringify(body) })
export const actualizarFaseOperario = (id, body) => request(`/orden-operario/${id}`, { method: 'PUT', body: JSON.stringify(body) })
export const eliminarFaseOperario = (id)       => request(`/orden-operario/${id}`, { method: 'DELETE' })

// ── USUARIO ORDEN ─────────────────────────────────────────
export const getUsuariosDeOrden     = (idOrden)            => request(`/usuario-orden/orden/${idOrden}`)
export const getOrdenesDeUsuario    = (idUsuario)          => request(`/usuario-orden/usuario/${idUsuario}`)
export const asignarUsuarioOrden    = (body)               => request('/usuario-orden', { method: 'POST', body: JSON.stringify(body) })
export const desasignarUsuarioOrden = (idUsuario, idOrden) => request(`/usuario-orden/${idUsuario}/${idOrden}`, { method: 'DELETE' })

// ── EFICIENCIA DE OPERARIOS ───────────────────────────────
export async function getEficienciaOperarios(filtros = {}) {
  const params = new URLSearchParams()
  if (filtros.rendimiento) params.append('rendimiento', filtros.rendimiento)
  if (filtros.estado)      params.append('estado',      filtros.estado)
  if (filtros.limite)      params.append('limite',      filtros.limite)
  if (filtros.periodo)     params.append('periodo',     filtros.periodo)
  const query = params.toString() ? `?${params}` : ''
  const json = await request(`/eficiencia/operarios${query}`)
  return json.data
}

export async function getEficienciaOperario(id) {
  const json = await request(`/eficiencia/operarios/${id}`)
  return json.data
}

// ── OBSERVACIONES DE OPERARIOS ────────────────────────────
export async function crearObservacion(body) {
  const json = await request('/eficiencia/observaciones', {
    method: 'POST',
    body: JSON.stringify(body),
  })
  return json.data
}

export async function getObservacionesOperario(id) {
  const json = await request(`/eficiencia/observaciones/${id}`)
  return json.data
}

// ── EMPRESAS (solo superadmin) ────────────────────────────
export const getEmpresas        = ()         => request('/empresas')
export const getEmpresa         = (id)       => request(`/empresas/${id}`)
export const crearEmpresa       = (body)     => request('/empresas', { method: 'POST', body: JSON.stringify(body) })
export const actualizarEmpresa  = (id, body) => request(`/empresas/${id}`, { method: 'PUT', body: JSON.stringify(body) })
export const desactivarEmpresa  = (id)       => request(`/empresas/${id}`, { method: 'DELETE' })
export const activarEmpresa     = (id)       => request(`/empresas/${id}/activar`, { method: 'PATCH' })
export const getEstadisticasCorreos           = (fecha) => request(`/empresas/correos/estadisticas${fecha ? `?fecha=${fecha}` : ''}`)
export const getAdministradoresEmpresa      = (id) => request(`/empresas/${id}/administradores`)
export const actualizarAdministradorEmpresa = (id, idUsuario, body) => request(`/empresas/${id}/administradores/${idUsuario}`, { method: 'PUT', body: JSON.stringify(body) })
export const activarAdministradorEmpresa    = (id, idUsuario)       => request(`/empresas/${id}/administradores/${idUsuario}/activar`, { method: 'PATCH' })
export const inactivarAdministradorEmpresa  = (id, idUsuario)       => request(`/empresas/${id}/administradores/${idUsuario}/inactivar`, { method: 'PATCH' })

// ── GOOGLE CALENDAR / OAUTH ───────────────────────────────
function authHeaders() {
  const token = localStorage.getItem('jwt_token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

async function requestAuth(url, options = {}) {
  const { headers = {}, ...rest } = options
  const res = await fetch(`${BASE}${url}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(),
      ...headers,
    },
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || data.mensaje || 'Error en la API')
  return data
}

export const getGoogleAuthUrl             = (action = 'link', nonce = '') => requestAuth(`/google/auth-url?action=${encodeURIComponent(action)}${nonce ? `&nonce=${encodeURIComponent(nonce)}` : ''}`)
export const getGoogleCalendarStatus      = ()                 => requestAuth('/google/status')
export const updateGoogleCalendarSettings = (body)            => requestAuth('/google/settings', { method: 'PATCH', body: JSON.stringify(body) })
export const unlinkGoogleCalendar         = ()                 => requestAuth('/google/unlink', { method: 'DELETE' })
export const unlinkGoogleUserAdmin        = (idUsuario)        => requestAuth(`/google/unlink-user/${idUsuario}`, { method: 'DELETE' })
export const syncGoogleDeliveryEvents     = ()                 => requestAuth('/google/sync/delivery-events', { method: 'POST' })
export const getGoogleUpcomingEvents      = ()                 => requestAuth('/google/events/upcoming')
export const getGoogleConnectedUsers      = ()                 => requestAuth('/google/connected-users')

// ── CARGA DE TRABAJO ─────────────────────────────────────
export async function getCargaTrabajo(estado = '') {
  const query = estado ? `?estado=${encodeURIComponent(estado)}` : ''
  return request(`/carga-trabajo${query}`)
}

export async function getSugerenciasCargaTrabajo() {
  return request('/carga-trabajo/sugerencias')
}

export async function reasignarOrdenPorCarga(body) {
  return request('/carga-trabajo/reasignar', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}