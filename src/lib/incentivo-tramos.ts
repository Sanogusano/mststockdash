export const TIPO_PAGO_ESCALONADO = "por_unidad_escalonado";

export interface TramoPago { desde: number; hasta: number | null; valor: number }

/** Returns an error message, or null when tramos are valid. */
export function validarTramos(tramos: TramoPago[]): string | null {
  if (!tramos.length) return "Agrega al menos un tramo.";
  const ord = [...tramos].sort((a, b) => a.desde - b.desde);
  for (let i = 0; i < ord.length; i++) {
    const t = ord[i];
    if (!Number.isInteger(t.desde) || t.desde < 1) return `Tramo ${i + 1}: "Desde" debe ser un entero ≥ 1.`;
    if (t.hasta !== null && (!Number.isInteger(t.hasta) || t.hasta < t.desde)) return `Tramo ${i + 1}: "Hasta" debe ser ≥ "Desde".`;
    if (!(t.valor > 0)) return `Tramo ${i + 1}: el valor por unidad debe ser mayor a 0.`;
    if (i > 0) {
      const prev = ord[i - 1];
      if (prev.hasta === null) return "Solo el último tramo puede quedar sin \"Hasta\" (en adelante).";
      if (t.desde <= prev.hasta) return `Los tramos ${i} y ${i + 1} se cruzan.`;
    }
  }
  if (ord[0].desde !== 1) return "El primer tramo debe empezar en 1.";
  return null;
}

export function parseTramos(pp: unknown): TramoPago[] {
  const raw = (pp as { tramos?: unknown } | null)?.tramos;
  if (!Array.isArray(raw)) return [];
  return raw.map((t: any) => ({ desde: Number(t?.desde), hasta: t?.hasta == null ? null : Number(t.hasta), valor: Number(t?.valor) }));
}

export const nuevoTramo = (tramos: TramoPago[]): TramoPago => {
  const last = tramos[tramos.length - 1];
  return { desde: last ? (last.hasta ?? last.desde) + 1 : 1, hasta: null, valor: 0 };
};
