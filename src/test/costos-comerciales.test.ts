import { describe, expect, it } from "vitest";
import { margenComercial, sumarCostos, fmtMillonesCosto, fmtMargenComercial, nivelMargenComercial } from "@/lib/costos-comerciales";

describe("Costos comerciales", () => {
  it("calcula el margen únicamente con la venta que tiene costo", () => {
    expect(margenComercial(100, 40)).toBe(0.6);
    expect(margenComercial(100, 120)).toBe(-0.2);
  });
  it("no divide con venta cero o nula", () => {
    for (const venta of [0, null, undefined]) expect(margenComercial(venta, 40)).toBeNull();
    expect(fmtMargenComercial(null)).toBe("–");
  });
  it("suma importes antes de calcular el margen total, no promedia porcentajes", () => {
    expect(sumarCostos([
      { venta_neta_con_costo: 100, costo_venta: 40, costo_inventario: 30 },
      { venta_neta_con_costo: 300, costo_venta: 240, costo_inventario: 60 },
      { venta_neta_con_costo: null, costo_venta: null, costo_inventario: null },
    ])).toEqual({ venta_neta_con_costo: 400, costo_venta: 280, costo_inventario: 90, margen: 0.3 });
  });
  it("respeta los umbrales de 60% y 45% sin redondear para elegir color", () => {
    expect(nivelMargenComercial(0.6)).toBe("verde");
    expect(nivelMargenComercial(0.5999)).toBe("naranja");
    expect(nivelMargenComercial(0.45)).toBe("naranja");
    expect(nivelMargenComercial(0.4499)).toBe("rojo");
    expect(nivelMargenComercial(null)).toBe("sin-dato");
  });
  it("formatea millones con una decimal incluso bajo un millón", () => {
    expect(fmtMillonesCosto(351400000)).toBe("$351,4M");
    expect(fmtMillonesCosto(850000)).toBe("$0,9M");
    expect(fmtMillonesCosto(null)).toBe("–");
    expect(fmtMargenComercial(0.6)).toBe("60,0%");
  });
});
