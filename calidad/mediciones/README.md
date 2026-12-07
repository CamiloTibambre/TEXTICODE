# Mediciones del Modelo de Calidad (6/12/2026)

Evidencia de las métricas medidas con el sistema real (backend + PostgreSQL) y 1.000 órdenes sintéticas.

| Archivo | Contenido |
|---|---|
| `medir-api.mjs` | Mide 30 llamadas por endpoint (p50 y p95). Requiere el API en `http://127.0.0.1:3999` y un administrador `admin.prueba` |
| `medir-pantallas.mjs` | Abre las 15 pantallas de los 4 roles en Chrome (escritorio y móvil 4G a 360 px) y mide carga, peticiones, errores y ancho |
| `resultados-api.json` | Resultado de `medir-api.mjs` |
| `resultados-pantallas.json` | Resultado de `medir-pantallas.mjs` |
| `prueba-limite-intentos.txt` | 12 inicios de sesión fallidos: el intento 11 responde 429 (RNF-007) |
| `prueba-respaldo-conteos.txt` | Conteos de la base original y de la restaurada con `pg_dump`/`pg_restore` (RNF-018) |

Los datos son sintéticos y la base de prueba se crea con los scripts de `DATABASE/`. Ver el Anexo C del Modelo de Calidad.
