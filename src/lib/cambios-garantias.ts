/** Reglas puras de la página Cambios y Garantías (rangos, orden, filtros y exportación). */

export type KpisCambios = {
  prendas?: number; tickets?: number; cambios_talla?: number; garantias?: number;
  no_le_gusto?: number; pedido_equivocado?: number; valor_devuelto?: number;
  tasa_pct?: number; uds_vendidas_online?: number;
};
export type MotivoCambio = { grupo: string; n: number };
export type MesCambio = { mes: string; talla: number; garantia: number; no_gusto: number; total?: number };
export type CategoriaCambio = { categoria: string | null; solicitudes: number; talla: number; garantia: number };
export type ReferenciaCambio = {
  product_id: string | number; referencia: string | null; categoria: string | null;
  solicitudes: number; talla: number; garantia: number; no_gusto: number; pedido_equivocado: number;
  uds_online: number | null; pct: number | null; valor: number | null;
};
export type DetalleCambio = {
  product_id: string | number | null; fecha: string | null; ticket: string | null;
  referencia_producto: string | null; nombre: string | null; sku: string | null;
  grupo: string | null; motivo: string | null; comentario_cliente: string | null;
  precio_pagado: number | null; nombre_nuevo: string | null; sku_nuevo: string | null;
  url_reverso: string | null; es_garantia?: boolean | null; estado_calidad?: string | null;
};
export type ReporteCambios = {
  kpis: KpisCambios; por_motivo: MotivoCambio[]; por_mes: MesCambio[];
  por_categoria: CategoriaCambio[]; referencias: ReferenciaCambio[]; detalle: DetalleCambio[];
};

/** La función devuelve un JSON; se asegura que cada lista exista sin recalcular nada. */
export function normalizarReporte(data: unknown): ReporteCambios {
  const j = (data ?? {}) as Partial<ReporteCambios>;
  const lista = <T,>(v: unknown) => (Array.isArray(v) ? (v as T[]) : []);
  return {
    kpis: (j.kpis ?? {}) as KpisCambios,
    por_motivo: lista<MotivoCambio>(j.por_motivo),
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

const restarDias = (iso: string, dias: number) => {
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

/** % sobre vendido: rojo desde 15, ámbar entre 8 y 15. */
export function nivelPct(pct: number | null | undefined): "rojo" | "ambar" | null {
  if (pct == null || !Number.isFinite(Number(pct))) return null;
  const v = Number(pct);
  if (v >= 15) return "rojo";
  if (v >= 8) return "ambar";
  return null;
}

export type VistaReferencias = "todas" | "talla" | "garantia";
export type ColumnaReferencia = "referencia" | "categoria" | "solicitudes" | "talla" | "garantia" | "no_gusto" | "pedido_equivocado" | "uds_online" | "pct" | "valor";
export type OrdenReferencias = { columna: ColumnaReferencia; dir: "asc" | "desc" };

export const COLUMNAS_REFERENCIA: { key: ColumnaReferencia; label: string; numerica: boolean }[] = [
  { key: "referencia", label: "Referencia", numerica: false },
  { key: "categoria", label: "Categoría", numerica: false },
  { key: "solicitudes", label: "Solicitudes", numerica: true },
  { key: "talla", label: "Talla", numerica: true },
  { key: "garantia", label: "Garantía", numerica: true },
  { key: "no_gusto", label: "No le gustó", numerica: true },
  { key: "pedido_equivocado", label: "Pedido equivocado", numerica: true },
  { key: "uds_online", label: "Uds vendidas online", numerica: true },
  { key: "pct", label: "% sobre vendido", numerica: true },
  { key: "valor", label: "Valor", numerica: true },
];

export function ordenPorDefecto(vista: VistaReferencias): OrdenReferencias {
  if (vista === "talla") return { columna: "talla", dir: "desc" };
  if (vista === "garantia") return { columna: "garantia", dir: "desc" };
  return { columna: "solicitudes", dir: "desc" };
}

export function parseOrden(valor: string | null, vista: VistaReferencias): OrdenReferencias {
  const [columna, dir] = (valor ?? "").split(".");
  if (COLUMNAS_REFERENCIA.some((c) => c.key === columna) && (dir === "asc" || dir === "desc")) {
    return { columna: columna as ColumnaReferencia, dir };
  }
  return ordenPorDefecto(vista);
}

/** Al pulsar un encabezado: misma columna invierte; otra columna empieza desc (texto asc). */
export function siguienteOrden(actual: OrdenReferencias, columna: ColumnaReferencia): OrdenReferencias {
  if (actual.columna === columna) return { columna, dir: actual.dir === "asc" ? "desc" : "asc" };
  const numerica = COLUMNAS_REFERENCIA.find((c) => c.key === columna)?.numerica;
  return { columna, dir: numerica ? "desc" : "asc" };
}

export function referenciasVisibles(
  filas: ReferenciaCambio[], vista: VistaReferencias, buscar: string, orden: OrdenReferencias,
): ReferenciaCambio[] {
  const q = buscar.trim().toLowerCase();
  const numerica = COLUMNAS_REFERENCIA.find((c) => c.key === orden.columna)?.numerica;
  const signo = orden.dir === "asc" ? 1 : -1;
  return filas
    .filter((r) => (vista === "garantia" ? Number(r.garantia) > 0 : true))
    .filter((r) => !q || (r.referencia ?? "").toLowerCase().includes(q))
    .slice()
    .sort((a, b) => {
      const va = a[orden.columna], vb = b[orden.columna];
      if (numerica) {
        // Los vacíos siempre al final, sin importar la dirección.
        if (va == null && vb == null) return 0;
        if (va == null) return 1;
        if (vb == null) return -1;
        return (Number(va) - Number(vb)) * signo;
      }
      return String(va ?? "").localeCompare(String(vb ?? ""), "es") * signo;
    });
}

export const detalleDeProducto = (detalle: DetalleCambio[], productId: string | number | null) =>
  productId == null ? [] : detalle.filter((d) => String(d.product_id) === String(productId));

export const detallePorMotivo = (detalle: DetalleCambio[], grupo: string | null) =>
  !grupo ? detalle : detalle.filter((d) => d.grupo === grupo);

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
