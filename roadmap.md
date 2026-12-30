# Roadmap

- [x] Agregar costos y margen en Top Productos/PDF y Salud por Línea, nuevos órdenes y exportaciones; pruebas y revisión escritorio/móvil con respuestas simuladas.

- [x] Salud por Línea: orden por venta/inventario/ventana persistente en URL, chips de líneas con filtros, depuración de líneas y CSV en el orden visible; 577 pruebas y revisión escritorio/móvil con respuestas simuladas.
- [x] Rehacer solo el Excel de cumplimiento con reporte_cumplimiento_diario, fecha del mes, dos bloques y formato del analista; 572 pruebas y descarga/errores en escritorio y móvil con respuestas simuladas. Excel admite una sola inmovilización: se fija TIENDA y el primer encabezado.
- [ ] Confirmar el Excel diario con sesión real; Supabase externo no permite generar una sesión de prueba.

- [x] CRM → Segmentos solo admin: mapa combinado, KPIs, revisión, evolución, movimientos, detalle filtrado/paginado y Excel; 567 pruebas y revisión escritorio/móvil con respuestas simuladas y archivos Excel de 100 clientes.
- [ ] Confirmar CRM Segmentos con sesión admin real; el Supabase externo no permite generar una sesión de prueba.

- [x] Integrar tallas sugeridas en Gestionar cambio: selección y validación por prenda, conservación en preparar/crear_draft completo y parcial, etiqueta aplicada y Cambiar; saldo y demás flujos intactos. Cinco pruebas nuevas y recorridos escritorio/móvil con respuestas simuladas. Se corrigió además la lectura de sincronización de Reversso al registro más reciente por el rechazo de agregados en PostgREST.

- [x] Agregar estado de sincronización con Reversso en Cambios y Garantías: texto junto al título, aviso amarillo sobre la bandeja tras 2 horas y actualización cada 5 minutos; ambos estados verificados en escritorio y móvil con respuestas simuladas, sin alterar el resto del módulo.

- [x] Limitar el rol Calidad a Cambios y Garantías y habilitar recepción, revisión, gestión de cambio e impresión; pruebas de menú, redirección y botones, y revisión escritorio/móvil con respuestas simuladas. Generar nota crédito permanece oculto para Calidad.

- [x] Módulo Cambios y Garantías: recibir sin guía con guía real opcional, aviso de garantía, responsables por rol, pedido parcial, pestañas Entregas a bodega (acta carta imprimible, recepción de lotes) y Registro de garantías (Excel de 16 columnas), rol Calidad creado. Pruebas y revisión escritorio/móvil con respuestas simuladas.
- [ ] Verificar el módulo con sesión real: recibir sin guía, crear un lote, imprimir el acta en papel y recibirlo; asignar el rol Calidad a un usuario.

- [x] Gestionar cambio en el detalle: preparación con la estructura suministrada, opciones y confirmación de draft, saldo, errores sin cerrar y refresco; 508 pruebas aprobadas y revisión escritorio/móvil con respuestas simuladas.
- [ ] Verificar Gestionar cambio con sesión real: creación de draft/saldo y estructura de gestiones existentes; no se ejecutan operaciones reales sin confirmación del propietario.

- [x] Recibir paquetes: asignación admin persistente durante la apertura, reasignación con mensaje y refresco, nombres de asignado/receptor, 497 pruebas aprobadas y revisión visual en escritorio/móvil sin tocar el escáner.

- [x] Crear CRM Tiendas en /crm-tiendas: acceso por rol y bloqueo de crm_tienda, clientes para contactar con freno, panel Preparar mensaje, biblioteca de piezas y aviso de Showroom en el catálogo público; 12 pruebas con respuestas simuladas.
- [ ] Pestaña Enviados de CRM Tiendas: espera una función en Supabase que liste los envíos de la tienda (y dónde guardar el nombre de la asesora).
- [ ] Verificar CRM Tiendas con sesión real: generar mensaje, copiar imagen, subir pieza y abrir WhatsApp Web.

- [x] Ajustar Reserva Showroom: permisos por acción, empleado obligatorio y asignación pendiente, Excel NetSuite/Entregas y lista sin_empleado; pruebas de reglas y flujos con respuestas de prueba aprobadas.
- [ ] Verificar Reserva Showroom con sesión y datos reales: Supabase externo no permite generar una sesión de prueba.

- [x] Crear Black Friday Live en /bf-live con permisos existentes, consulta cada 20 s, cuenta regresiva, presupuesto animado, KPIs, rankings y avisos de pedidos; sin cambiar RPC ni otros módulos. Cinco pruebas aprobadas, compilación correcta y revisión de escritorio/TV/celular con datos de muestra; pantalla completa, sonido y aviso de 3 s verificados.
- [ ] Verificar Black Friday Live con sesión y ventas reales: Supabase externo no permite generar sesión de prueba; la ruta real redirige a login. Permiso EXECUTE de bf_live para authenticated confirmado.

