import React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ExcelJS from "exceljs";
import { toast } from "sonner";
import { crearExcelCumplimientoDiario, cumplimientoDiario, exportCumplimientoDiarioXLS, fechaDefaultExcel, filasExcelDiario, nombreExcelDiario, type FilaCumplimientoDiario } from "@/lib/cumplimiento-xls-export";
import { ExportarCumplimientoDiario } from "@/components/dashboard/ExportarCumplimientoDiario";
const mocks = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: mocks.rpc } }));
vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));
const fila = (nombre: string, grupo: string, venta: number, presupuesto = 100): FilaCumplimientoDiario => ({ nombre, grupo, orden_grupo: 1, clave: nombre, presupuesto_mes: presupuesto * 30, venta_bruta_dia: venta + 25, nc_dia: 25, venta_dia: venta, unidades_dia: 3, presupuesto_dia_dist: presupuesto * 2, presupuesto_dia_lineal: presupuesto, venta_bruta_acum: venta * 10 + 20, nc_acum: 20, venta_acum: venta * 10, unidades_acum: 30, presupuesto_fecha_dist: presupuesto * 20, presupuesto_fecha_lineal: presupuesto * 10 });
const filas = [fila("B", "Zona 1", 90, 50), fila("A", "Zona 1", 100, 100), fila("C", "Zona 2", 40, 0), ...["Web Silidubai", "Falabella", "Addi Marketplace", "Personal Shopper", "Tienda Online"].map(n => fila(n, "Digital", 10)), fila("Mayoristas Colombia", "Mayoristas", 20)];
const reporte = { fecha: "2026-12-21", dias_mes: 31, dias_transcurridos: 21, filas };
beforeEach(() => { vi.clearAllMocks(); mocks.rpc.mockResolvedValue({ data: reporte, error: null }); });
afterEach(cleanup);
describe("Excel diario de cumplimiento", () => {
  it("usa hoy de Colombia y el último día de otros meses, incluido febrero bisiesto", () => {
    const ahora = new Date("2026-12-01T02:00:00Z");
    expect(fechaDefaultExcel(2026, 11, ahora)).toBe("2026-11-30");
    expect(fechaDefaultExcel(2026, 12, ahora)).toBe("2026-12-31");
    expect(fechaDefaultExcel(2024, 2, ahora)).toBe("2024-02-29");
    expect(nombreExcelDiario(reporte.fecha)).toBe("Dato_de_venta_diario_21-diciembre-2026.xlsx");
  });
  it("ordena zonas por venta neta, continúa numeración y respeta canales y subtotales", () => {
    const lineas = filasExcelDiario(filas);
    expect(lineas.map(l => l.fila.nombre)).toEqual(["A", "B", "TOTAL ZONA 1", "C", "TOTAL ZONA 2", "TOTAL TIENDAS COLOMBIA", "Tienda Online", "Personal Shopper", "Addi Marketplace", "Falabella", "Web Silidubai", "TOTAL DIGITAL", "Mayoristas Colombia", "TOTAL MAYORISTAS", "TOTAL COLOMBIA"]);
    expect(lineas.filter(l => l.numero !== null).map(l => l.numero)).toEqual([1, 2, 3]);
    expect(lineas.find(l => l.fila.nombre === "TOTAL COLOMBIA")?.fila.venta_dia).toBe(300);
  });
  it("divide venta neta por la suma de presupuestos y representa cero con guion", () => {
    expect(cumplimientoDiario(190, 150)).toBeCloseTo(1.2666666667);
    expect(cumplimientoDiario(40, 0)).toBe("-");
    expect(cumplimientoDiario(0, 100)).toBe(0);
  });
  it("escribe dos bloques con montos originales, ratios ponderados y promedio solo en totales", async () => {
    const wb = crearExcelCumplimientoDiario(reporte);
    const copia = new ExcelJS.Workbook(); await copia.xlsx.load(await wb.xlsx.writeBuffer());
    const ws = copia.getWorksheet("Ventas diarias")!;
    const matching = (nombre: string) => { const rs: ExcelJS.Row[] = []; ws.eachRow(r => { if (r.getCell(2).value === nombre) rs.push(r); }); return rs; };
    const [a, b] = matching("A");
    expect(a.getCell(3).value).toBe(125); expect(a.getCell(4).value).toBe(25); expect(a.getCell(5).value).toBe(100); expect(a.getCell(6).value).toBe(100); expect(a.getCell(7).value).toBe(1);
    expect(b.getCell(6).value).toBe(1000); expect(b.getCell(12).value).toBeNull();
    const [ta, tb] = matching("TOTAL ZONA 1");
    expect(ta.getCell(7).value).toBeCloseTo(190 / 150); expect(tb.getCell(12).value).toBeCloseTo(1900 / 21);
    expect(matching("C")[0].getCell(7).value).toBe("-");
    expect(ws.views[0]).toMatchObject({ state: "frozen", xSplit: 2, ySplit: 3 });
    expect(a.getCell(3).numFmt).toBe('"$" #,##0'); expect(a.getCell(7).numFmt).toBe("0%");
    expect(matching("A")).toHaveLength(2);
  });
  it("errores de la RPC no crean archivo y muestran el mensaje real", async () => {
    mocks.rpc.mockResolvedValue({ data: null, error: { message: "Sin permiso para reporte diario" } });
    render(<ExportarCumplimientoDiario anio={2026} mes={12} />);
    fireEvent.click(screen.getByRole("button", { name: "Generar Excel" }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Sin permiso para reporte diario"));
    expect(mocks.rpc).toHaveBeenCalledWith("reporte_cumplimiento_diario", { p_fecha: expect.stringMatching(/^2026-12-/) });
    expect(screen.getByRole("button", { name: "Generar Excel" })).toBeEnabled();
    await expect(exportCumplimientoDiarioXLS("2026-12-21")).rejects.toMatchObject({ message: "Sin permiso para reporte diario" });
  });
});
