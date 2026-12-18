export const RUTA_CAMBIAR_CLAVE = "/cambiar-clave";
export const MIN_CLAVE = 10;

type ConMetadatos = { user?: { app_metadata?: Record<string, unknown> | null } | null } | null | undefined;
/** El usuario entra con una clave temporal y debe cambiarla antes de usar la app. */
export const debeCambiarClave = (s: ConMetadatos) => s?.user?.app_metadata?.debe_cambiar_clave === true;

/** Motivo por el que la clave nueva no sirve, o null si se puede guardar. */
export function validarClaveNueva(clave: string, confirmacion: string): string | null {
  if (clave.length < MIN_CLAVE) return `La contraseña debe tener al menos ${MIN_CLAVE} caracteres.`;
  if (!/\p{L}/u.test(clave)) return "La contraseña debe incluir al menos una letra.";
  if (!/\d/.test(clave)) return "La contraseña debe incluir al menos un número.";
  if (clave !== confirmacion) return "Las contraseñas no coinciden.";
  return null;
}

export type PasoClave = "guardar" | "marcar" | "refrescar";
/** Error en español según el paso que falló; el detalle técnico se conserva cuando no hay traducción. */
export function errorClaveEs(paso: PasoClave, error: unknown): string {
  const msg = String((error as { message?: string } | null)?.message ?? error ?? "").trim();
  if (/failed to fetch|network|load failed/i.test(msg)) return "No hay conexión. Revisa el internet e intenta de nuevo.";
  if (/session missing|jwt expired|sin sesi[oó]n|not authenticated/i.test(msg)) return "La sesión venció. Cierra sesión y vuelve a entrar.";
  if (paso === "guardar") {
    if (/different from the old/i.test(msg)) return "La nueva contraseña debe ser distinta a la anterior.";
    if (/should contain|at least|weak|pwned/i.test(msg)) return "La contraseña no cumple los requisitos de seguridad del sistema. Prueba con mayúsculas, minúsculas, números y un símbolo.";
    return `No se pudo cambiar la contraseña${msg ? `: ${msg}` : "."}`;
  }
  return `La contraseña se guardó, pero no se pudo confirmar el cambio${msg ? `: ${msg}` : ""}. Pulsa Guardar de nuevo.`;
}
