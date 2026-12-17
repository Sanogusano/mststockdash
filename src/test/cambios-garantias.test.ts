import { describe, expect, it } from "vitest";
import {
  atajoActivo, detalleDeProducto, filasExcelDetalle, nivelPct, rangoAtajo, referenciasVisibles,
  type DetalleCambio, type ReferenciaCambio,
} from "@/lib/cambios-garantias";
import {
  buscarCasos, casosDeBandeja, contarBandejas, datoPaso, indicePasoActual, nivelDias, urlPedidoShopify, type Caso,
} from "@/lib/casos-cambios";

const ref = (p: Partial<ReferenciaCambio>): ReferenciaCambio => ({
  product_id: 1, referencia: "A", categoria: "X", solicitudes: 0, talla: 0, garantia: 0, uds_online: 0, pct: 0, ...p,
});
const refs = [
  ref({ product_id: 1, referencia: "Camisa Negra", solicitudes: 10, talla: 2, garantia: 0 }),
  ref({ product_id: 2, referencia: "Sandalia", solicitudes: 5, talla: 5, garantia: 1 }),
  ref({ product_id: 3, referencia: "Camisa Blanca", solicitudes: 7, talla: 1, garantia: 4 }),
];
const ids = (r: ReferenciaCambio[]) => r.map((x) => x.product_id);

describe("rangos de fecha del análisis", () => {
  it("atajos de 30 días, 90 días, desde junio 2026 y año", () => {
    expect(rangoAtajo("90d", "2026-12-17")).toEqual({ desde: "2026-09-18", hasta: "2026-12-17" });
    expect(rangoAtajo("30d", "2026-12-17")).toEqual({ desde: "2026-11-17", hasta: "2026-12-17" });
    expect(rangoAtajo("junio2026", "2026-12-17")).toEqual({ desde: "2026-06-01", hasta: "2026-12-17" });
    expect(rangoAtajo("anio", "2026-12-17")).toEqual({ desde: "2026-01-01", hasta: "2026-12-17" });
  });
  it("reconoce el atajo activo y un rango manual", () => {
    expect(atajoActivo("2026-06-01", "2026-12-17", "2026-12-17")).toBe("junio2026");
    expect(atajoActivo("2026-06-02", "2026-12-17", "2026-12-17")).toBeNull();
  });
});

describe("% solicitudes", () => {
  it("rojo desde 15, ámbar entre 8 y 15, sin color por debajo", () => {
    expect(nivelPct(15)).toBe("rojo");
    expect(nivelPct(14.9)).toBe("ambar");
    expect(nivelPct(8)).toBe("ambar");
    expect(nivelPct(7.9)).toBeNull();
    expect(nivelPct(null)).toBeNull();
  });
});

describe("tabla de referencias", () => {
  it("Más cambios de talla ordena por talla de mayor a menor", () => {
    expect(ids(referenciasVisibles(refs, "talla", ""))).toEqual([2, 1, 3]);
  });
  it("Más garantías deja solo las que tienen garantías y ordena por garantía", () => {
    expect(ids(referenciasVisibles(refs, "garantia", ""))).toEqual([3, 2]);
  });
  it("busca por nombre de referencia", () => {
    expect(ids(referenciasVisibles(refs, "talla", "camisa"))).toEqual([1, 3]);
  });
});

describe("detalle", () => {
  const det = [
    { product_id: 9128517501143, grupo: "Talla", ticket: "#R1", precio_pagado: 255000, nombre_nuevo: null },
    { product_id: "9128517501143", grupo: "Garantía (defecto)", ticket: "#R2" },
    { product_id: 5, grupo: "Talla", ticket: "#R3" },
  ] as DetalleCambio[];
  it("filtra los comentarios de un producto", () => {
    expect(detalleDeProducto(det, "9128517501143").map((d) => d.ticket)).toEqual(["#R1", "#R2"]);
    expect(detalleDeProducto(det, null)).toEqual([]);
  });
  it("arma las filas del Excel", () => {
    expect(filasExcelDetalle(det)).toHaveLength(3);
    expect(filasExcelDetalle(det)[0]).toMatchObject({ Ticket: "#R1", "Grupo de motivo": "Talla", "Precio pagado": 255000, "Prenda pedida a cambio": "" });
  });
});

