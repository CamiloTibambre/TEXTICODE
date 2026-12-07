# Informes del proyecto Texticode

Documentación formal del proyecto Texticode para el programa Tecnólogo en Análisis y Desarrollo de Software (ADSO), SENA CEET, ficha 3278639.
Instructor: Ing. Edwin Marín.

Los documentos 01, 02, 03, 06, 07 y 09 corresponden al caso **ISATEX J&M S.A.S** (NIT 901.579.899-8) y usan las mismas cifras: pérdida estimada de $3.400.000 al mes, inversión de $6.783.000, operación de $375.000 al mes y recuperación de la inversión en unos 3,4 meses. Los tamaños de la operación de ISATEX son supuestos preliminares por validar con la empresa.

| # | Documento | Versión | Contenido |
|---|-----------|---------|-----------|
| 01 | [Resumen ejecutivo](01_Resumen_Ejecutivo/01.1_Resumen_Ejecutivo_ISATEX.md) | 1.1 | Problema, solución, beneficios, alcance e indicadores de éxito |
| 02 | [Propuesta comercial](02_Propuesta_Comercial/Propuesta_Comercial_ISATEX_Texticode.md) | — | Diagnóstico, módulos, inversión, costos de operación, ROI, cronograma y SLA |
| 03 | [Análisis del problema (02.1)](03_Analisis_del_Problema/02_1_Analisis_del_Problema_ISATEX.md) | 2.0 | Contexto, cinco problemas cuantificados, Ishikawa, necesidades y justificación |
| 04 | [Arquitectura técnica](04_Arquitectura_Tecnica/Arquitectura_Tecnica_Texticode.md) | 1.1 | Stack, arquitectura, base de datos, APIs, seguridad, rendimiento, despliegue y costos |
| 05 | [Plan de migración de datos](05_Plan_Migracion_Datos/Plan_Migracion_Datos_Texticode.md) | 1.1 | Inventario de datos, estrategia, mapeo contra el esquema real, scripts, validación, riesgos y rollback |
| 06 | [Especificación de requerimientos (02.2)](06_Requerimientos/02_2_Especificacion_de_Requerimientos_ISATEX.md) | 1.0 | 75 RF y 24 RNF (IEEE 830), matriz de trazabilidad con los problemas del 02.1 y puntos por revisar |
| 07 | [Contrato de servicios (03.1)](07_Contrato_Servicios/03_1_Contrato_Servicios_ISATEX.md) | 1.0 | Licencia, implementación, SLA, propiedad intelectual y encargo del tratamiento de datos personales (Ley 1581 de 2012), con anexos A–F |
| 08 | [Plan de respaldo y recuperación de datos](08_Plan_Respaldo_Recuperacion/Plan_Respaldo_Recuperacion_Texticode.md) | 1.1 | RPO/RTO, regla 3-2-1, criticidad de las 15 tablas, scripts `backup.sh` y `monitor_backup.sh`, 4 escenarios de restauración, DRP, RACI y costos (evidencias de laboratorio por completar). Describe el entorno actual (Supabase Free); para ISATEX se suma Supabase Pro como indica la propuesta |
| 09 | [Manual de usuario](09_Manual_Usuario/Manual_Usuario_Texticode.md) | 1.0 | Guía paso a paso por rol (administrador, operario, cliente y superadmin) según ISO/IEC/IEEE 26514, con 31 capturas del sistema (datos de demostración), mensajes y solución de problemas, FAQ, soporte, glosario y anexos A–C |
| 11 | [Informe de pruebas y análisis estático con SonarQube](11_Pruebas_SonarQube/Informe_Pruebas_SonarQube_Texticode.pdf) | 1.1 | Técnicas de prueba aplicadas (Jest de caja negra, cobertura y análisis estático), configuración de SonarQube 10.7 en Docker, línea base (380 pruebas, 7 bugs) y verificación de las correcciones: 397 pruebas aprobadas, 0 bugs, confiabilidad A, cobertura de 55,3 % y Quality Gate aprobado con 100 % de cobertura en el código nuevo |
| 12 | [Modelo de calidad ISO/IEC 25010:2023](12_Modelo_Calidad/Modelo_Calidad_ISO25010_Texticode.pdf) | 1.3 | 9 características ponderadas, 48 métricas con umbral y evidencia, trazabilidad de los 24 RNF, equivalencia con la edición 2011, riesgo y caso de prueba por característica, defectos D1 a D4 (D1 y D2 corregidos), bugs de SonarQube corregidos y acta de aprobación. Resultado: 84,3 / 100 (Aceptable); cumple el criterio de salida a producción. Datos y mediciones en `calidad/` |
| 13 | [Plan de pruebas ISO/IEC/IEEE 29119-3](13_Plan_de_Pruebas/Plan_de_Pruebas_ISO29119_Texticode.pdf) | 1.2 | Riesgos, niveles y técnicas de prueba con ejemplos reales, criterios de salida, cronograma, RACI, 27 casos de prueba de sistema, gestión de defectos y matriz de los 75 RF |
| 14 | [Plan de capacitación por rol](14_Plan_Capacitacion/Plan_Capacitacion_Texticode.pdf) | 1.0 | Diagnóstico de necesidades (ISO 10015:2019), objetivos medibles por rol, 5 sesiones de 2 h (administración, operarios en planta, clientes virtual y simulacro integrado), cronograma dentro de la fase 4, presupuesto de $500.000, evaluación en cuatro niveles (Kirkpatrick), riesgos, seguimiento y anexos: guías rápidas, listas de chequeo, asistencia, encuesta y acta |
| 15 | [Manual técnico](15_Manual_Tecnico/Manual_Tecnico_Texticode.pdf) | 1.0 | Arquitectura y recorrido de una petición, tecnologías, estructura del repositorio, entorno de desarrollo y variables de entorno, backend (middleware, servicios, convenciones), catálogo de los 116 endpoints con permisos, frontend, diccionario de las 17 tablas, seguridad, pruebas, despliegue (Cloudflare, Render y Supabase), procedimientos de mantenimiento, solución de problemas y deuda técnica |

Cada carpeta incluye su subcarpeta `img/` con los diagramas que el documento enlaza.

**Equipo:** Kevin Stevan Wagner Montenegro · Andrés Felipe Lancheros · Camilo Andrés Tibambre · Kevin Andrés Castro
