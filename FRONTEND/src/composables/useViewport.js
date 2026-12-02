// ═══════════════════════════════════════════════════════════════
// useViewport — tamaño de pantalla compartido (celular / tablet / escritorio)
// Usa matchMedia (no escucha resize en cada píxel) y vive a nivel de
// módulo para que App.vue y AppSidebar lean el mismo valor.
//
//   movil      ≤ 767 px   → menú como cajón (botón hamburguesa)
//   tablet     768–1180 px → menú en riel de íconos; se abre encima
//   escritorio ≥ 1181 px   → comportamiento de siempre
// ═══════════════════════════════════════════════════════════════
import { ref, computed, readonly } from 'vue'

export const MQ_MOVIL  = '(max-width: 767px)'
export const MQ_TABLET = '(min-width: 768px) and (max-width: 1180px)'

const movil  = ref(false)
const tablet = ref(false)
let iniciado = false

function iniciar() {
  if (iniciado || typeof window === 'undefined' || !window.matchMedia) return
  iniciado = true
  const mqMovil  = window.matchMedia(MQ_MOVIL)
  const mqTablet = window.matchMedia(MQ_TABLET)
  const leer = () => {
    movil.value  = mqMovil.matches
    tablet.value = mqTablet.matches
  }
  leer()
  mqMovil.addEventListener?.('change', leer)
  mqTablet.addEventListener?.('change', leer)
}

export function useViewport() {
  iniciar()
  const modo = computed(() => (movil.value ? 'movil' : tablet.value ? 'tablet' : 'escritorio'))
  return {
    modo,
    esMovil: readonly(movil),
    esTablet: readonly(tablet),
  }
}
