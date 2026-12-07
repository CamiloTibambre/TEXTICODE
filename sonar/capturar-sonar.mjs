// Captura las pantallas reales de SonarQube y de los reportes de cobertura de Jest
// con Chrome o Edge en modo headless (DevTools Protocol, sin dependencias externas).
// El token se envía como cabecera Authorization: no se escribe en disco.
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const dir = path.resolve(import.meta.dirname, 'evidencias')
const out = path.join(dir, 'capturas')
mkdirSync(out, { recursive: true })
const token = process.env.SONAR_TOKEN_CAPTURA
const S = 'http://localhost:9000'
const archivo = (capa) => pathToFileURL(path.join(dir, `lcov-report-${capa}`, 'index.html')).href

const paginas = [
  ['01_sonar_resumen_general', `${S}/dashboard?id=texticode&codeScope=overall`, true],
  ['02_sonar_medidas', `${S}/component_measures?id=texticode`, true],
  ['03_sonar_cobertura_carpetas', `${S}/component_measures?id=texticode&metric=coverage&view=list`, true],
  ['04_sonar_cobertura_arbol', `${S}/component_measures?id=texticode&metric=coverage&view=tree`, true],
  ['05_sonar_confiabilidad', `${S}/project/issues?id=texticode&resolved=false&impactSoftwareQualities=RELIABILITY`, true],
  ['06_sonar_mantenibilidad', `${S}/project/issues?id=texticode&resolved=false&impactSoftwareQualities=MAINTAINABILITY`, true],
  ['07_sonar_seguridad', `${S}/project/issues?id=texticode&resolved=false&impactSoftwareQualities=SECURITY`, true],
  ['08_sonar_security_hotspots', `${S}/security_hotspots?id=texticode`, true],
  ['09_sonar_duplicaciones', `${S}/component_measures?id=texticode&metric=duplicated_lines_density&view=list`, true],
  ['10_sonar_complejidad', `${S}/component_measures?id=texticode&metric=cognitive_complexity&view=list`, true],
  ['11_sonar_actividad', `${S}/project/activity?id=texticode`, true],
  ['12_jest_cobertura_backend', archivo('backend'), false],
  ['13_jest_cobertura_frontend', archivo('frontend'), false],
]

const candidatos = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
]
const nav = candidatos.find(existsSync)
if (!nav) throw new Error('No se encontró Chrome ni Edge para tomar las capturas')
const perfil = path.join(dir, 'perfil-captura')
const browser = spawn(nav, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  '--remote-debugging-port=9341', `--user-data-dir=${perfil}`, '--window-size=1440,900', 'about:blank'],
  { windowsHide: true, stdio: 'ignore' })
const espera = (ms) => new Promise((r) => setTimeout(r, ms))
let ws
try {
  let targets
  for (let i = 0; i < 60 && !targets; i++) {
    try { targets = await (await fetch('http://127.0.0.1:9341/json')).json() } catch { await espera(500) }
  }
  if (!targets) throw new Error('No se inició el navegador')
  ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl)
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej })
  let id = 0
  const pendientes = new Map()
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data)
    if (m.id && pendientes.has(m.id)) {
      const { res, rej } = pendientes.get(m.id); pendientes.delete(m.id)
      m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result)
    }
  }
  const call = (method, params = {}) => new Promise((res, rej) => {
    const k = ++id; pendientes.set(k, { res, rej }); ws.send(JSON.stringify({ id: k, method, params }))
  })
  await call('Page.enable')
  await call('Network.enable')
  await call('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
  for (const [nombre, url, conToken] of paginas) {
    await call('Network.setExtraHTTPHeaders', { headers: conToken && token ? { Authorization: `Bearer ${token}` } : {} })
    await call('Page.navigate', { url })
    await espera(conToken ? 7000 : 2000)
    const { result } = await call('Runtime.evaluate', { expression: 'location.href', returnByValue: true })
    if (String(result.value).includes('/sessions/')) console.warn(`  ! ${nombre}: SonarQube pidió inicio de sesión`)
    const { data } = await call('Page.captureScreenshot', { format: 'png' })
    writeFileSync(path.join(out, `${nombre}.png`), Buffer.from(data, 'base64'))
    console.log(`  ✓ ${nombre}.png`)
  }
} finally {
  try { ws?.close() } catch {}
  browser.kill()
  await espera(800)
  try { rmSync(perfil, { recursive: true, force: true }) } catch {}
}
