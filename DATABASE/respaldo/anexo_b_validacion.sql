-- anexo_b_validacion.sql — cada fila debe dar 0 (salvo la nota)
SELECT 'stock_negativo' AS chequeo, COUNT(*) FROM public.material
 WHERE "Stock_Actual" < 0
UNION ALL
SELECT 'stock_min_mayor_max', COUNT(*) FROM public.material
 WHERE "Stock_Maximo" > 0 AND "Stock_Minimo" > "Stock_Maximo"
UNION ALL
SELECT 'orden_cantidad_invalida', COUNT(*) FROM public.orden_produccion
 WHERE "Cantidad" <= 0
UNION ALL
SELECT 'orden_realizadas_mayor_cantidad', COUNT(*) FROM public.orden_produccion
 WHERE "Unidades_Realizadas" > "Cantidad"
UNION ALL  -- huérfanos por llave foránea (posibles si se restauró con triggers desactivados)
SELECT 'comprobante_sin_orden', COUNT(*) FROM public.comprobantes c
  LEFT JOIN public.orden_produccion o ON o."Id_Orden" = c."Id_Orden"
 WHERE o."Id_Orden" IS NULL
UNION ALL
SELECT 'fase_sin_orden', COUNT(*) FROM public.orden_operario f
  LEFT JOIN public.orden_produccion o ON o."Id_Orden" = f."Id_Orden"
 WHERE o."Id_Orden" IS NULL
UNION ALL
SELECT 'orden_sin_cliente', COUNT(*) FROM public.orden_produccion o
  LEFT JOIN public.usuario u ON u."Id_Usuario" = o."Id_Cliente"
 WHERE u."Id_Usuario" IS NULL
UNION ALL
SELECT 'movimiento_sin_material', COUNT(*) FROM public.material_movimiento m
  LEFT JOIN public.material mt ON mt."Id_Material" = m."Id_Material"
 WHERE mt."Id_Material" IS NULL
UNION ALL  -- aislamiento multiempresa: el cliente de la orden debe ser de la misma empresa
SELECT 'orden_cliente_otra_empresa', COUNT(*) FROM public.orden_produccion o
  JOIN public.usuario_empresa ue ON ue."Id_Usuario" = o."Id_Cliente"
 WHERE ue."Id_Empresa" <> o."Id_Empresa"
UNION ALL
SELECT 'material_otra_empresa_en_orden', COUNT(*) FROM public.orden_material om
  JOIN public.material m ON m."Id_Material" = om."Id_Producto"
 WHERE m."Id_Empresa" <> om."Id_Empresa"
UNION ALL  -- NOTA: el valor esperado es 1 (superadministrador sin empresa)
SELECT 'usuario_sin_empresa', COUNT(*) FROM public.usuario u
 WHERE NOT EXISTS (SELECT 1 FROM public.usuario_empresa ue
                    WHERE ue."Id_Usuario" = u."Id_Usuario");

-- Secuencias: tras una restauración parcial, el siguiente id no debe chocar
SELECT 'orden_produccion' AS tabla,
       (SELECT last_value FROM public."orden_produccion_Id_Orden_seq") AS secuencia,
       (SELECT COALESCE(MAX("Id_Orden"),0) FROM public.orden_produccion) AS max_id;
-- Si secuencia < max_id:
-- SELECT setval('public."orden_produccion_Id_Orden_seq"', (SELECT MAX("Id_Orden") FROM public.orden_produccion));
