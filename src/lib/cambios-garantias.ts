/** Reglas puras de la pestaña Análisis de Cambios y Garantías (rangos, referencias y exportación). */

export type KpisCambios = {
  prendas?: number; prendas_cambio?: number; garantias?: number; uds_devueltas?: number;
  uds_vendidas_online?: number; valor_devuelto?: number;
  tasa_solicitudes_pct?: number | null; tasa_cambios_pct?: number | null;
  tasa_devolucion_pct?: number | null; tasa_garantias_pct?: number | null;
};
export type MesCambio = { mes: string; tasa_solicitudes_pct?: number | null; tasa_devolucion_pct?: number | null };
export type CategoriaCambio = { categoria: string | null };
export type ReferenciaCambio = {
  product_id: string | number; referencia: string | null; categoria: string | null;
  solicitudes: number; talla: number; garantia: number; devoluciones?: number | null;
  uds_online: number | null; pct: number | null; pct_devolucion?: number | null;
};
export type DetalleCambio = {
  product_id: string | number | null; fecha: string | null; ticket: string | null;
  referencia_producto: string | null; nombre: string | null; sku: string | null;
  grupo: string | null; motivo: string | null; comentario_cliente: string | null;
  precio_pagado: number | null; nombre_nuevo: string | null; sku_nuevo: string | null;
  url_reverso: string | null;
};
export type ReporteCambios = {
  kpis: KpisCambios; por_mes: MesCambio[]; por_categoria: CategoriaCambio[];
  referencias: ReferenciaCambio[]; detalle: DetalleCambio[];
};

/** La función devuelve un JSON; se asegura que cada lista exista sin recalcular nada. */
export function normalizarReporte(data: unknown): ReporteCambios {
  const j = (data ?? {}) as Partial<ReporteCambios>;
  const lista = <T,>(v: unknown) => (Array.isArray(v) ? (v as T[]) : []);
  return {
    kpis: (j.kpis ?? {}) as KpisCambios,
    por_mes: lista<MesCambio>(j.por_mes),
    por_categoria: lista<CategoriaCambio>(j.por_categoria),
    referencias: lista<ReferenciaCambio>(j.referencias),
    detalle: lista<DetalleCambio>(j.detalle),
  };
}

export type AtajoRango = "30d" | "90d" | "junio2026" | "anio";
export const ATAJOS_RANGO: { key: AtajoRango; label: string }[] = [
  { key: "30d", label: "30 días" },
  { key: "90d", label: "90 días" },
  { key: "junio2026", label: "Desde junio 2026" },
  { key: "anio", label: "Año" },
];

export const hoyBogota = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Bogota" });

export const restarDias = (iso: string, dias: number) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - dias);
  return d.toISOString().slice(0, 10);
};

/** Rango (fechas ISO) de cada atajo, terminando hoy. */
export function rangoAtajo(atajo: AtajoRango, hoy: string): { desde: string; hasta: string } {
  if (atajo === "30d") return { desde: restarDias(hoy, 30), hasta: hoy };
  if (atajo === "junio2026") return { desde: "2026-06-01", hasta: hoy };
  if (atajo === "anio") return { desde: `${hoy.slice(0, 4)}-01-01`, hasta: hoy };
  return { desde: restarDias(hoy, 90), hasta: hoy };
}

export function atajoActivo(desde: string, hasta: string, hoy: string): AtajoRango | null {
  return ATAJOS_RANGO.find(({ key }) => {
    const r = rangoAtajo(key, hoy);
    return r.desde === desde && r.hasta === hasta;
  })?.key ?? null;
}

/** % solicitudes: rojo desde 15, ámbar entre 8 y 15. */
export function nivelPct(pct: number | null | undefined): "rojo" | "ambar" | null {
  if (pct == null || !Number.isFinite(Number(pct))) return null;
  const v = Number(pct);
  if (v >= 15) return "rojo";
  if (v >= 8) return "ambar";
  return null;
}

export type VistaReferencias = "talla" | "garantia";
export const FILAS_POR_PAGINA = 20;

/** "Más cambios de talla": orden por talla. "Más garantías": solo con garantías, orden por garantía. */
export function referenciasVisibles(filas: ReferenciaCambio[], vista: VistaReferencias, buscar: string): ReferenciaCambio[] {
  const q = buscar.trim().toLowerCase();
  return filas
    .filter((r) => (vista === "garantia" ? Number(r.garantia) > 0 : true))
    .filter((r) => !q || (r.referencia ?? "").toLowerCase().includes(q))
    .slice()
    .sort((a, b) => Number(b[vista] ?? 0) - Number(a[vista] ?? 0));
}

export const detalleDeProducto = (detalle: DetalleCambio[], productId: string | number | null) =>
  productId == null ? [] : detalle.filter((d) => String(d.product_id) === String(productId));

export function filasExcelDetalle(detalle: DetalleCambio[]): Record<string, unknown>[] {
  return detalle.map((d) => ({
    Fecha: d.fecha ?? "",
    Ticket: d.ticket ?? "",
    Referencia: d.referencia_producto ?? "",
    "Talla / variante": d.nombre ?? "",
    SKU: d.sku ?? "",
    "Grupo de motivo": d.grupo ?? "",
    Motivo: d.motivo ?? "",
    "Comentario del cliente": d.comentario_cliente ?? "",
    "Precio pagado": d.precio_pagado ?? "",
    "Prenda pedida a cambio": d.nombre_nuevo ?? "",
    "SKU nuevo": d.sku_nuevo ?? "",
    Reversso: d.url_reverso ?? "",
  }));
}
