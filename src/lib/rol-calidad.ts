export const ROL_CALIDAD = "calidad";
export const RUTA_CALIDAD = "/ecommerce/cambios-garantias";

/** Calidad solo puede permanecer en Cambios y Garantías; cualquier otra ruta vuelve al módulo. */
export function rutaForzadaCalidad(role: string | null | undefined, pathname: string): string | null {
  if (role !== ROL_CALIDAD) return null;
  const ruta = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return ruta === RUTA_CALIDAD ? null : RUTA_CALIDAD;
}

/** Recepción desde un caso que todavía espera el paquete; los demás roles conservan su flujo actual. */
export const rolPuedeRecibirCaso = (role: string | null | undefined) =>
  ["personal_shopper", ROL_CALIDAD].includes(role ?? "");
