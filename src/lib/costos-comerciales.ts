export interface CostosComerciales {
  costo_venta?: number | null;
  venta_neta_con_costo?: number | null;
  costo_inventario?: number | null;
}

export const TOOLTIP_COSTO = "Costo promedio de NetSuite, sin IVA. Si un SKU no lo tiene, se usa el costo estándar y, si tampoco, el último precio de compra. Es el costo de hoy, no el de la fecha de cada venta: en periodos largos el margen puede variar un poco. Margen = (venta neta − costo de lo vendido) ÷ venta neta; solo cuenta las ventas que tienen costo (≈98%). Inventario al costo = unidades en inventario × costo unitario del producto (promedio de sus tallas).";

export function margenComercial(venta: number | null | undefined, costo: number | null | undefined): number | null {
  if (venta == null || !Number.isFinite(Number(venta)) || Number(venta) === 0) return null;
  return (Number(venta) - Number(costo ?? 0)) / Number(venta);
}

export function sumarCostos(filas: CostosComerciales[]) {
  const totales = filas.reduce((s, r) => ({
    costo_venta: s.costo_venta + (Number(r.costo_venta) || 0),
    venta_neta_con_costo: s.venta_neta_con_costo + (Number(r.venta_neta_con_costo) || 0),
    costo_inventario: s.costo_inventario + (Number(r.costo_inventario) || 0),
  }), { costo_venta: 0, venta_neta_con_costo: 0, costo_inventario: 0 });
  return { ...totales, margen: margenComercial(totales.venta_neta_con_costo, totales.costo_venta) };
}

export function fmtMillonesCosto(valor: number | null | undefined): string {
  if (valor == null || !Number.isFinite(Number(valor))) return "–";
  return `$${(Number(valor) / 1e6).toLocaleString("es-CO", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}M`;
}

export function fmtMargenComercial(margen: number | null): string {
  return margen == null ? "–" : `${(margen * 100).toLocaleString("es-CO", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
}

export function nivelMargenComercial(margen: number | null): "sin-dato" | "verde" | "naranja" | "rojo" {
  return margen == null ? "sin-dato" : margen >= 0.6 ? "verde" : margen >= 0.45 ? "naranja" : "rojo";
}

export function colorMargenComercial(margen: number | null): string {
  return { "sin-dato": "text-muted-foreground", verde: "text-success", naranja: "text-orange-600", rojo: "text-danger" }[nivelMargenComercial(margen)];
}