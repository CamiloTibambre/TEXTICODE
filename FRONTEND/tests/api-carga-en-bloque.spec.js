// ═══════════════════════════════════════════════════════════════
// RF-028 · Carga en bloque (services/api.js) — pruebas del FRONTEND
// Comprueba que la pantalla de Producción pide los materiales y las
// fases de todas las órdenes con una sola llamada por recurso.
// ═══════════════════════════════════════════════════════════════
import { getMaterialesDeTodasLasOrdenes, getFasesDeTodasLasOrdenes } from '../src/services/api.js'

beforeEach(() => {
  localStorage.clear()
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => [{ Id_Orden: 40 }] })
})

describe('RF-028 · Carga en bloque desde services/api.js', () => {
  test('los materiales de todas las órdenes salen de /orden-material en una sola petición', async () => {
    const datos = await getMaterialesDeTodasLasOrdenes()
    expect(datos).toEqual([{ Id_Orden: 40 }])
    expect(global.fetch).toHaveBeenCalledTimes(1)
    expect(global.fetch.mock.calls[0][0]).toMatch(/\/orden-material$/)
  })

  test('las fases de todas las órdenes salen de /orden-operario en una sola petición', async () => {
    const datos = await getFasesDeTodasLasOrdenes()
    expect(datos).toEqual([{ Id_Orden: 40 }])
    expect(global.fetch).toHaveBeenCalledTimes(1)
    expect(global.fetch.mock.calls[0][0]).toMatch(/\/orden-operario$/)
  })

  test('si la API responde con error, la llamada falla con el mensaje del servidor', async () => {
    global.fetch.mockResolvedValue({ ok: false, json: async () => ({ error: 'Error interno del servidor.' }) })
    await expect(getFasesDeTodasLasOrdenes()).rejects.toThrow('Error interno del servidor.')
  })
})
