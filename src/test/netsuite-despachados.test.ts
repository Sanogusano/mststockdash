import { describe, expect, it } from "vitest";
import {
  estaSinFactura,
  etiquetaEstadoNs,
  textoListaDespachados,
} from "@/lib/netsuite-despachados";

describe("panel despachados sin ejecución de orden", () => {
  it("muestra 'Falta ejecución' en lugar de 'Pendiente despacho'", () => {
    expect(etiquetaEstadoNs("Pendiente despacho")).toBe("Falta ejecución");
    expect(etiquetaEstadoNs("  Pendiente despacho  ")).toBe("Falta ejecución");
    expect(etiquetaEstadoNs("Sin SO en NetSuite")).toBe("Sin SO en NetSuite");
    expect(etiquetaEstadoNs(null)).toBe("—");
  });

  it("detecta facturas vacías", () => {
    expect(estaSinFactura(null)).toBe(true);
    expect(estaSinFactura("")).toBe(true);
    expect(estaSinFactura("   ")).toBe(true);
    expect(estaSinFactura("FV0000123")).toBe(false);
  });

  it("copiar lista: pedido, SO y factura separados por tabulación", () => {
    const texto = textoListaDespachados([
      {
        pedido: "#1042",
        so: "SO-889",
        factura: "FV0000123",
        estado_ns: "Pendiente despacho",
      },
      { pedido: "#1043", so: null, factura: "  ", estado_ns: null },
    ]);
    expect(texto).toBe("#1042\tSO-889\tFV0000123\n#1043\t\t");
    expect(texto.split("\n")[0].split("\t")).toEqual([
      "#1042",
      "SO-889",
      "FV0000123",
    ]);
  });

  it("la lista no rompe las columnas con saltos o tabs internos", () => {
    const texto = textoListaDespachados([
      { pedido: "#1\n042", so: "SO\t889", factura: "FV1" },
    ]);
    expect(texto.split("\n")).toHaveLength(1);
    expect(texto.split("\t")).toEqual(["#1 042", "SO 889", "FV1"]);
  });
});
