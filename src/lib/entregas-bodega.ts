/** Reglas puras de "Entregas a bodega" de Cambios y Garantías. */
export type PrendaPendiente = {
  producto_id: string; ticket_id?: string | null; caso?: string | null; cliente?: string | null; sku?: string | null; nombre?: string | null;
  nota_credito?: string | null; bodega?: string | null; bodega_ns_id?: string | null; garantia?: boolean | null;
  revisado_en?: string | null; responsable?: string | null;
};
export type EstadoEntrega = "enviada" | "recibida" | "recibida_con_novedad";
export type LoteEntrega = {
  id: number; lote?: string | null; bodega?: string | null; estado?: EstadoEntrega | string | null; creado_en?: string | null; creado_por?: string | null;
  recibido_en?: string | null; recibido_por?: string | null; total_prendas?: number | null;
};
export type ItemEntrega = {
  producto_id: string; caso?: string | null; cliente?: string | null; sku?: string | null; nombre?: string | null; cantidad?: number | null;
  nota_credito?: string | null; recibido?: boolean | null; estado_calidad?: string | null; comentario?: string | null;
};
export type EntregaDetalle = LoteEntrega & { notas?: string | null; items?: ItemEntrega[] | null };
export type RespuestaPendientes = { ok?: boolean | null; mensaje?: string | null; prendas?: PrendaPendiente[] | null };
export type RespuestaCrearEntrega = { ok?: boolean | null; mensaje?: string | null; entregas?: EntregaDetalle[] | null };
export type RespuestaRecibirEntrega = { ok?: boolean | null; mensaje?: string | null; entrega?: EntregaDetalle | null };

export const ESTADOS_CALIDAD = ["PRIMERA", "OUTLET", "TIPO B", "TIPO C", "DONACION", "SE REPARA", "SE RECHAZA"] as const;
export const ROLES_RECIBIR_ENTREGA = ["admin", "calidad", "personal_shopper"];
export const rolPuedeRecibirEntrega = (role: string | null | undefined) => ROLES_RECIBIR_ENTREGA.includes(role ?? "");

export const ESTADOS_ENTREGA: { key: EstadoEntrega; label: string }[] = [
  { key: "enviada", label: "Enviada" },
  { key: "recibida", label: "Recibida" },
  { key: "recibida_con_novedad", label: "Recibida con novedad" },
];
export const etiquetaEstadoEntrega = (e: string | null | undefined) => ESTADOS_ENTREGA.find((x) => x.key === e)?.label ?? (e || "—");
export function claseEstadoEntrega(e: string | null | undefined): string {
  if (e === "recibida") return "bg-emerald-100 text-emerald-800 border-emerald-200";
  if (e === "recibida_con_novedad") return "bg-amber-100 text-amber-800 border-amber-200";
  return "bg-muted text-muted-foreground border-border";
}

/** Agrupa las prendas por bodega destino conservando el orden en que llegan. */
export function agruparPorBodega(prendas: PrendaPendiente[] | null | undefined): { bodega: string; prendas: PrendaPendiente[] }[] {
  const grupos = new Map<string, PrendaPendiente[]>();
  (prendas ?? []).forEach((p) => {
    const b = p.bodega || "Sin bodega";
    if (!grupos.has(b)) grupos.set(b, []);
    grupos.get(b)!.push(p);
  });
  return [...grupos.entries()].map(([bodega, lista]) => ({ bodega, prendas: lista }));
}

export type MarcaEntrega = { recibido: boolean | null; estado_calidad: string; comentario: string };
export type MarcasEntrega = Record<string, MarcaEntrega>;
export const MARCA_VACIA: MarcaEntrega = { recibido: null, estado_calidad: "", comentario: "" };

/** Confirmar exige "¿Llegó?" en todas las prendas y estado de calidad en las que sí llegaron. */
export function puedeConfirmarRecepcion(items: ItemEntrega[] | null | undefined, marcas: MarcasEntrega): boolean {
  const lista = items ?? [];
  return lista.length > 0 && lista.every((i) => {
    const m = marcas[i.producto_id];
    if (!m || m.recibido === null) return false;
    return m.recibido === false || (ESTADOS_CALIDAD as readonly string[]).includes(m.estado_calidad);
  });
}

export function cuerpoRecepcion(entregaId: number, items: ItemEntrega[] | null | undefined, marcas: MarcasEntrega, notas: string) {
  return {
    p_entrega_id: entregaId,
    p_items: (items ?? []).map((i) => {
      const m = marcas[i.producto_id] ?? MARCA_VACIA;
      return { producto_id: i.producto_id, recibido: m.recibido, estado_calidad: m.recibido ? m.estado_calidad : null, comentario: m.comentario.trim() };
    }),
    p_notas: notas.trim() || null,
  };
}

export const totalPrendas = (d: EntregaDetalle) =>
  Number(d.total_prendas ?? (d.items ?? []).reduce((s, i) => s + Number(i.cantidad ?? 1), 0));
