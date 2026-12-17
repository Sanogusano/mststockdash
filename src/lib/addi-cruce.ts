/** Reglas puras del cruce Addi ↔ pedidos (resumen de carga, revisión manual y filtros). */

export type CruceResumen = {
  ecommerce?: number | null;
  paylink_auto?: number | null;
  paylink_revisar?: number | null;
  marketplace?: number | null;
};

export type AddiTransaccion = {
  id: string;
  id_transaccion: string | null;
  fecha_creacion: string | null;
  nombre_tienda: string | null;
  nombre_cliente: string | null;
  cc: string | null;
  monto: number | string | null;
  canal: string | null;
  cruce_estado: string | null;
  cruce_candidato_order_id: string | null;
};

export type PedidoSugerido = {
  shopify_order_id: string;
  order_number: string | null;
  total_price: number | string | null;
};

export const ESTADOS_SIN_PEDIDO = ["sin_candidato", "tienda_sin_mapear"] as const;

const n = (v: unknown) => Number(v ?? 0).toLocaleString("es-CO");

/** "Ecommerce: X · Pay Link automático: X · Pay Link por revisar: X · Marketplace: X" o null si no hay cruce. */
export function resumenCruce(cruce: CruceResumen | null | undefined): string | null {
  if (!cruce || typeof cruce !== "object") return null;
  return [
    `Ecommerce: ${n(cruce.ecommerce)}`,
    `Pay Link automático: ${n(cruce.paylink_auto)}`,
    `Pay Link por revisar: ${n(cruce.paylink_revisar)}`,
    `Marketplace: ${n(cruce.marketplace)}`,
  ].join(" · ");
}

/** Texto del aviso de error de cruce (acepta texto u objeto). */
export function textoCruceError(err: unknown): string | null {
  if (err == null || err === "") return null;
  return typeof err === "string" ? err : JSON.stringify(err);
}

export function cambiosConfirmar(row: Pick<AddiTransaccion, "cruce_candidato_order_id">) {
  if (!row.cruce_candidato_order_id) throw new Error("La transacción no tiene pedido sugerido.");
  return { shopify_order_id: row.cruce_candidato_order_id, cruce_estado: "manual_confirmado" };
}

export function cambiosDescartar() {
  return { cruce_estado: "descartado", cruce_candidato_order_id: null };
}

export function opcionesUnicas(rows: AddiTransaccion[], campo: "nombre_tienda" | "canal"): string[] {
  return Array.from(new Set(rows.map((r) => (r[campo] ?? "").trim()).filter(Boolean)))
    .sort((a, b) => a.localeCompare(b, "es"));
}

export function filtrarSinPedido(rows: AddiTransaccion[], tienda: string, canal: string): AddiTransaccion[] {
  return rows.filter((r) =>
    (tienda === "all" || (r.nombre_tienda ?? "").trim() === tienda) &&
    (canal === "all" || (r.canal ?? "").trim() === canal));
}

export function filasExcelSinPedido(rows: AddiTransaccion[]) {
  return rows.map((r) => ({
    fecha_creacion: r.fecha_creacion ? new Date(r.fecha_creacion).toISOString().slice(0, 10) : "",
    nombre_tienda: r.nombre_tienda ?? "",
    nombre_cliente: r.nombre_cliente ?? "",
    cc: r.cc ?? "",
    monto: Number(r.monto ?? 0),
    id_transaccion: r.id_transaccion ?? "",
    canal: r.canal ?? "",
    cruce_estado: r.cruce_estado ?? "",
  }));
}
