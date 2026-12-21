/** Reglas puras del chat de Philip: quién lo ve, qué historial se envía y cómo se lee la respuesta de la función. */
export const ROLES_PHILIP = ["admin", "gerencia"];
export const MAX_MENSAJES_PHILIP = 20;

export const SUGERENCIAS_PHILIP = [
  "¿Cuánto vendimos ayer por canal?",
  "¿Cómo va el cumplimiento de diciembre por tienda?",
  "Top 10 productos más vendidos esta semana online",
  "¿Qué tiendas tienen más descuento este mes?",
];

export type ConsultaPhilip = { proposito: string; sql: string; filas: number | null; error: string | null };
export type MensajePhilip = {
  id: string;
  role: "user" | "assistant";
  content: string;
  /** Respuesta con ok:false o fallo de la llamada: se pinta en gris y no se reenvía. */
  error?: boolean;
  consultas?: ConsultaPhilip[];
};
export type RespuestaPhilip = { ok: boolean; texto: string; consultas: ConsultaPhilip[] };

export const puedeUsarPhilip = (role: string | undefined | null) => !!role && ROLES_PHILIP.includes(role);

export const clavePhilip = (userId: string | undefined) => `philip:conversacion:${userId ?? "anon"}`;

export const nuevoIdPhilip = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

/** Historial que recibe la función: solo role y content de los últimos 20 mensajes reales. */
export function historialPhilip(mensajes: MensajePhilip[]) {
  return mensajes
    .filter(m => !m.error && m.content.trim() !== "")
    .slice(-MAX_MENSAJES_PHILIP)
    .map(({ role, content }) => ({ role, content }));
}

function texto(v: unknown): string | null {
  if (typeof v === "string") return v.trim() ? v : null;
  if (v && typeof v === "object") {
    const m = (v as { message?: unknown }).message;
    if (typeof m === "string" && m.trim()) return m;
    try { return JSON.stringify(v); } catch { return null; }
  }
  return v == null ? null : String(v);
}

function contarFilas(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (Array.isArray(v)) return v.length;
  if (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v))) return Number(v);
  return null;
}

export function consultasPhilip(v: unknown): ConsultaPhilip[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((c): c is Record<string, unknown> => !!c && typeof c === "object")
    .map(c => ({
      proposito: texto(c.proposito) ?? "Consulta",
      sql: typeof c.sql === "string" ? c.sql : "",
      filas: contarFilas(c.filas),
      error: texto(c.error),
    }));
}

export function leerRespuestaPhilip(data: unknown): RespuestaPhilip {
  if (!data || typeof data !== "object") return { ok: false, texto: "Philip respondió sin datos.", consultas: [] };
  const d = data as Record<string, unknown>;
  const consultas = consultasPhilip(d.consultas);
  if (d.ok === false) {
    return { ok: false, texto: texto(d.error) ?? texto(d.mensaje) ?? texto(d.message) ?? "Philip no pudo responder.", consultas };
  }
  const respuesta = [d.respuesta, d.mensaje, d.content, d.texto, d.reply].find(v => typeof v === "string" && v.trim() !== "") as string | undefined;
  if (!respuesta) return { ok: false, texto: texto(d.error) ?? "Philip respondió sin texto.", consultas };
  return { ok: true, texto: respuesta, consultas };
}

export const filasPhilip = (n: number | null) => (n == null ? "Sin dato de filas" : `${n.toLocaleString("es-CO")} ${n === 1 ? "fila" : "filas"}`);

export function leerConversacionPhilip(clave: string): MensajePhilip[] {
  try {
    const v = JSON.parse(sessionStorage.getItem(clave) ?? "[]");
    return Array.isArray(v) ? v.filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string") : [];
  } catch { return []; }
}

export function guardarConversacionPhilip(clave: string, mensajes: MensajePhilip[]) {
  try {
    if (mensajes.length === 0) sessionStorage.removeItem(clave);
    else sessionStorage.setItem(clave, JSON.stringify(mensajes));
  } catch { /* sin espacio o sin acceso: la conversación sigue en memoria */ }
}
