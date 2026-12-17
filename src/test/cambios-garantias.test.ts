import { describe, expect, it } from "vitest";
import {
  atajoActivo, detalleDeProducto, detallePorMotivo, filasExcelDetalle, nivelPct, ordenPorDefecto,
  rangoAtajo, referenciasVisibles, siguienteOrden, type DetalleCambio, type ReferenciaCambio,
} from "@/lib/cambios-garantias";

const ref = (p: Partial<ReferenciaCambio>): ReferenciaCambio => ({
  product_id: 1, referencia: "A", categoria: "X", solicitudes: 0, talla: 0, garantia: 0,
  no_gusto: 0, pedido_equivocado: 0, uds_online: 0, pct: 0, valor: 0, ...p,
});
const refs = [
  ref({ product_id: 1, referencia: "Camisa Negra", solicitudes: 10, talla: 2, garantia: 0 }),
  ref({ product_id: 2, referencia: "Sandalia", solicitudes: 5, talla: 5, garantia: 1 }),
  ref({ product_id: 3, referencia: "Camisa Blanca", solicitudes: 7, talla: 1, garantia: 4 }),
];
const ids = (r: ReferenciaCambio[]) => r.map((x) => x.product_id);

describe("rangos de fecha", () => {
  it("por defecto son los últimos 90 días", () => {
    expect(rangoAtajo("90d", "2026-12-17")).toEqual({ desde: "2026-09-18", hasta: "2026-12-17" });
  });
  it("atajos de 30 días, desde junio 2026 y año", () => {
    expect(rangoAtajo("30d", "2026-12-17")).toEqual({ desde: "2026-11-17", hasta: "2026-12-17" });
    expect(rangoAtajo("junio2026", "2026-12-17")).toEqual({ desde: "2026-06-01", hasta: "2026-12-17" });
    expect(rangoAtajo("anio", "2026-12-17")).toEqual({ desde: "2026-01-01", hasta: "2026-12-17" });
  });
  it("reconoce el atajo activo y un rango manual", () => {
    expect(atajoActivo("2026-06-01", "2026-12-17", "2026-12-17")).toBe("junio2026");
    expect(atajoActivo("2026-06-02", "2026-12-17", "2026-12-17")).toBeNull();
  });
});

describe("% sobre vendido", () => {
  it("rojo desde 15, ámbar entre 8 y 15, sin color por debajo", () => {
    expect(nivelPct(15)).toBe("rojo");
    expect(nivelPct(38.6)).toBe("rojo");
    expect(nivelPct(14.9)).toBe("ambar");
    expect(nivelPct(8)).toBe("ambar");
    expect(nivelPct(7.9)).toBeNull();
    expect(nivelPct(null)).toBeNull();
  });
});

describe("tabla de referencias", () => {
  it("Todas ordena por solicitudes de mayor a menor", () => {
    expect(ids(referenciasVisibles(refs, "todas", "", ordenPorDefecto("todas")))).toEqual([1, 3, 2]);
  });
  it("Más cambios de talla ordena por talla", () => {
    expect(ids(referenciasVisibles(refs, "talla", "", ordenPorDefecto("talla")))).toEqual([2, 1, 3]);
  });
  it("Más garantías deja solo las que tienen garantías y ordena por garantía", () => {
    expect(ids(referenciasVisibles(refs, "garantia", "", ordenPorDefecto("garantia")))).toEqual([3, 2]);
  });
  it("busca por nombre de referencia", () => {
    expect(ids(referenciasVisibles(refs, "todas", "camisa", ordenPorDefecto("todas")))).toEqual([1, 3]);
  });
  it("ordena por cualquier columna y alterna la dirección", () => {
    const o1 = siguienteOrden(ordenPorDefecto("todas"), "referencia");
    expect(o1).toEqual({ columna: "referencia", dir: "asc" });
    expect(ids(referenciasVisibles(refs, "todas", "", o1))).toEqual([3, 1, 2]);
    expect(siguienteOrden(o1, "referencia").dir).toBe("desc");
    expect(siguienteOrden(o1, "valor")).toEqual({ columna: "valor", dir: "desc" });
  });
});

describe("detalle", () => {
  const det = [
    { product_id: 9128517501143, grupo: "Talla", ticket: "#R1", precio_pagado: 255000, nombre_nuevo: null },
    { product_id: "9128517501143", grupo: "Garantía (defecto)", ticket: "#R2" },
    { product_id: 5, grupo: "Talla", ticket: "#R3" },
  ] as DetalleCambio[];
  it("filtra las filas de un producto", () => {
    expect(detalleDeProducto(det, "9128517501143").map((d) => d.ticket)).toEqual(["#R1", "#R2"]);
    expect(detalleDeProducto(det, null)).toEqual([]);
  });
  it("filtra por motivo", () => {
    expect(detallePorMotivo(det, "Talla").map((d) => d.ticket)).toEqual(["#R1", "#R3"]);
    expect(detallePorMotivo(det, null)).toHaveLength(3);
  });
  it("arma las filas del Excel", () => {
    const [fila] = filasExcelDetalle(det);
    expect(fila).toMatchObject({ Ticket: "#R1", "Grupo de motivo": "Talla", "Precio pagado": 255000, "Prenda pedida a cambio": "" });
  });
});
