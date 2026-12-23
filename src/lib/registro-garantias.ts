/** Registro de garantías (reemplaza la hoja de Drive): columnas, búsqueda y filas del Excel. */
export type FilaGarantia = {
  codigo?: string | null; sku?: string | null; cantidad?: number | null; causa?: string | null; fecha_recepcion?: string | null; pedido?: string | null;
  fecha_aprobacion?: string | null; estado_garantia?: string | null; cliente?: string | null; pedido_final?: string | null; fecha_solucion?: string | null;
  responsable_ps?: string | null; nota_credito?: string | null; observaciones?: string | null; estado_calidad?: string | null; responsable_calidad?: string | null;
};
type Columna = { key: keyof FilaGarantia; encabezado: string; titulo: string; fecha?: boolean };

/** Orden y encabezados exactos del Excel; "titulo" es la versión corta para la tabla en pantalla. */
export const COLUMNAS_REGISTRO: Columna[] = [
  { key: "codigo", encabezado: "CODIGO", titulo: "Código" },
  { key: "sku", encabezado: "SKU (CALIDAD)", titulo: "SKU" },
  { key: "cantidad", encabezado: "CANTIDAD (CALIDAD)", titulo: "Cant." },
  { key: "causa", encabezado: "CAUSA DE GARANTIA (CALIDAD)", titulo: "Causa de garantía" },
  { key: "fecha_recepcion", encabezado: "FECHA (Recepción del pedido)(CALIDAD)", titulo: "Recepción", fecha: true },
  { key: "pedido", encabezado: "# PEDIDO", titulo: "# Pedido" },
  { key: "fecha_aprobacion", encabezado: "FECHA Aprobación (CALIDAD)", titulo: "Aprobación", fecha: true },
  { key: "estado_garantia", encabezado: "ESTADO DE GARANTIA(CALIDAD)", titulo: "Estado de garantía" },
  { key: "cliente", encabezado: "CLIENTE (CALIDAD)", titulo: "Cliente" },
  { key: "pedido_final", encabezado: "# PEDIDO FINAL (Personal Shopper)", titulo: "# Pedido final" },
  { key: "fecha_solucion", encabezado: "FECHA Solución (Personal Shopper)", titulo: "Solución", fecha: true },
  { key: "responsable_ps", encabezado: "RESPONSABLE (Personal Shopper)", titulo: "Responsable PS" },
  { key: "nota_credito", encabezado: "NOTA CRÉDITO (Personal Shopper)", titulo: "Nota crédito" },
  { key: "observaciones", encabezado: "OBSERVACIONES Y SEGUIMIENTO (CALIDAD)", titulo: "Observaciones" },
  { key: "estado_calidad", encabezado: "ESTADO (CALIDAD)", titulo: "Estado calidad" },
  { key: "responsable_calidad", encabezado: "RESPONSABLE (CALIDAD)", titulo: "Responsable calidad" },
];

/** Fechas ISO (aaaa-mm-dd) como dd/mm/aaaa; el resto, tal cual. */
export function valorCelda(fila: FilaGarantia, col: Columna): string | number {
  const v = fila[col.key];
  if (v == null || v === "") return "";
  if (col.fecha) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v));
    return m ? `${m[3]}/${m[2]}/${m[1]}` : String(v);
  }
  return typeof v === "number" ? v : String(v);
}

const plano = (v: unknown) => String(v ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
export function filtrarRegistro(filas: FilaGarantia[], texto: string): FilaGarantia[] {
  const t = plano(texto).trim();
  if (!t) return filas;
  return filas.filter((f) => COLUMNAS_REGISTRO.some((c) => plano(valorCelda(f, c)).includes(t)));
}

export function filasExcelRegistro(filas: FilaGarantia[]): Record<string, unknown>[] {
  return filas.map((f) => Object.fromEntries(COLUMNAS_REGISTRO.map((c) => [c.encabezado, valorCelda(f, c)])));
}
