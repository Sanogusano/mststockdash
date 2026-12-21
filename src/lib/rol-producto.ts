/** Rol "producto": consulta de producto en solo lectura, con el Resumen Ejecutivo reducido a los tops. */
export const ROL_PRODUCTO = "producto";
export const MODULO_RESUMEN = "dashboards.resumen_ejecutivo";
export const MODULO_RESUMEN_TOPS = "dashboards.resumen_tops";
/** Cualquiera de los dos permisos abre la ruta "/" y muestra "Resumen Ejecutivo" en el menú. */
export const MODULOS_RESUMEN = [MODULO_RESUMEN, MODULO_RESUMEN_TOPS];

type Permiso = { module_key: string; action_key: string; granted: boolean };

export const tienePermiso = (permisos: Permiso[] | null | undefined, modulo: string, accion = "view") =>
  (permisos ?? []).some((p) => p.module_key === modulo && p.action_key === accion && p.granted === true);

/** Puede abrir el Resumen Ejecutivo, completo o reducido. */
export const puedeVerResumen = (permisos: Permiso[] | null | undefined, isAdmin = false) =>
  isAdmin || MODULOS_RESUMEN.some((m) => tienePermiso(permisos, m));

/** Solo ve los tops: tiene dashboards.resumen_tops pero no dashboards.resumen_ejecutivo. */
export const soloTops = (permisos: Permiso[] | null | undefined, isAdmin = false) =>
  !isAdmin && tienePermiso(permisos, MODULO_RESUMEN_TOPS) && !tienePermiso(permisos, MODULO_RESUMEN);

/** El rol producto no exporta, descarga, carga, edita, crea ni configura en ninguna de sus pantallas. */
export const esSoloLectura = (role: string | undefined) => role === ROL_PRODUCTO;

/** Lista limpia de categorías (categoria_padre con venta), sin repetidos y en orden alfabético. */
export const categoriasLimpias = (rows: { categoria_padre?: string | null; tiene_venta?: boolean }[] | null | undefined) =>
  [...new Set((rows ?? []).filter((r) => r.tiene_venta === true).map((r) => (r.categoria_padre ?? "").trim()).filter(Boolean))].sort();
