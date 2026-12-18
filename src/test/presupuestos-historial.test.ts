import { describe, expect, it } from "vitest";
import {
  diferenciaPresupuesto,
  filtrarHistorialPresupuestos,
  formatoDiferenciaCOP,
  resumenHistorialPresupuestos,
  type PresupuestoHistorialRow,
} from "@/lib/presupuestos-historial";

const fila = (cambios: Partial<PresupuestoHistorialRow>): PresupuestoHistorialRow => ({
  id: 1,
  accion: "modificar",
  tipo: "tienda",
  nombre_identificador: "Tienda Centro",
  anio: 2026,
  mes: 12,
  monto_anterior: 100,
  monto_nuevo: 120,
  motivo: null,
  cambiado_por_email: null,
  cambiado_en: "2026-12-18T20:42:08Z",
  ...cambios,
});

describe("historial de presupuestos", () => {
  it("calcula altas, modificaciones, bajas y cambios sin variación", () => {
    expect(diferenciaPresupuesto(fila({ accion: "crear", monto_anterior: null, monto_nuevo: 100 }))).toBe(100);
    expect(diferenciaPresupuesto(fila({ monto_anterior: 120, monto_nuevo: 100 }))).toBe(-20);
    expect(diferenciaPresupuesto(fila({ accion: "eliminar", monto_anterior: 80, monto_nuevo: null }))).toBe(-80);
    expect(diferenciaPresupuesto(fila({ monto_anterior: 100, monto_nuevo: 100 }))).toBe(0);
  });

  it("filtra por año, mes y tipo sin alterar el orden recibido", () => {
    const filas = [
      fila({ id: 3, tipo: "canal" }),
      fila({ id: 2, tipo: "vendedor" }),
      fila({ id: 1, tipo: "tienda", mes: 11 }),
    ];
    expect(filtrarHistorialPresupuestos(filas, { anio: 2026, mes: 12, tipo: "todos" }).map((row) => row.id)).toEqual([3, 2]);
    expect(filtrarHistorialPresupuestos(filas, { anio: 2026, mes: 12, tipo: "vendedor" }).map((row) => row.id)).toEqual([2]);
    expect(filtrarHistorialPresupuestos(filas, { anio: 2025, mes: 12, tipo: "todos" })).toEqual([]);
  });

  it("resume el número de cambios y la suma neta del periodo filtrado", () => {
    const resumen = resumenHistorialPresupuestos([
      fila({ id: 1, monto_anterior: null, monto_nuevo: 100 }),
      fila({ id: 2, monto_anterior: 120, monto_nuevo: 100 }),
      fila({ id: 3, monto_anterior: 80, monto_nuevo: null }),
    ]);
    expect(resumen).toEqual({ cambios: 3, diferenciaNeta: 0 });
  });

  it("muestra la diferencia en pesos colombianos, sin decimales y con signo", () => {
    expect(formatoDiferenciaCOP(1234567.4)).toBe("+$ 1.234.567");
    expect(formatoDiferenciaCOP(-1234567.6)).toBe("-$ 1.234.568");
    expect(formatoDiferenciaCOP(0)).toBe("$ 0");
  });
});
