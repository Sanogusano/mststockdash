// Reglas puras del panel "Despachados sin ejecución de orden en NetSuite"
// (vista v_despachado_sin_factura_ns). Se mantienen fuera del componente para
// que el etiquetado de estados y el formato de "Copiar lista" sean probables.

export interface DespachadoFila {
  pedido: string | null;
  creado?: string | null;
  so: string | null;
  estado_ns?: string | null;
  factura?: string | null;
  dias?: number | null;
  unidades?: number | null;
  skus?: string | null;
}

// La vista llega con el estado "Pendiente despacho"; en la app se llama "Falta ejecución".
export const ESTADO_NS_A_ETIQUETA: Record<string, string> = {
  "Pendiente despacho": "Falta ejecución",
};

export function etiquetaEstadoNs(estado: string | null | undefined): string {
  const limpio = String(estado ?? "").trim();
  if (!limpio) return "—";
  return ESTADO_NS_A_ETIQUETA[limpio] ?? limpio;
}

// "Sin factura" en rojo cuando la vista no trae número de factura.
export function estaSinFactura(factura: string | null | undefined): boolean {
  return !String(factura ?? "").trim();
}

// Pedido, SO y factura separados por tabulación, listos para pegar en NetSuite o Excel.
export function textoListaDespachados(
  filas: readonly DespachadoFila[],
): string {
  const celda = (v: string | null | undefined) =>
    String(v ?? "").trim().replace(/[\t\n\r]+/g, " ");
  return filas
    .map((f) => [celda(f.pedido), celda(f.so), celda(f.factura)].join("\t"))
    .join("\n");
}
