-- anexo_a_conteos.sql — Conteo de registros de TODAS las tablas del esquema public.
-- Se arma solo con las tablas que existen, así no falla si la base tiene una tabla
-- más o una menos que la documentación (17 en el esquema actual).
SELECT t.table_name AS tabla,
       (xpath('/row/c/text()',
              query_to_xml(format('SELECT COUNT(*) AS c FROM public.%I', t.table_name), false, true, '')
       ))[1]::text::int AS filas
  FROM information_schema.tables t
 WHERE t.table_schema = 'public' AND t.table_type = 'BASE TABLE'
 ORDER BY 1;
