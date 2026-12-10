import * as XLSX from "xlsx";

export type EmpleadoShowroom = { id: number | string; nombre: string; departamento: string | null };
export const MODULO_RESERVA_SHOWROOM = "operaciones.reserva_showroom";

export function permisoReservaShowroom(isAdmin: boolean, permisos: { module_key: string; action_key: string; granted: boolean }[], accion: string) {
  return isAdmin || permisos.some((p) => p.module_key === MODULO_RESERVA_SHOWROOM && p.action_key === accion && p.granted === true);
}

export function cuerpoReservar(sku: string, cantidad: number, nota: string, empleadoId: EmpleadoShowroom["id"] | null) {
  if (empleadoId == null || empleadoId === "") throw new Error("Selecciona un empleado");
  return { accion: "reservar", sku, cantidad, nota: nota.trim() || null, empleado_id: empleadoId };
}

export const COLUMNAS_TRASLADO = [
  "ID Externo", "Subsidiaria", "Fecha", "Ubicacion Origen", "Ubicacion Destino",
  "Articulo", "ID Interno Articulo", "Empleado", "Cantidad",
] as const;

export const ESTADO_LOTE: Record<string, string> = {
  generado: "Pendiente de importar en NetSuite",
  en_netsuite: "En NetSuite, sin despachar completo",
  despachado: "Despachado",
};

/** Keeps only the NetSuite import columns, in order; Articulo forced to text. */
export function filasTraslado(filas: Record<string, unknown>[]): (string | number)[][] {
  return filas.map((f) =>
    COLUMNAS_TRASLADO.map((c) => {
      const v = f[c];
      if (c === "Articulo") return v == null ? "" : String(v);
      return (v as string | number) ?? "";
    }),
  );
}

export function libroTraslado(filas: Record<string, unknown>[], entregas: Record<string, unknown>[]) {
  const adicionales = [...new Set(filas.flatMap((f) => Object.keys(f)))].filter((c) => !c.startsWith("_") && !COLUMNAS_TRASLADO.some((columna) => columna === c));
  const columnas = [...COLUMNAS_TRASLADO, ...adicionales];
  const data = filasTraslado(filas).map((f, i) => [...f, ...adicionales.map((c) => filas[i][c] ?? "")]);
  const ws = XLSX.utils.aoa_to_sheet([columnas, ...data]);
  const col = COLUMNAS_TRASLADO.indexOf("Articulo");
  for (let r = 1; r <= data.length; r++) {
    const ref = XLSX.utils.encode_cell({ r, c: col });
    if (ws[ref]) { ws[ref].t = "s"; ws[ref].z = "@"; }
  }
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "NetSuite");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(entregas), "Entregas");
  return wb;
}

export function descargarTraslado(filas: Record<string, unknown>[], externalId: string, entregas: Record<string, unknown>[] = []) {
  const wb = libroTraslado(filas, entregas);
  XLSX.writeFile(wb, `Traslado_Guayabal_a_Showroom_${externalId}.xlsx`);
}
