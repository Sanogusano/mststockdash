export const RUTA_SEGMENTOS = "/crm/segmentos";
export const SEGMENTOS = ["Campeones", "Leales", "En riesgo", "No puedo perderlos", "Prometedores", "Ocasionales", "Solo de paso", "Cuenta genérica"] as const;
export const COLORES_SEGMENTO: Record<string, string> = {
  Campeones: "#047857", Leales: "#0e7490", "En riesgo": "#b45309", "No puedo perderlos": "#be123c",
  Prometedores: "#2563eb", Ocasionales: "#7c3aed", "Solo de paso": "#64748b", "Cuenta genérica": "#475569",
};
export const colorSegmento = (s: string) => COLORES_SEGMENTO[s] ?? "#64748b";
export const CICLOS = ["nuevo", "segunda_pendiente", "recurrente", "reactivado", "inactivo"] as const;
export const etiquetaCiclo = (s?: string | null) => ({ nuevo: "Nuevo", segunda_pendiente: "Segunda pendiente", recurrente: "Recurrente", reactivado: "Reactivado", inactivo: "Inactivo" }[s ?? ""] ?? s ?? "—");
export type SegmentoCrm = { segmento: string; clientes: number; valor_12m: number; suscritos: number; en_shopify: number; omnicanal: number; nuevos: number; para_revisar: number };
export type MovimientoCrm = { desde: string; hacia: string; clientes: number };
export type HistorialCrm = { mes: string; segmento: string; clientes: number };
export type TableroSegmentos = { mes: string | null; calculado_en: string | null; segmentos: SegmentoCrm[]; movimientos: MovimientoCrm[]; historial: HistorialCrm[] };
export type ClienteSegmento = {
  cliente_key?: string; nombre: string | null; email: string | null; celular: string | null; segmento: string;
  segmento_anterior: string | null; cambio_en: string | null; ciclo: string | null; canal: string | null;
  valor_12m: number; valor_total: number; compras_total: number; primera_compra: string | null; ultima_compra: string | null;
  dias_sin_compra: number | null; acepta_email: boolean; revisar: boolean; shopify_customer_id: string | number | null;
};
export type ListaClientesSegmento = { total: number; clientes: ClienteSegmento[] };
export const numeroCrm = (n: number) => Number(n || 0).toLocaleString("es-CO");
export const porcentajeSegmento = (n: number, total: number) => total > 0 ? `${(100 * n / total).toLocaleString("es-CO", { maximumFractionDigits: 1 })}%` : "0%";
export function fechaCrm(fecha: string | null | undefined, hora = false): string {
  if (!fecha) return "—";
  // Las fechas sin hora son fechas de calendario, no medianoches UTC.
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(fecha) ? `${fecha}T12:00:00-05:00` : fecha);
  if (!Number.isFinite(d.getTime())) return "—";
  return d.toLocaleString("es-CO", { timeZone: "America/Bogota", day: "numeric", month: "short", year: "numeric", ...(hora ? { hour: "2-digit", minute: "2-digit" } : {}) });
}
export function historialPorMes(historial: HistorialCrm[]) {
  const meses = new Map<string, Record<string, string | number>>();
  for (const h of historial) {
    const row = meses.get(h.mes) ?? { mes: h.mes };
    row[h.segmento] = Number(row[h.segmento] ?? 0) + Number(h.clientes ?? 0);
    meses.set(h.mes, row);
  }
  return [...meses.values()].sort((a, b) => String(a.mes).localeCompare(String(b.mes)));
}
export const parametrosClientesSegmento = (segmento: string | null, revisar: boolean, ciclo: string | null, buscar: string, pagina: number) => ({
  p_segmento: segmento || null, p_ciclo: ciclo || null, p_revisar: revisar ? true : null,
  p_buscar: buscar.trim() || null, p_limite: 100, p_offset: Math.max(0, pagina - 1) * 100,
});
export const filasExcelSegmentos = (clientes: ClienteSegmento[]) => clientes.map((c) => ({
  Nombre: c.nombre ?? "", Email: c.email ?? "", Celular: c.celular ?? "", Segmento: c.segmento,
  Canal: c.canal ?? "", Ciclo: etiquetaCiclo(c.ciclo), "Venta 12 m": Number(c.valor_12m ?? 0),
  "Valor total": Number(c.valor_total ?? 0), Compras: Number(c.compras_total ?? 0), "Primera compra": fechaCrm(c.primera_compra),
  "Última compra": fechaCrm(c.ultima_compra), "Días sin compra": c.dias_sin_compra ?? "", Suscrito: c.acepta_email ? "Sí" : "No",
  Revisar: c.revisar ? "Sí" : "No", "Segmento anterior": c.segmento_anterior !== c.segmento ? c.segmento_anterior ?? "" : "",
  "Cambio en": fechaCrm(c.cambio_en), "Cliente Shopify": c.shopify_customer_id == null ? "" : String(c.shopify_customer_id),
}));
