// Uso: node medir-endpoints-nuevos.mjs  (API de prueba en http://127.0.0.1:3999 con datos sintéticos)
const B = 'http://127.0.0.1:3999'
const pct = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.ceil(p / 100 * s.length) - 1)] }
const tok = async u => (await (await fetch(B + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ correo: u, contrasena: 'Prueba#2026' }) })).json())
const out = []
async function medir(nombre, ruta, t) {
  const ts = []; let estado, filas, bytes, gz
  for (let i = 0; i < 33; i++) {
    const a = performance.now()
    const r = await fetch(B + ruta, { headers: { Authorization: 'Bearer ' + t, 'Accept-Encoding': 'gzip' } })
    const txt = await r.text(); const d = performance.now() - a
    estado = r.status; bytes = txt.length; gz = r.headers.get('content-encoding')
    const j = JSON.parse(txt); filas = Array.isArray(j) ? j.length : `${j.fases.length} fases, ${j.materiales.length} materiales`
    if (i >= 3) ts.push(d)
  }
  const o = { nombre, ruta: 'GET ' + ruta, estado, filas, kb: (bytes / 1024).toFixed(1), gzip: gz, n: 30, p50: pct(ts, 50).toFixed(1), p95: pct(ts, 95).toFixed(1), max: Math.max(...ts).toFixed(1) }
  out.push(o); console.log(JSON.stringify(o))
}
const admin = await tok('admin.prueba'), cli = await tok('cliente4')
await medir('Materiales de todas las órdenes (nuevo)', '/api/orden-material', admin.token)
await medir('Fases de todas las órdenes (nuevo)', '/api/orden-operario', admin.token)
await medir('Avance de pedidos del cliente (nuevo)', '/api/orden-operario/cliente/' + cli.usuario.Id_Usuario, cli.token)
const fs = await import('node:fs'); fs.writeFileSync('resultados-nuevos.json', JSON.stringify(out, null, 2))
