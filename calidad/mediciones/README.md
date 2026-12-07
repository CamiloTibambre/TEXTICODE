# Mediciones del Modelo de Calidad (6/12/2026)

Evidencia de las métricas medidas con el sistema real (backend + PostgreSQL) y 1.000 órdenes sintéticas.

| Archivo | Contenido |
|---|---|
| `medir-api.mjs` | Mide 30 llamadas por endpoint (p50 y p95). Requiere el API en `http://127.0.0.1:3999` y un administrador `admin.prueba` |
| `medir-pantallas.mjs` | Abre las 15 pantallas de los 4 roles en Chrome (escritorio y móvil 4G a 360 px) y mide carga, peticiones, errores y ancho |
| `resultados-api.json` | Resultado de `medir-api.mjs` (primera medición, antes de corregir D1 y D2) |
| `resultados-pantallas.json` | Resultado de `medir-pantallas.mjs` (primera medición: Producción 7,06 s y 1.349 peticiones) |
| `prueba-limite-intentos.txt` | 12 inicios de sesión fallidos: el intento 11 responde 429 (RNF-007) |
| `resultados-pantallas-despues-D1-D2.json` | Nueva medición de las 15 pantallas después de corregir los defectos D1 y D2 (commit dcc81a0) |
| `resultados-api-despues-D1-D2.json` | Nueva medición del API después de la corrección, con compresión gzip |
| `medir-endpoints-nuevos.mjs` y `resultados-endpoints-nuevos.json` | Tiempos de los endpoints nuevos: materiales y fases en bloque, y avance del cliente |
| `prueba-respaldo-conteos.txt` | Conteos de la base original y de la restaurada con `pg_dump`/`pg_restore` (RNF-018) |

Los datos son sintéticos y la base de prueba se crea con los scripts de `DATABASE/`. Ver el Anexo C del Modelo de Calidad.
