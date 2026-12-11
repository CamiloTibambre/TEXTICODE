# Datos del modelo de calidad de Texticode (ISO/IEC 25010:2023)
# Valor de cada resultado: Cumple = 1, Parcial = 0.5, No cumple = 0, Sin evidencia = 0
VAL = {'Cumple': 1.0, 'Parcial': 0.5, 'No cumple': 0.0, 'Sin evidencia': 0.0}

CARACT = [
    # clave, nombre, peso, justificación del peso
    ('AF', 'Adecuación funcional', 20, 'El valor del sistema para ISATEX depende de que las órdenes, el inventario, los operarios y los comprobantes funcionen como piden los 75 RF.'),
    ('SE', 'Seguridad', 20, 'Es una plataforma multiempresa con datos personales (Ley 1581 de 2012): una fuga entre empresas sería el peor fallo posible.'),
    ('FI', 'Fiabilidad', 15, 'El taller registra la producción a diario; perder datos o no poder entrar detiene la operación.'),
    ('EF', 'Eficiencia de desempeño', 10, 'Los operarios usan celulares de gama media en planta; los listados deben responder rápido.'),
    ('IN', 'Capacidad de interacción', 10, 'Los usuarios no son técnicos (operarios y clientes); la facilidad de uso decide la adopción.'),
    ('MA', 'Mantenibilidad', 10, 'Un equipo pequeño y rotativo debe poder entender y cambiar el código.'),
    ('FL', 'Flexibilidad', 8, 'El sistema ya se movió entre varias plataformas de despliegue y de base de datos.'),
    ('CO', 'Compatibilidad', 5, 'Depende de Google (OAuth y Calendar), del servicio de correo y comparte la API con la app móvil.'),
    ('PR', 'Protección (safety)', 2, 'El software no controla máquinas ni pone en riesgo a personas; solo aplica la parte de advertencias y comportamiento seguro ante fallos.'),
]

