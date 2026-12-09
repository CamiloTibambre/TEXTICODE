#!/usr/bin/env bash
# Laboratorio 1 — Respaldo completo de producción (esquema public).
# Se ejecuta dentro de un contenedor postgres:17 con:
#   DB_URL  = cadena del Session pooler de Supabase (variable de entorno, nunca en archivos)
#   /backups = C:\texticode-backups    /scripts = DATABASE\respaldo
set -euo pipefail
: "${DB_URL:?Falta la variable DB_URL}"
mkdir -p /backups/diarios && cd /backups/diarios
FECHA=$(date +%Y-%m-%d_%H-%M)
ARCH="texticode_diario_$FECHA.dump"
echo "=== Laboratorio 1: respaldo de producción ==="
echo "Fecha y hora: $(date '+%d/%m/%Y %H:%M:%S %Z')"
pg_dump --version
echo "--- pg_dump (tiempo real abajo) ---"
time pg_dump "$DB_URL" --schema=public --no-owner --no-privileges -Fc -f "$ARCH"
echo "--- Huella SHA-256 ---"
sha256sum "$ARCH" | tee "${ARCH%.dump}.sha256"
echo "--- Tamaño ---"
ls -l "$ARCH" | awk '{printf "%s bytes (%.1f KB)\n", $5, $5/1024}'
echo "--- Contenido ---"
echo "Tablas con datos (TABLE DATA): $(pg_restore --list "$ARCH" | grep -c 'TABLE DATA')  (debe ser igual al número de tablas de la base)"
echo "Políticas: $(pg_restore --list "$ARCH" | grep -c ' POLICY ') · Triggers: $(pg_restore --list "$ARCH" | grep -c ' TRIGGER ') · Funciones: $(pg_restore --list "$ARCH" | grep -c ' FUNCTION ')"
echo "=== Anexo A en producción ==="
psql "$DB_URL" -X -A -t -F ' = ' -f /scripts/anexo_a_conteos.sql | tee "conteo_produccion_$FECHA.txt"
echo "Tablas contadas: $(wc -l < "conteo_produccion_$FECHA.txt") · Total de filas: $(awk -F' = ' '{s+=$2} END {print s}' "conteo_produccion_$FECHA.txt")"
echo "=== Anexo B en producción ==="
psql "$DB_URL" -X -f /scripts/anexo_b_validacion.sql
echo "=== Listo: $ARCH ==="
