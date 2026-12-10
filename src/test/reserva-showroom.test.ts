import { describe, it, expect } from "vitest";
import { cuerpoReservar, celdaEmpleado, filasTraslado, libroTraslado, puedeReservar, permisoReservaShowroom } from "@/lib/reserva-showroom";
import * as XLSX from "xlsx";

describe("filasTraslado", () => {
  it("keeps only the import columns in order, drops _ keys and makes Articulo text", () => {
    const out = filasTraslado([{ _x: 1, Cantidad: 2, Articulo: 12345, "ID Externo": "E1", Empleado: "Ana" }]);
    expect(out[0]).toEqual(["E1", "", "", "", "", "12345", "", "Ana", 2]);
  });
});

describe("permisos Reserva Showroom", () => {
  for (const accion of ["view", "create", "delete", "approve"]) {
    it(`exige operaciones.reserva_showroom/${accion} y permite siempre admin`, () => {
      expect(permisoReservaShowroom(false, [], accion)).toBe(false);
      expect(permisoReservaShowroom(true, [], accion)).toBe(true);
      expect(permisoReservaShowroom(false, [{ module_key: "operaciones.reserva_showroom", action_key: accion, granted: true }], accion)).toBe(true);
      expect(permisoReservaShowroom(false, [{ module_key: "ecommerce.precios", action_key: accion, granted: true }], accion)).toBe(false);
      expect(permisoReservaShowroom(false, [{ module_key: "operaciones.reserva_showroom", action_key: accion, granted: false }], accion)).toBe(false);
      expect(permisoReservaShowroom(false, [{ module_key: "operaciones.reserva_showroom", action_key: "otro", granted: true }], accion)).toBe(false);
    });
  }
});

it("exige nota cuando no se escoge empleado", () => {
  expect(() => cuerpoReservar("001", 2, "", null)).toThrow("Si no hay empleado, escribe para quién es");
  expect(() => cuerpoReservar("001", 2, "   ", "")).toThrow("Si no hay empleado, escribe para quién es");
});

it("reserva sin empleado con la nota y empleado_id nulo", () => {
  expect(cuerpoReservar("001", 2, " Para Ana ", null)).toEqual({ accion: "reservar", sku: "001", cantidad: 2, nota: "Para Ana", empleado_id: null });
});

it("envía empleado_id junto a la reserva", () => {
  expect(cuerpoReservar("001", 2, " Ana ", 12)).toEqual({ accion: "reservar", sku: "001", cantidad: 2, nota: "Ana", empleado_id: 12 });
  expect(cuerpoReservar("001", 2, "", 12)).toEqual({ accion: "reservar", sku: "001", cantidad: 2, nota: null, empleado_id: 12 });
});

it("permite reservar con empleado o, sin él, con nota", () => {
  expect(puedeReservar(null, "")).toBe(false);
  expect(puedeReservar("", "  ")).toBe(false);
  expect(puedeReservar(null, " Para Ana ")).toBe(true);
  expect(puedeReservar(12, "")).toBe(true);
});

it("pone la nota en la celda Empleado cuando no hay empleado", () => {
  expect(celdaEmpleado({ empleado_nombre: "Ana Pérez", nota: "Para Ana" })).toEqual({ texto: "Ana Pérez", esNota: false });
  expect(celdaEmpleado({ empleado_nombre: null, nota: " Para Ana " })).toEqual({ texto: "Para Ana", esNota: true });
  expect(celdaEmpleado({ empleado_nombre: "  ", nota: "" })).toEqual({ texto: "Sin empleado", esNota: false });
});

it("exporta NetSuite sin campos privados y Entregas con el arreglo recibido", () => {
  const entregas = [{ empleado_nombre: "Ana", empleado_departamento: "Ventas", sku: "001", cantidad: 2 }];
  const wb = libroTraslado([{ "ID Externo": "E1", Articulo: "001", Cantidad: 2, _empleado_id: 12 }], entregas);
  expect(wb.SheetNames).toEqual(["NetSuite", "Entregas"]);
  expect(XLSX.utils.sheet_to_json(wb.Sheets.NetSuite)).toEqual([{ "ID Externo": "E1", Subsidiaria: "", Fecha: "", "Ubicacion Origen": "", "Ubicacion Destino": "", Articulo: "001", "ID Interno Articulo": "", Empleado: "", Cantidad: 2 }]);
  expect(wb.Sheets.NetSuite.F2.t).toBe("s");
  expect(XLSX.utils.sheet_to_json(wb.Sheets.Entregas)).toEqual(entregas);
});

it("conserva todas las columnas públicas recibidas en filas y excluye las que empiezan con _", () => {
  const wb = libroTraslado([{ Articulo: "001", Referencia: "Camisa", _empleado_id: 12, _nota: "interno" }], []);
  const filas = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets.NetSuite);
  expect(filas[0].Referencia).toBe("Camisa");
  expect(filas[0]).not.toHaveProperty("_empleado_id");
  expect(filas[0]).not.toHaveProperty("_nota");
  expect(wb.SheetNames).toEqual(["NetSuite", "Entregas"]);
});