# id, caract, subcaracterística, métrica, fórmula/método, umbral, valor medido, resultado, fuente, RNF
M = [
 # ---------- Adecuación funcional
 ('M01','AF','Completitud funcional','Requisitos funcionales con prueba automatizada','RF con al menos un caso Jest / RF especificados','≥ 80 %','61 / 75 = 81,3 %','Cumple','Pruebas Jest (BACKEND/__tests__, FRONTEND/tests); Especificación 02.2','—'),
 ('M02','AF','Corrección funcional','Pruebas automatizadas aprobadas','Casos aprobados / casos ejecutados (Jest)','100 %','399 / 399 = 100 %','Cumple','Ejecución del 10/12/2026 (236 backend y 163 frontend)','—'),
 ('M02b','AF','Corrección funcional','Pantallas que cargan sin errores del API','Pantallas sin respuestas 4xx o 5xx al cargar / pantallas con rol','100 %','15 / 15 = 100 % (antes 14 / 15: Pedidos y Entregas recibía 404; defecto D2 corregido)','Cumple','Medición en Chrome con sesión de cada rol (Anexo C)','—'),
 ('M03','AF','Corrección funcional','Suite heredada de pruebas de aislamiento','Casos aprobados / casos ejecutados (node:test, BACKEND/test)','100 %','69 / 81 = 85,2 %','Parcial','Ejecución de node --test test/*.test.js el 6/12/2026','RNF-008'),
 ('M04','AF','Pertinencia funcional','Casos de prueba de aceptación aprobados','Casos aprobados / casos diseñados (QA manual)','100 %','43 / 43 = 100 %','Cumple','Informe QA Texticode, partes 1 a 4','—'),
 # ---------- Eficiencia
 ('M05','EF','Comportamiento temporal','LCP de la pantalla de inicio de sesión, perfil móvil','Mediana de 3 ejecuciones de Lighthouse 12.8 (móvil, red 4G simulada)','< 2,5 s','2,69 s (2,55 – 2,75)','Parcial','Lighthouse sobre la compilación de producción del frontend','RNF-002'),
 ('M06','EF','Comportamiento temporal','Tiempo de carga de los listados con 1.000 órdenes','Tiempo en Chrome desde la navegación hasta la última respuesta del API, con 1.000 órdenes de prueba','< 2 s','Producción 0,60 s; Usuarios 0,43 s; Inventario 0,38 s (escritorio). Antes de corregir D1, Producción tardaba 7,06 s','Cumple','Medición en Chrome con PostgreSQL y 1.000 órdenes (Anexo C)','RNF-001'),
 ('M07','EF','Comportamiento temporal','Tiempo de respuesta al asignar materiales a una orden','Tiempo de POST /api/orden-material en 30 llamadas (percentiles 50 y 95)','< 1 s','3,9 ms (p50) y 5,8 ms (p95)','Cumple','Medición del API con PostgreSQL y 1.000 órdenes (Anexo C)','RNF-003'),
 ('M07b','EF','Utilización de recursos','Peticiones al API para cargar una pantalla','Peticiones GET al API hasta que la pantalla queda cargada','≤ 10 por pantalla','15 de 15 pantallas con 0 a 5 peticiones GET; Producción pasó de 1.349 a 5 (defecto D1 corregido)','Cumple','Medición en Chrome (Anexo C)','RNF-001'),
 ('M08','EF','Utilización de recursos','Tamaño del JavaScript inicial','Archivo index-*.js comprimido con gzip (vite build)','≤ 100 KB','65,98 KB; vistas cargadas por ruta','Cumple','Compilación con Vite 6 del 6/12/2026','—'),
 ('M09','EF','Comportamiento temporal','Puntaje de rendimiento de Lighthouse (inicio de sesión, móvil)','Mediana de 3 ejecuciones','≥ 90','89 (84 – 92)','Parcial','Lighthouse 12.8','RNF-002'),
 # ---------- Compatibilidad
 ('M10','CO','Interoperabilidad','Integraciones externas verificadas','Integraciones con pruebas aprobadas / integraciones usadas','100 %','Google OAuth, Google Calendar y correo con pruebas aprobadas; la app móvil usa la misma API','Cumple','Pruebas RF-002, RF-044 a RF-047, RF-033, RF-071','—'),
 ('M11','CO','Coexistencia','Navegadores probados','Pantallas que cargan sin errores de JavaScript en cada navegador del RNF','Chrome, Edge, Firefox y Android','Chrome 158: 15 / 15 pantallas sin errores de JavaScript; Edge, Firefox y Chrome en un Android real: 7 / 7 pasos de la prueba de humo en cada uno','Cumple','Medición en Chrome y prueba de humo del 7/12/2026 (Anexo C)','RNF-016'),
 # ---------- Interacción
 ('M12','IN','Inclusividad','Puntaje de accesibilidad de Lighthouse','Lighthouse, perfil móvil','≥ 90','Inicio de sesión 100; página de inicio 93','Cumple','Lighthouse 12.8','—'),
 ('M13','IN','Inclusividad','Bugs de accesibilidad en plantillas','Bugs de SonarQube en reglas Web (ARIA, listas, etiquetas)','0','0 bugs (antes 7; corregidos el 7/12/2026)','Cumple','SonarQube 10.7, análisis del 7/12/2026','—'),
 ('M14','IN','Protección contra errores del usuario','Acciones destructivas con confirmación y validación','Pruebas de confirmación y validación aprobadas','100 %','Eliminar, desactivar y cerrar sesión piden confirmación; formularios validan en cliente y servidor','Cumple','Pruebas RF-007, RF-011, RF-021, RF-026, RF-008, RF-019','RNF-005'),
 ('M15','IN','Asistencia al usuario','Documentación de uso por rol','Roles con guía en el manual / roles del sistema','100 %','4 / 4 roles (manual ISO/IEC/IEEE 26514, 31 capturas)','Cumple','Manual de Usuario v1.0','—'),
 ('M16','IN','Operabilidad','Pantallas sin desplazamiento horizontal a 360 px','scrollWidth ≤ 360 px en Chrome con pantalla de 360 × 740','100 % de las pantallas','15 / 15 pantallas (2 públicas y 13 internas de los 4 roles) sin desplazamiento horizontal','Cumple','Medición con Chrome sin interfaz el 6/12/2026 (Anexo C)','RNF-014'),
 ('M17x','IN','Operabilidad','Pantallas de cada rol a un clic del menú lateral','Pantallas con rol en el enrutador que aparecen en el menú lateral / pantallas con rol','100 % (máximo 3 clics)','13 / 13 pantallas a 1 clic; las acciones internas (crear, editar) quedan a 2 clics','Cumple','Inspección de router/index.js y AppSidebar.vue','RNF-015'),
 ('M17','IN','Autodescriptividad','Interfaz y mensajes en español','Revisión de vistas y mensajes de error','100 %','Interfaz y mensajes de error en español','Cumple','Inspección de FRONTEND/src/views y respuestas del API','RNF-013'),
 # ---------- Fiabilidad
 ('M18','FI','Ausencia de fallos','Calificación de confiabilidad de SonarQube','Escala A a E según el bug más grave','A o B','A (0 bugs; antes C con 7 bugs)','Cumple','SonarQube 10.7, análisis del 7/12/2026','—'),
 ('M19','FI','Disponibilidad','Disponibilidad mensual del servicio','Tiempo en servicio / tiempo total, monitoreando /health','≥ 99 %','Monitoreo activo desde el 7/12/2026 con UptimeRobot cada 5 minutos sobre /health y la web; el mes completo termina el 7/01/2027. El backend sigue en el plan gratuito de Render, que se suspende por inactividad','Parcial','Panel de UptimeRobot (capturas semanales)','RNF-019'),
 ('M20','FI','Tolerancia a fallos','Operaciones de inventario atómicas','Rutas con BEGIN/COMMIT/ROLLBACK y pruebas de stock sin descuento parcial','100 %','Transacciones en materiales.js, orden_material.js, orden_operario.js y usuarios.js; pruebas RF-031 aprobadas','Cumple','Revisión de código y pruebas Jest','RNF-020'),
 ('M21','FI','Recuperabilidad','Respaldo y restauración probados','Plan aprobado y evidencia de copia y restauración','Plan + evidencias','Plan v1.2 con RPO 24 h y RTO 4 h. Laboratorios del 8/12/2026 sobre producción: respaldo de 92,1 KB en 20,7 s con huella SHA-256; restauración con 16 / 16 tablas iguales, validación de integridad sin errores e inicio de sesión contra la copia; RTO real de unos 9 min','Cumple','Plan de Respaldo y Recuperación v1.2 (secciones 6.2, 7.3 y 7.6) y capturas en evidencias_laboratorios/','RNF-018'),
 # ---------- Seguridad
 ('M22','SE','Resistencia','Vulnerabilidades detectadas por análisis estático','Vulnerabilidades abiertas en SonarQube','0','0','Cumple','SonarQube 10.7','RNF-012'),
 ('M23','SE','Resistencia','Puntos sensibles de seguridad revisados','Hotspots revisados / hotspots detectados','100 %','18 / 18 = 100 % (15 seguros; 3 corregidos el 10/12/2026)','Cumple','SonarQube 10.7, revisión del 10/12/2026','—'),
 ('M24','SE','Confidencialidad','Contraseñas cifradas','Prueba de almacenamiento con bcrypt','100 %','Pruebas RF-008 y RF-014 confirman hash bcrypt','Cumple','Pruebas Jest del backend','RNF-004'),
 ('M25','SE','Autenticidad','Política de contraseña validada en el servidor','Contraseñas débiles rechazadas por el API','100 %','4 / 4 contraseñas débiles rechazadas','Cumple','Prueba RF-006 del backend','RNF-005'),
 ('M26','SE','Autenticidad','Vencimiento de sesión y corte de acceso','JWT_EXPIRES y prueba con usuario desactivado','8 h','8 h por defecto; el usuario desactivado recibe 403','Cumple','config/env.js; prueba RF-011','RNF-006'),
 ('M27','SE','Resistencia','Límite de intentos de inicio de sesión','Configuración del middleware rateLimit','10 por cuenta y 50 por IP cada 15 min','10 por cuenta y 50 por IP cada 15 min; en la prueba, el intento 11 responde 429','Cumple','BACKEND/middleware/rateLimit.js; prueba de 12 intentos del 6/12/2026 (Anexo C)','RNF-007'),
 ('M28','SE','Confidencialidad','Aislamiento entre empresas','Pruebas de acceso a datos de otra empresa aprobadas','100 %','Pruebas Jest de aislamiento aprobadas, incluidas las de las rutas nuevas; 4 suites específicas de aislamiento 39 / 39','Cumple','Jest y BACKEND/test/*-aislamiento.test.js','RNF-008'),
 ('M29','SE','Integridad','Permisos por rol en el servidor','Peticiones sin permiso que responden 403 sin modificar datos','100 %','Todas las pruebas de RF-005 aprobadas en backend y frontend','Cumple','Pruebas RF-005','RNF-009'),
 ('M30','SE','Autenticidad','Enlaces de recuperación de un solo uso y 1 h','Revisión de código y prueba del token','1 h, un uso','60 min y validación previa del token','Cumple','routes/auth.route.js; prueba RF-006','RNF-010'),
 ('M31','SE','Confidencialidad','Secretos fuera del repositorio','Búsqueda de claves en los archivos versionados','0 secretos','Sin claves de producción; sí están versionadas la llave del certificado local (localhost.key) y la contraseña de la base Docker de desarrollo','Parcial','Búsqueda en el repositorio el 6/12/2026','RNF-011'),
 ('M32','SE','Responsabilidad','Trazabilidad de cambios de stock','Movimientos registrados en el kárdex','100 %','Registro de saldo inicial, ajustes y bajas probados','Cumple','Pruebas RF-019, RF-020, RF-021, RF-042','RNF-023'),
 ('M33','SE','Confidencialidad','Cumplimiento de la Ley 1581 de 2012','Política de tratamiento publicada y datos restringidos por rol','Publicada','privacidad.html y terminos.html publicados; contacto solo para roles autorizados','Cumple','FRONTEND/public; pruebas RF-005','RNF-022'),
 # ---------- Mantenibilidad
 ('M34','MA','Analizabilidad','Índice de deuda técnica','Deuda / costo estimado de desarrollo (SonarQube)','≤ 5 % (calificación A)','0,1 % (A)','Cumple','SonarQube 10.7','—'),
 ('M35','MA','Modificabilidad','Líneas duplicadas','Líneas duplicadas / líneas totales','≤ 3 %','1,6 %','Cumple','SonarQube 10.7','—'),
 ('M36','MA','Modificabilidad','Funciones demasiado complejas','Funciones con complejidad cognitiva > 15 / funciones','≤ 5 %','18 / 1.193 = 1,5 %','Cumple','SonarQube 10.7 (regla S3776)','—'),
 ('M37','MA','Capacidad de prueba','Cobertura de código','Cobertura combinada de líneas y ramas','≥ 80 %','55,3 % (código nuevo: 100 %)','No cumple','SonarQube 10.7 con LCOV de Jest','RNF-017'),
 ('M38','MA','Modularidad','Separación por capas','Revisión de la estructura del código','Capas separadas','Rutas, middleware y servicios en el backend; vistas, componentes, servicios y almacenes en el frontend','Cumple','Inspección del repositorio','—'),
 ('M39','MA','Modificabilidad','Cambios integrados por pull request','Fusiones a main mediante PR','100 %','PR #156 como último cambio; 262 fusiones en el historial','Cumple','Historial de GitHub','RNF-017'),
 # ---------- Flexibilidad
 ('M40','FL','Instalabilidad','Instalación documentada y repetible','Plan de instalación ensayado y tiempo con Docker Compose','Plan + < 15 min','Plan de instalación ensayado en EC2 y docker-compose.yml funcional; el tiempo de 15 min no se midió','Parcial','Plan de Instalación v1.0; docker-compose.yml','RNF-021'),
 ('M41','FL','Adaptabilidad','Plataformas de despliegue soportadas','Despliegues exitosos sin cambiar código','≥ 2','6: Vercel, Netlify, Cloudflare, GitHub Pages, Render y AWS EC2','Cumple','Informes de despliegue','—'),
 ('M42','FL','Reemplazabilidad','Componentes reemplazados sin rehacer la arquitectura','Migraciones realizadas cambiando solo configuración','≥ 1','Supabase → PostgreSQL local y PostgREST; SendGrid → Resend','Cumple','Informes de migración','RNF-021'),
 ('M43','FL','Escalabilidad','Alta de empresas sin intervención técnica','Empresa creada desde el panel del superadmin','Sin cambios de código','Prueba RF-048 aprobada','Cumple','Pruebas RF-048','RNF-024'),
 # ---------- Protección
 ('M44','PR','Comportamiento a prueba de fallos','Bajas lógicas en lugar de borrados','Entidades que conservan su historial al darse de baja','100 %','Materiales y usuarios quedan inactivos y conservan su historial','Cumple','Pruebas RF-011 y RF-021','—'),
 ('M45','PR','Advertencia de riesgos','Alertas visibles de situaciones de riesgo','Alertas de stock bajo y órdenes retrasadas probadas','100 %','Alertas de stock bajo y agotado; órdenes vencidas marcadas como retrasadas','Cumple','Pruebas RF-023, RF-034, RF-036','—'),
]

