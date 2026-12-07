// Uso: node medir-api.mjs  (API de prueba en http://127.0.0.1:3999 con datos sintéticos)
const B = 'http://127.0.0.1:3999'
const ms = () => Number(process.hrtime.bigint()) / 1e6
const pct = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.ceil(p / 100 * s.length) - 1)] }
const login = await (await fetch(B + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ correo: 'admin.prueba', contrasena: 'Prueba#2026' }) })).json()
const H = { Authorization: 'Bearer ' + login.token, 'Content-Type': 'application/json' }
const res = []
async function medir(nombre, metodo, ruta, cuerpo, n = 30) {
  const t = []; let estado, filas, bytes
  for (let i = 0; i < n + 3; i++) {
    const c = typeof cuerpo === 'function' ? cuerpo(i) : cuerpo
    const a = ms()
    const r = await fetch(B + ruta, { method: metodo, headers: H, body: c ? JSON.stringify(c) : undefined })
    const txt = await r.text()
    const d = ms() - a
    estado = r.status; bytes = txt.length
    try { const j = JSON.parse(txt); filas = Array.isArray(j) ? j.length : (Array.isArray(j.data) ? j.data.length : (j.total ?? '')) } catch { filas = '' }
    if (i >= 3) t.push(d)
  }
  const o = { nombre, ruta: metodo + ' ' + ruta, estado, filas, kb: (bytes / 1024).toFixed(1), n, p50: pct(t, 50).toFixed(1), p95: pct(t, 95).toFixed(1), max: Math.max(...t).toFixed(1) }
  res.push(o); console.log(JSON.stringify(o))
}
await medir('Listado de órdenes', 'GET', '/api/ordenes')
await medir('Listado de usuarios', 'GET', '/api/usuarios')
await medir('Inventario de materiales', 'GET', '/api/materiales')
await medir('Listado de comprobantes', 'GET', '/api/comprobantes')
await medir('Ranking de eficiencia', 'GET', '/api/eficiencia/operarios')
await medir('Carga de trabajo', 'GET', '/api/carga-trabajo')
// asignar materiales a una orden (RF-031): material distinto en cada llamada
await medir('Asignar material a una orden', 'POST', '/api/orden-material', i => ({ Id_Orden: 292 + i, Id_Producto: 50 + ((i + 15) % 30), Cantidad_Usada: 5 }))
const fs = await import('node:fs'); fs.writeFileSync('resultados.json', JSON.stringify(res, null, 2))
// Tareas asignadas, vista del operario
const lo = await (await fetch(B + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ correo: 'operario3', contrasena: 'Prueba#2026' }) })).json()
H.Authorization = 'Bearer ' + lo.token
await medir('Tareas asignadas (operario)', 'GET', '/api/orden-operario/operario/106')
fs.writeFileSync('resultados.json', JSON.stringify(res, null, 2))
