export const REFRESCO_SINCRONIZACION_REVERSO_MS = 5 * 60 * 1000;
export const LIMITE_SINCRONIZACION_REVERSO_MS = 2 * 60 * 60 * 1000;

export type EstadoSincronizacionReverso = {
  minutos: number;
  atrasada: boolean;
};

/** Calcula el estado desde el último timestamp guardado, sin desplazar la fecha a otra zona. */
export function calcularEstadoSincronizacionReverso(
  sincronizadoEn: string | null | undefined,
  ahora = Date.now(),
): EstadoSincronizacionReverso | null {
  if (!sincronizadoEn) return null;
  const marca = new Date(sincronizadoEn).getTime();
  if (!Number.isFinite(marca)) return null;
  const diferencia = ahora - marca;
  return {
    minutos: Math.max(0, Math.floor(diferencia / 60_000)),
    atrasada: diferencia > LIMITE_SINCRONIZACION_REVERSO_MS,
  };
}

export function textoReverssoActualizado(minutos: number): string {
  return `Reversso actualizado: hace ${minutos} min`;
}

export function fechaHoraColombia(fecha: string): string {
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: "America/Bogota",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(fecha));
}

export function mensajeSincronizacionReversoAtrasada(sincronizadoEn: string): string {
  return `La sincronización con Reversso no se actualiza desde ${fechaHoraColombia(sincronizadoEn)}. Los tickets nuevos pueden no aparecer. Avisa a Andrés.`;
}