describe("casos", () => {
  const casos = [
    { ticket_id: "a", ticket: "#R1350", bandeja: "por_atender", cliente_nombre: "Yenis Padilla", cliente_email: "yeni@correo.com", cliente_documento: "1045490308", pedido_original: "1269741" },
    { ticket_id: "b", ticket: "#R1250", bandeja: "cerrado", cliente_nombre: "José Núñez", cliente_email: "jose@correo.com", cliente_documento: "8431497", pedido_original: "1259237", pedido_nuevo: "1287992" },
    { ticket_id: "c", ticket: "#R1400", bandeja: "esperando", cliente_nombre: "Ana", pedido_original: "1270000" },
    { ticket_id: "d", ticket: "#R1401", bandeja: "por_atender", cliente_nombre: "Luis", pedido_original: "1270001" },
  ] as Caso[];
  const tid = (l: Caso[]) => l.map((c) => c.ticket_id);

  it("cuenta los casos de cada bandeja y conserva el orden recibido", () => {
    expect(contarBandejas(casos)).toEqual({ por_atender: 2, esperando: 1, cerrado: 1 });
    expect(tid(casosDeBandeja(casos, "por_atender"))).toEqual(["a", "d"]);
  });
  it("busca por cliente, correo, documento, pedido o ticket", () => {
    expect(tid(buscarCasos(casos, "jose nunez"))).toEqual(["b"]);
    expect(tid(buscarCasos(casos, "YENI@correo"))).toEqual(["a"]);
    expect(tid(buscarCasos(casos, "8431497"))).toEqual(["b"]);
    expect(tid(buscarCasos(casos, "#1269741"))).toEqual(["a"]);
    expect(tid(buscarCasos(casos, "1287992"))).toEqual(["b"]);
    expect(tid(buscarCasos(casos, "r1400"))).toEqual(["c"]);
    expect(buscarCasos(casos, "  ")).toHaveLength(4);
  });
  it("días abierto: ámbar si pasa de 7 y rojo si pasa de 15, solo en Por atender", () => {
    expect(nivelDias(7, "por_atender")).toBeNull();
    expect(nivelDias(8, "por_atender")).toBe("ambar");
    expect(nivelDias(15, "por_atender")).toBe("ambar");
    expect(nivelDias(16, "por_atender")).toBe("rojo");
    expect(nivelDias(80, "esperando")).toBeNull();
    expect(nivelDias(80, "cerrado")).toBeNull();
  });
  it("el paso actual es el primero sin hacer", () => {
    expect(indicePasoActual([{ paso: "Pedido", hecho: true }, { paso: "Factura", hecho: false }, { paso: "Solicitud", hecho: true }])).toBe(1);
    expect(indicePasoActual([{ paso: "Pedido", hecho: true }, { paso: "Resolución", hecho: null }])).toBe(1);
    expect(indicePasoActual([{ paso: "Pedido", hecho: true }])).toBe(-1);
  });
  it("no muestra códigos técnicos en la línea de tiempo", () => {
    expect(datoPaso({ paso: "Paquete recibido", hecho: true, dato: "DELIVERED" })).toBe("Recibido");
    expect(datoPaso({ paso: "Paquete recibido", hecho: false, dato: "ON_WAY" })).toBe("Pendiente");
    expect(datoPaso({ paso: "Factura", hecho: true, dato: "INV248691" })).toBe("INV248691");
    expect(datoPaso({ paso: "Resolución", hecho: true, dato: "Pedido #1287992" })).toBe("Pedido #1287992");
    expect(datoPaso({ paso: "Resolución", hecho: false, dato: "PENDING" })).toBeNull();
    expect(datoPaso({ paso: "Nota crédito", hecho: false, dato: null })).toBeNull();
  });
  it("arma el enlace del pedido en Shopify", () => {
    expect(urlPedidoShopify(18830382301399)).toBe("https://admin.shopify.com/store/monasterycouture/orders/18830382301399");
    expect(urlPedidoShopify(null)).toBeNull();
  });
});