- [x] Unificar la carga completa de RPC de Rebajas y Salud de Producto, mostrar progreso de SKUs y total bajo la tabla, sin cambiar RPC ni columnas; 16 pruebas aprobadas y compilación correcta. Revisión con datos reales no disponible: Supabase externo y pantalla redirigida a login.

- [x] Agregar SKU padre, Referencia NS y SKUs hijos a Salud de Producto con vista paginada y caché de 30 minutos, búsqueda local y exportaciones con identificadores como texto; sin cambiar RPC.

- [x] Actualizar Factura a y Comprador en las cuatro pestañas y elegir documento ambiguo en la vista previa NetSuite, conservando estados y controles existentes; probado con respuestas de prueba, pendiente creación real por la limitación de sesión ya registrada.

- [x] Agregar creación de cliente NetSuite en Pendientes de Facturación: vista previa, confirmación, errores y recarga usando la función existente y controles compartidos.
- [x] Leer el Nombre del diálogo de "cliente.nombre" de la función; si viene vacío muestra "Sin nombre" en rojo y bloquea Confirmar. 133 pruebas aprobadas; creación real sigue sin poder verificarse.
- [ ] Verificar creación NetSuite con sesión y datos reales: Supabase externo sin sesión disponible; no se ejecutan creaciones reales sin revisión del cliente.

- [x] Ajustar Mayoristas: tres donas, ranking a ancho completo, segmentos RFM y filtros de clientes, productos sin venta con detalle y Excel; conservar los bloques protegidos. Verificación visual con datos de prueba en escritorio/celular; acceso real redirige a login.

- [x] Agregar pestaña Cartera en Mayoristas: saldos actuales, detalle por cliente, recaudo del período, gráfico mensual y Excel; mantener RPC y demás pestañas. 24 pruebas aprobadas; vista móvil/escritorio, detalle y archivos Excel verificados con datos de prueba.
- [ ] Verificar Cartera con sesión y datos reales: Supabase externo sin sesión disponible; la ruta real redirige a login. Las cuatro RPC existentes permiten ejecución authenticated.

- [x] Ajustar solo Mayoristas: donas compartidas, medallero de clientes, tabla de vendedoras sin variación anual y productos con colección/vida agrupadas; retirar concentración top 3. Verificado en 375px y 1280px con datos de prueba.

- [x] Reutilizar la presentación ejecutiva en Mayoristas sin cambiar sus RPC; comprobar selector y error visible en escritorio y móvil con datos de prueba.

- [x] Evitar desbordamiento móvil y revisar a 375px Resumen Ejecutivo, Precios monitor/lotes, Estado del Sistema (Integridad) y Logística/Traslados con datos de prueba.
- [x] Corregir presupuesto por universo seleccionado usando la misma venta del KPI, sin cambiar RPCs.
- [x] Unificar montos compactos de KPIs, pasar 21 pruebas y confirmar octubre mediante lectura de datos: Tiendas 90,6%, Outlets 85,3%.
- [ ] Verificación autenticada con datos reales de estas pantallas: Supabase externo sin sesión disponible; revisión visual completada con datos de prueba.

- [x] Publicar Participación por Género (tarjeta visible en pestaña Venta Directa)
- [x] Rediseñar tarjeta "Participación por Género": barras por género con escala fija 0–100%, stock atenuado, frase de brecha, rango de fechas en subtítulo, debajo de "Participación por Línea"
- [x] Publicar cambios

- [x] Sustituir Distribución por embudo, tiendas y curva de tallas con RPC existentes y filtros URL.
- [x] Exportar cada nivel a Excel y PDF sin calcular métricas en cliente.
- [x] Verificar compilación y exportaciones PDF/Excel con datos de prueba; PDF revisado visualmente sin cortes ni superposiciones.
- [ ] Verificar navegación autenticada de Distribución: bloqueada por Supabase externo sin sesión de prueba disponible.

- [x] Restaurar desglose SKU por título e identificadores reales y enlaces con filtros.
- [x] Proteger rankings por tienda contra respuestas anteriores y conservar fechas en URL.
- [ ] Ranking agregado por zona: requiere ampliar la RPC (no admite zona ni lista de tiendas); pendiente autorización.

- [x] Refactorizar la presentación de Baja Rotación: tabla amplia, fotos cuadradas, tarjetas de nivel, tooltips, cabecera fija y paginación independiente.

- [x] Mostrar stand-by, ST total, desglose de bodegas y estado Sin liberar en Salud de Producto y sus exportaciones, conservando la carga y ventas.

