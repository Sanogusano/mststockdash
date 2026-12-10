import * as XLSX from "xlsx";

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

export function descargarTraslado(filas: Record<string, unknown>[], externalId: string) {
  const data = filasTraslado(filas);
  const ws = XLSX.utils.aoa_to_sheet([[...COLUMNAS_TRASLADO], ...data]);
  const col = COLUMNAS_TRASLADO.indexOf("Articulo");
  for (let r = 1; r <= data.length; r++) {
    const ref = XLSX.utils.encode_cell({ r, c: col });
    if (ws[ref]) { ws[ref].t = "s"; ws[ref].z = "@"; }
  }
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Traslado");
  XLSX.writeFile(wb, `Traslado_Guayabal_a_Showroom_${externalId}.xlsx`);
}
