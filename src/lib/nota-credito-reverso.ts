/** Reglas puras del flujo "Generar nota crédito" de Cambios y Garantías (visibilidad, vista previa y confirmación). */
import { supabase } from "@/integrations/supabase/client";

export const ACCIONES_NOTA_CREDITO = ["Generar nota crédito", "Falta nota crédito: el reemplazo ya se creó"];
export const ROLES_NOTA_CREDITO = ["admin", "finanzas", "personal_shopper"];
export const AVISO_PARCIAL = "Se creó parcialmente; avisa a finanzas antes de reintentar";

export type LineaNC = { nombre?: string | null; motivo?: string | null; con_iva?: number | null };
export type NotaNC = {
  tipo?: string | null; bodega?: string | null; ubicacion?: string | null; mueve_inventario?: boolean | null;
  lineas?: LineaNC[] | null; total_con_iva?: number | null; nc_ns_numero?: string | null;
};
export type RespuestaNC = {
  ok?: boolean | null; ticket?: string | null; pedido?: string | number | null;
  factura?: { numero?: string | null; cliente?: string | null; mostrador?: boolean | null } | null;
  notas?: NotaNC[] | null; avisos?: string[] | null; errores?: string[] | null; error?: string | null;
};
export type NotaCreada = {
  id: number; ticket_id: string; ubicacion_ns: string; estado: string; nc_ns_numero: string | null;
  valor: number | null; error: string | null; creado_por_email: string | null; creado_en: string | null;
};

export const rolPuedeNotaCredito = (role: string | null | undefined) => ROLES_NOTA_CREDITO.includes(role ?? "");
/** El botón solo aparece en las dos próximas acciones de nota crédito y para admin, finanzas o personal shopper. */
export const puedeGenerarNotaCredito = (role: string | null | undefined, proximaAccion: string | null | undefined) =>
  ROLES_NOTA_CREDITO.includes(role ?? "") && ACCIONES_NOTA_CREDITO.includes((proximaAccion ?? "").trim());

const lista = (v: unknown): string[] => (Array.isArray(v) ? v.map((x) => String(x ?? "").trim()).filter(Boolean) : []);
export const notasDe = (r: RespuestaNC | null | undefined): NotaNC[] => (Array.isArray(r?.notas) ? (r!.notas as NotaNC[]) : []);
export const avisosDe = (r: RespuestaNC | null | undefined) => lista(r?.avisos);
/** Errores a mostrar en rojo: la lista `errores` más el campo `error` si viene aparte. */
export function erroresDe(r: RespuestaNC | null | undefined): string[] {
  const e = lista(r?.errores);
  const suelto = String(r?.error ?? "").trim();
  return suelto && !e.includes(suelto) ? [...e, suelto] : e;
}

/** "Crear en NetSuite" solo con la casilla marcada, sin errores, con ok distinto de false y al menos una nota. */
export const puedeConfirmar = (r: RespuestaNC | null | undefined, casilla: boolean) =>
  casilla && !!r && r.ok !== false && erroresDe(r).length === 0 && notasDe(r).length > 0;

export const numerosCreados = (r: RespuestaNC | null | undefined) =>
  notasDe(r).map((n) => String(n.nc_ns_numero ?? "").trim()).filter(Boolean);

const TIPOS: Record<string, string> = {
  garantia: "Garantía", talla: "Cambio de talla", cambio_talla: "Cambio de talla",
  ajuste: "Ajuste por mayor valor facturado", ajuste_mayor_valor: "Ajuste por mayor valor facturado",
};
const clave = (v: unknown) => String(v ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().replace(/\s+/g, "_");
export const tituloNota = (n: NotaNC) => TIPOS[clave(n.tipo)] ?? (n.tipo || "Nota crédito");
export const bodegaNota = (n: NotaNC) => String(n.bodega ?? n.ubicacion ?? "").trim();

/** Color de la etiqueta de bodega: REV CALIDAD rojo, GUAYABAL azul, lo demás (ajuste) gris. */
export function claseBodega(bodega: string | null | undefined): string {
  const b = clave(bodega);
  if (b.includes("calidad")) return "bg-red-100 text-red-800 border-red-200";
  if (b.includes("guayabal")) return "bg-blue-100 text-blue-800 border-blue-200";
  return "bg-muted text-muted-foreground border-border";
}

/** Bodega del historial según ubicacion_ns: 18 = REV CALIDAD, 7 = GUAYABAL, ajuste = Ajuste mayor valor. */
export function bodegaHistorial(ubicacion: string | null | undefined): string {
  const u = String(ubicacion ?? "").trim();
  if (u === "18") return "REV CALIDAD";
  if (u === "7") return "GUAYABAL";
  if (u.toLowerCase() === "ajuste") return "Ajuste mayor valor";
  return u || "—";
}

const ESTADOS: Record<string, string> = { creada: "Creada", error: "Error", enviando: "Enviando" };
export const estadoHistorial = (e: string | null | undefined) => ESTADOS[String(e ?? "").toLowerCase()] ?? (e || "—");

/** Llama la función en modo prueba o real. Si responde con error HTTP conserva el cuerpo (errores, notas creadas). */
export async function invocarNotaCredito(ticket_id: string, modo: "prueba" | "real"): Promise<RespuestaNC> {
  const { data, error } = await supabase.functions.invoke("nota-credito-reverso", { body: { ticket_id, modo } });
  if (error) {
    let cuerpo: Record<string, unknown> | null = null;
    try {
      const c = await (error as { context?: { json?: () => Promise<unknown> } }).context?.json?.();
      if (c && typeof c === "object") cuerpo = c as Record<string, unknown>;
    } catch { /* cuerpo sin JSON */ }
    const texto = String(cuerpo?.error ?? cuerpo?.message ?? (error as { message?: string }).message ?? error);
    return { ...(cuerpo as RespuestaNC | null ?? {}), ok: false, error: texto };
  }
  return data && typeof data === "object" ? (data as RespuestaNC) : { ok: false, error: "La función respondió sin datos" };
}