- [x] Actualizar Reporte de Facturación con filtros de zona/tienda, nuevos estados y columnas, corte automático, orden servidor y exportación completa.
- [x] Alimentar Zona y Tienda del Reporte de Facturación solo con ubicaciones que tuvieron pedidos en el rango activo.
- [x] Proteger el ordenamiento del Reporte de Facturación ante nulos y desacoplar la descarga Excel del render de la tabla.
- [x] Reutilizar el preloader del Resumen Ejecutivo en la carga inicial y señalar recargas del Reporte de Facturación sin ocultar datos previos.
- [x] Enviar estado y búsqueda a la RPC antes de paginar, con debounce y totales coherentes por tarjeta.
- [x] Compactar el Reporte de Facturación a ocho columnas agrupadas y comparar venta/facturación con IVA.
- [x] Pestaña "Órdenes" en Mayoristas (junto a "Venta por Cliente"): KPIs Pedido vs. Facturado/No despachado/Pendientes/Duplicados, gráfico mensual barras+línea, tablas por agrupación, pendientes, no despachadas y duplicados plegables; filtros periodo del Resumen + vendedora. Controles 2026 verificados contra la base (97,3% · $633,0M · 105 duplicados · Lorena 99,5% · Tatiana 93,2%). Typecheck y 13 pruebas OK.
- [x] Cuarta pestaña "Facturado a Cliente Mostrador" en Pendientes de Facturación: estado facturado_mostrador con pedido, fecha, razón social, documentos Qikify/Empresa, origen, factura y factura_cliente; filtro por origen con "Pidió factura" por defecto y tarjeta con total + cantidad que pidió factura. Control real: 234 registros, 12 de origen etiqueta. Typecheck OK y 47 pruebas aprobadas.
- [ ] Verificar la pestaña Facturado a Cliente Mostrador con sesión real: Supabase externo sin sesión disponible; la ruta autenticada redirige a login.
- [x] Pendientes de Facturación: opción "Tarjeta de regalo (no facturable)" en el filtro de estado, distintivo gris "Tarjeta de regalo" y exclusión de los contadores de pendientes/errores y del total sin filtro. Control real sep 1 – nov 10 de 2026: 18 pedidos en ese estado; 21.050 en el total sin filtro. 7 pruebas nuevas aprobadas y tipos limpios; sin revisión autenticada (Supabase externo sin sesión).
- [x] Diálogo Crear cliente en NetSuite: Email, Teléfono y Dirección leen cliente.email, cliente.telefono y cliente.direccion_envio de la respuesta (ya no del payload); Nombre sigue en cliente.nombre con "Sin nombre" en rojo y Confirmar bloqueado. 42 pruebas aprobadas; sin revisión autenticada (Supabase externo sin sesión).
- [x] Diálogo Crear lote de precios: casilla "Permitir subir el precio (reducir descuento)" solo con acción Dejar en, aviso ámbar arriba del botón y parámetro p_permitir_subir en precio_lote_crear (false en cualquier otra acción); se reinicia al cambiar de acción, cerrar o crear. 4 pruebas nuevas aprobadas (138 en total) y tipos limpios.

- [x] Composición por Colección: montos en millones enteros con separador de miles ("$1.704M", "$6.871M") sin "MM" en filas, detalle, tooltip y total; formato KPI intacto. 26 pruebas aprobadas; sin sesión real (Supabase externo).
- [x] Desempeño de Productos: "Ver detalle por tienda" resuelve productos de varias tallas (sku "Varias Tallas") buscando por title en product_catalog, avisa con toast "No se encontró el producto en el catálogo" si no hay product_id y muestra "Cargando…" mientras busca. 5 pruebas nuevas (170 en total) OK; sin sesión real (Supabase externo).

- [x] Pasar venta_neta de reporte_top_productos_global a la tabla, la tarjeta de unidades y el PDF de Desempeño de Productos, en formato "$45,1M"/"$850k"; 177 pruebas y PDF renderizado con datos reales verificados.
- [x] Reemplazar el envío individual del diálogo Compartir enlace por copia del enlace y del mensaje para Zenvia; mensaje verificado con prueba.
- [x] Convertir el catálogo público en un pedido persistente de varios productos con cantidades, límites de stock y envío consolidado por WhatsApp; flujo completo verificado en navegador con datos de muestra.
- [x] Aumentar el logo de la franja superior del catálogo público a las clases solicitadas; revisado visualmente en 390 px.

- [x] Crear Catálogo Showroom en /catalogo-showroom con el mismo permiso de Catálogo, RPC y exportaciones independientes, precios full/página, inventario NetSuite y sin compartir, WhatsApp, vista comercial ni contenido online/Guayabal; /catalogo quedó sin cambios. 16 pruebas aprobadas, typecheck limpio, pantalla escritorio/móvil y descargas JPG/PDF verificadas con datos de muestra.
- [ ] Verificar /catalogo-showroom con sesión y datos reales: el Supabase externo no permite generar una sesión de prueba; ambas RPC existen y tienen EXECUTE para authenticated.

- [x] Agrupar Catálogo en el menú, integrar Pedidos y Carritos abandonados al marco interno protegido y separar la tabla de carritos sin alterar consultas ni permisos; 27 pruebas y compilación correctas, ambas rutas redirigen a login sin sesión.
- [ ] Verificar menú, pedidos y carritos con sesión real: Supabase externo no permite generar sesión de prueba.
