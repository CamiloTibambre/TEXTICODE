#!/usr/bin/env bash
# Laboratorio 2 — Restauración del último respaldo en un PostgreSQL 17 desechable (Docker).
# Se ejecuta DENTRO del contenedor texticode-restore (docker exec).
set -uo pipefail
cd /backups/diarios
ARCH=$(ls -t texticode_diario_*.dump | head -1)
BASE="${ARCH%.dump}"; FECHA="${BASE#texticode_diario_}"
INICIO=$(date +%s)
echo "=== Laboratorio 2: restauración ==="
echo "Inicio: $(date '+%d/%m/%Y %H:%M:%S %Z')"
echo "Respaldo usado: $ARCH"
echo "--- Verificación de la huella ---"
sha256sum -c "$BASE.sha256" || { echo "HUELLA INVÁLIDA: no se restaura"; exit 1; }
until pg_isready -U postgres -q; do sleep 1; done
psql -U postgres -X -q -f /scripts/stubs_supabase.sql
pg_restore -l "$ARCH" | grep -vE " SCHEMA - public | COMMENT - SCHEMA public " > /tmp/lista.toc
echo "--- pg_restore (tiempo real abajo) ---"
time pg_restore -U postgres -d postgres --no-owner --no-privileges --exit-on-error -L /tmp/lista.toc "$ARCH"
echo "Código de salida de pg_restore: $?"
echo "=== Anexo A en la copia restaurada ==="
psql -U postgres -X -A -t -F ' = ' -f /scripts/anexo_a_conteos.sql | tee "conteo_restaurado_$FECHA.txt"
if diff -q "conteo_produccion_$FECHA.txt" "conteo_restaurado_$FECHA.txt" >/dev/null; then
  echo "Conteos: $(wc -l < "conteo_restaurado_$FECHA.txt")/$(wc -l < "conteo_produccion_$FECHA.txt") tablas iguales a producción"
else
  echo "Conteos DIFERENTES:"; diff "conteo_produccion_$FECHA.txt" "conteo_restaurado_$FECHA.txt"
fi
echo "=== Anexo B en la copia restaurada ==="
psql -U postgres -X -f /scripts/anexo_b_validacion.sql
echo "=== Objetos restaurados ==="
psql -U postgres -X -A -t -c "SELECT 'Políticas RLS: ' || COALESCE(string_agg(tablename||'.'||policyname, ', '), 'ninguna') FROM pg_policies WHERE schemaname='public'"
psql -U postgres -X -A -t -c "SELECT 'Triggers: ' || COALESCE(string_agg(tgname, ', '), 'ninguno') FROM pg_trigger WHERE NOT tgisinternal"
psql -U postgres -X -A -t -c "SELECT 'Funciones: ' || COALESCE(string_agg(proname, ', '), 'ninguna') FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public'"
echo "Restauración técnica: $(( $(date +%s) - INICIO )) s (falta la prueba funcional)"
