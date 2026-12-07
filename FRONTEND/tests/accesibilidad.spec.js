// ═══════════════════════════════════════════════════════════════
// ACCESIBILIDAD (RNF de usabilidad) — pruebas del FRONTEND
// Verifican las correcciones de los 7 bugs de accesibilidad que
// marcó SonarQube: etiquetas asociadas a su campo, listas con su
// contenedor <ul> y opciones con aria-selected.
// ═══════════════════════════════════════════════════════════════
import { mount, flushPromises } from '@vue/test-utils'
import { montarVista } from './helpers/montar.js'
import { useToast } from '../src/composables/useToast.js'
import LoginView from '../src/views/LoginView.vue'
import CambiarContrasena from '../src/views/CambiarContrasena.vue'
import TxSelect from '../src/components/TxSelect.vue'
import ToastHost from '../src/components/base/ToastHost.vue'

jest.mock('../src/services/api.js', () => ({
  loginUsuario: jest.fn(),
  getGoogleAuthUrl: jest.fn(),
}))

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  document.body.innerHTML = ''
})

// Cada <label for="x"> debe apuntar a un campo que exista con id="x".
function etiquetasAsociadas(wrapper, textos) {
  for (const texto of textos) {
    const label = wrapper.findAll('label').find(l => l.text().startsWith(texto))
    expect(label).toBeDefined()
    const id = label.attributes('for')
    expect(id).toBeTruthy()
    const campo = wrapper.find(`#${id}`)
    expect(campo.exists()).toBe(true)
    expect(['INPUT', 'SELECT', 'TEXTAREA']).toContain(campo.element.tagName)
  }
}

describe('Accesibilidad · etiquetas de formulario asociadas a su campo', () => {
  test('el login asocia "Nombre de usuario" y "Contraseña" a sus campos', async () => {
    const { wrapper } = await montarVista(LoginView, { ruta: '/login' })
    etiquetasAsociadas(wrapper, ['Nombre de usuario', 'Contraseña'])
  })

  test('el formulario de recuperación asocia "Correo electrónico" a su campo', async () => {
    const { wrapper } = await montarVista(LoginView, { ruta: '/login' })
    await wrapper.find('button.forgot-link').trigger('click')
    await flushPromises()
    etiquetasAsociadas(wrapper, ['Correo electrónico'])
  })

  test('el cambio de contraseña asocia sus dos etiquetas a sus campos', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200 })
    const { wrapper } = await montarVista(CambiarContrasena, { ruta: '/cambiar-contrasena?token=bueno' })
    expect(wrapper.vm.estado).toBe('formulario')
    etiquetasAsociadas(wrapper, ['Nueva contraseña', 'Confirmar contraseña'])
  })
})

describe('Accesibilidad · listas y opciones', () => {
  test('cada opción del selector indica si está seleccionada (aria-selected)', async () => {
    const wrapper = mount(TxSelect, {
      props: { modelValue: 'b', options: [{ value: 'a', label: 'Uno' }, { value: 'b', label: 'Dos' }] },
      attachTo: document.body,
    })
    await wrapper.find('button').trigger('click')
    const opciones = wrapper.findAll('[role="option"]')
    expect(opciones).toHaveLength(2)
    expect(opciones[0].attributes('aria-selected')).toBe('false')
    expect(opciones[1].attributes('aria-selected')).toBe('true')
    wrapper.unmount()
  })

  test('las notificaciones se pintan como <li> dentro de un <ul>', async () => {
    const wrapper = mount(ToastHost, { attachTo: document.body, global: { stubs: { teleport: true, 'transition-group': false } } })
    useToast().info('Mensaje de prueba', { duracion: 0 })
    await flushPromises()
    const items = wrapper.findAll('li.tx-toast')
    expect(items.length).toBeGreaterThan(0)
    for (const li of items) expect(li.element.parentElement.tagName).toBe('UL')
    wrapper.unmount()
  })
})