# Numeración automática M01..Mnn en el orden de la lista
CLAVE = {m[0]: f'M{i+1:02d}' for i, m in enumerate(M)}
M = [(f'M{i+1:02d}',)+m[1:] for i, m in enumerate(M)]

def puntajes():
    res = {}
    for k, nom, peso, _ in CARACT:
        ms = [m for m in M if m[1] == k]
        p = sum(VAL[m[7]] for m in ms) / len(ms) * 100
        res[k] = dict(nombre=nom, peso=peso, n=len(ms), puntaje=p, aporte=p * peso / 100,
                      cumple=sum(m[7]=='Cumple' for m in ms), parcial=sum(m[7]=='Parcial' for m in ms),
                      nocumple=sum(m[7]=='No cumple' for m in ms), sinev=sum(m[7]=='Sin evidencia' for m in ms))
    total = sum(r['aporte'] for r in res.values())
    return res, total

def nivel(p):
    return 'Excelente' if p >= 85 else 'Aceptable' if p >= 70 else 'Mínimo' if p >= 50 else 'Insatisfactorio'

if __name__ == '__main__':
    r, t = puntajes()
    assert sum(c[2] for c in CARACT) == 100
    for k, v in r.items(): print(k, v['nombre'], v['n'], round(v['puntaje'],1), round(v['aporte'],2), nivel(v['puntaje']))
    print('TOTAL', round(t, 1), nivel(t), len(M))
    from collections import Counter; print(Counter(m[7] for m in M))
