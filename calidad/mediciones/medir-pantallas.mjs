// Uso: npm i puppeteer-core && node medir-pantallas.mjs  (frontend de prueba en https://localhost:4174; crear la carpeta ./capturas)
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
const API = 'http://127.0.0.1:3999/api', WEB = 'https://localhost:4174'
const roles = {
  admin: ['admin.prueba', ['/admin/produccion', '/admin/usuarios', '/admin/inventario', '/admin/clientes', '/admin/reportes', '/admin/eficiencia']],
  operario: ['operario3', ['/operario/tareas', '/operario/avances']],
  cliente: ['cliente4', ['/cliente/pedidos', '/cliente/soporte', '/cliente/alertas']],
  superadmin: ['super.prueba', ['/superadmin/empresas', '/superadmin/roles']],
}
const perfiles = {
  escritorio: { vp: { width: 1366, height: 768 }, net: null, cpu: 1 },
  movil4g: { vp: { width: 360, height: 740, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, net: { offline: false, latency: 150, downloadThroughput: 1.6384 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 }, cpu: 4 },
}
const b = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--no-sandbox', '--ignore-certificate-errors'], headless: 'new' })
const out = []
for (const [rol, [user, rutas]] of Object.entries(roles)) {
  const r = await (await fetch(API + '/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ correo: user, contrasena: 'Prueba#2026' }) })).json()
  if (!r.token) { console.log('login fallo', rol, r); continue }
  const u = { ...r.usuario, rol: (r.usuario.Rol || '').toLowerCase() }
  for (const [perfil, cfg] of Object.entries(perfiles)) {
    for (const ruta of rutas) {
      const ctx = await b.createBrowserContext()
      const p = await ctx.newPage()
      await p.setViewport(cfg.vp)
      await p.goto(WEB + '/login', { waitUntil: 'domcontentloaded' })
      await p.evaluate((t, us) => { localStorage.setItem('jwt_token', t); localStorage.setItem('usuario', us) }, r.token, JSON.stringify(u))
      const cdp = await p.createCDPSession()
      if (cfg.net) { await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', cfg.net) }
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: cfg.cpu })
      let pend = 0, last = 0, t0 = 0, errores = 0, api = 0
      p.on('request', q => { if (q.url().startsWith(API)) { pend++; api++ } })
      const fin = q => { if (q.url().startsWith(API)) { pend--; last = Date.now() } }
      p.on('requestfinished', fin); p.on('requestfailed', q => { if (q.url().startsWith(API)) errores++; fin(q) })
      p.on('response', s => { if (s.url().startsWith(API) && s.status() >= 400) errores++ })
      const jsErr = []; p.on('pageerror', e => jsErr.push(e.message))
      t0 = Date.now()
      await p.goto(WEB + ruta, { waitUntil: 'load', timeout: 60000 })
      const tLoad = Date.now() - t0
      // espera hasta que no queden peticiones al API durante 500 ms
      let quieto = 0; while (quieto < 500 && Date.now() - t0 < 30000) { await new Promise(s => setTimeout(s, 50)); quieto = pend === 0 && Date.now() - Math.max(last, t0) >= 0 ? quieto + 50 : 0 }
      await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))))
      const tDatos = Math.max(last, t0 + tLoad) - t0
      const m = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, path: location.pathname, filas: document.querySelectorAll('tbody tr, [class*=card], li').length }))
      const o = { rol, perfil, ruta, final: m.path, tLoad, tDatos, api, errores, jsErr: jsErr.length, scrollWidth: m.sw, clientWidth: m.cw, elementos: m.filas }
      out.push(o); console.log(JSON.stringify(o))
      if (perfil === 'movil4g') await p.screenshot({ path: `./capturas/m360${ruta.replace(/\//g, '_')}.png` })
      if (perfil === 'escritorio' && ['/admin/produccion', '/operario/tareas', '/cliente/pedidos', '/superadmin/empresas'].includes(ruta)) await p.screenshot({ path: `./capturas/desk${ruta.replace(/\//g, '_')}.png` })
      await ctx.close()
    }
  }
}
await b.close()
fs.writeFileSync('./resultados-pantallas.json', JSON.stringify(out, null, 2))
