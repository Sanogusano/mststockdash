import ExcelJS from "exceljs";

type CumplimientoRow = {
  level: "group" | "subgroup" | "item" | "total-tiendas";
  label: string;
  budget: number;
  ventaNeta: number;
  pct: number;
  pctToDate: number;
  budgetToDate: number;
  unidades: number;
  ticket: number;
};

type GrandTotal = {
  label: string;
  budget: number;
  ventaNeta: number;
  pct: number;
  pctToDate: number;
  budgetToDate: number;
  unidades: number;
  ticket: number;
};

function pctFill(pct: number): Partial<ExcelJS.Fill> | undefined {
  if (pct >= 100) return { type: "pattern", pattern: "solid", fgColor: { argb: "FF00B050" } }; // green
  if (pct >= 80) return { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFC000" } }; // yellow/orange
  return { type: "pattern", pattern: "solid", fgColor: { argb: "FFFF0000" } }; // red
}

function pctFont(pct: number): Partial<ExcelJS.Font> {
  if (pct >= 100) return { bold: true, color: { argb: "FF006100" } };
  if (pct >= 80) return { bold: true, color: { argb: "FF9C6500" } };
  return { bold: true, color: { argb: "FF9C0006" } };
}

const borderThin: Partial<ExcelJS.Borders> = {
  top: { style: "thin", color: { argb: "FFD9D9D9" } },
  bottom: { style: "thin", color: { argb: "FFD9D9D9" } },
  left: { style: "thin", color: { argb: "FFD9D9D9" } },
  right: { style: "thin", color: { argb: "FFD9D9D9" } },
};

const borderMedium: Partial<ExcelJS.Borders> = {
  top: { style: "medium", color: { argb: "FF000000" } },
  bottom: { style: "medium", color: { argb: "FF000000" } },
  left: { style: "thin", color: { argb: "FFD9D9D9" } },
  right: { style: "thin", color: { argb: "FFD9D9D9" } },
};

const COP_FMT = '"$" #,##0';
const PCT_FMT = "0%";

export async function exportCumplimientoXLS(
  rows: CumplimientoRow[],
  grandTotal: GrandTotal,
  monthName: string,
  year: number
) {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Cumplimiento");

  // Column widths matching the image
  ws.columns = [
    { key: "budget", width: 22 },
    { key: "store", width: 38 },
    { key: "venta", width: 22 },
    { key: "budgetToDate", width: 22 },
    { key: "cumplimiento", width: 16 },
    { key: "unidades", width: 16 },
    { key: "promedio", width: 22 },
  ];

  // ── Title row ──
  const titleRow = ws.addRow([`VENTAS Y CUMPLIMIENTO ACUMULADO ${monthName.toUpperCase()}`]);
  ws.mergeCells(titleRow.number, 1, titleRow.number, 7);
  titleRow.getCell(1).font = { bold: true, size: 14, color: { argb: "FF000000" } };
  titleRow.getCell(1).alignment = { horizontal: "center", vertical: "middle" };
  titleRow.getCell(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF2F2F2" } };
  titleRow.height = 30;
  for (let c = 1; c <= 7; c++) {
    titleRow.getCell(c).border = {
      bottom: { style: "medium", color: { argb: "FF000000" } },
    };
  }

  // ── Header row ──
  const headers = ["PRESUPUESTO\nMENSUAL", "TIENDA", "VENTA", "PRESUPUESTO A LA\nFECHA", "CUMPLIMIENTO", "UNIDADES\nVENDIDAS", "PROMEDIO"];
  const headerRow = ws.addRow(headers);
  headerRow.height = 32;
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, size: 10, color: { argb: "FF000000" } };
    cell.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFE2EFDA" } };
    cell.border = {
      top: { style: "medium", color: { argb: "FF000000" } },
      bottom: { style: "medium", color: { argb: "FF000000" } },
      left: { style: "thin", color: { argb: "FF000000" } },
      right: { style: "thin", color: { argb: "FF000000" } },
    };
  });

  // Helper to add a data row
  const addDataRow = (
    budget: number,
    label: string,
    venta: number,
    budgetToDate: number,
    pct: number,
    unidades: number,
    promedio: number | null,
    isTotal: boolean,
    isBoldTotal: boolean
  ) => {
    const r = ws.addRow([
      budget || null,
      label,
      venta || null,
      budgetToDate || null,
      pct / 100,
      unidades || null,
      promedio ?? null,
    ]);

    // Budget col
    r.getCell(1).numFmt = COP_FMT;
    r.getCell(1).alignment = { horizontal: "right" };
    // Store col
    r.getCell(2).alignment = { horizontal: "center" };
    // Venta col
    r.getCell(3).numFmt = COP_FMT;
    r.getCell(3).alignment = { horizontal: "right" };
    // Budget to date col
    r.getCell(4).numFmt = COP_FMT;
    r.getCell(4).alignment = { horizontal: "right" };
    // Cumplimiento col
    r.getCell(5).numFmt = PCT_FMT;
    r.getCell(5).alignment = { horizontal: "center" };
    if (pct > 0) {
      r.getCell(5).font = pctFont(pct);
    }
    // Unidades col
    r.getCell(6).numFmt = "#,##0";
    r.getCell(6).alignment = { horizontal: "center" };
    // Promedio col
    if (promedio != null) {
      r.getCell(7).numFmt = COP_FMT;
      r.getCell(7).alignment = { horizontal: "right" };
    }

    // Styling for totals
    if (isBoldTotal) {
      r.eachCell((cell) => {
        cell.font = { ...cell.font, bold: true, size: 11 };
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFD9E2F3" } };
        cell.border = borderMedium;
      });
    } else if (isTotal) {
      r.eachCell((cell) => {
        cell.font = { ...cell.font, bold: true };
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF2F2F2" } };
        cell.border = {
          top: { style: "thin", color: { argb: "FF000000" } },
          bottom: { style: "thin", color: { argb: "FF000000" } },
          left: { style: "thin", color: { argb: "FFD9D9D9" } },
          right: { style: "thin", color: { argb: "FFD9D9D9" } },
        };
      });
    } else {
      r.eachCell((cell) => {
        cell.border = borderThin;
      });
    }

    return r;
  };

  // ── Build rows matching image structure ──
  // Separate rows by type
  const zones: Record<string, CumplimientoRow[]> = {};
  const channels: CumplimientoRow[] = [];
  let currentZone = "";

  for (const row of rows) {
    if (row.level === "group") {
      // Digital channels group header - skip, we'll handle channels
      continue;
    }
    if (row.level === "total-tiendas") {
      // We'll compute this ourselves
      continue;
    }
    if (row.level === "subgroup") {
      currentZone = row.label.replace(/📍\s*/, "");
      if (!zones[currentZone]) zones[currentZone] = [];
      continue;
    }
    if (row.level === "item") {
      // Check if it belongs to a zone or to channels
      if (currentZone && zones[currentZone] !== undefined) {
        zones[currentZone].push(row);
      } else {
        channels.push(row);
      }
    }
  }

  // Find zone subtotals and channel group from original rows
  const zoneSubtotals: Record<string, CumplimientoRow> = {};
  const channelGroup = rows.find(r => r.level === "group");
  const totalTiendas = rows.find(r => r.level === "total-tiendas");

  for (const row of rows) {
    if (row.level === "subgroup") {
      const zoneName = row.label.replace(/📍\s*/, "");
      zoneSubtotals[zoneName] = row;
    }
  }

  // 1. Print stores by zone
  let zoneIndex = 0;
  const zoneNames = Object.keys(zones);
  for (const zoneName of zoneNames) {
    const storeRows = zones[zoneName];
    zoneIndex++;

    // Individual stores
    for (const st of storeRows) {
      addDataRow(
        st.budget, st.label, st.ventaNeta, st.budgetToDate, st.pct,
        st.unidades, null, false, false
      );
    }

    // Zone subtotal
    const zt = zoneSubtotals[zoneName];
    if (zt) {
      // Compute promedio for zone
      const daysWithSales = storeRows.filter(s => s.ventaNeta > 0).length || 1;
      addDataRow(
        zt.budget, `TOTAL TIENDAS ${zoneName.toUpperCase()}`, zt.ventaNeta,
        zt.budgetToDate, zt.pct, zt.unidades,
        zt.ticket, true, false
      );
    }
  }

  // 2. TOTAL TIENDAS COLOMBIA
  if (totalTiendas) {
    addDataRow(
      totalTiendas.budget, "TOTAL TIENDAS COLOMBIA", totalTiendas.ventaNeta,
      totalTiendas.budgetToDate, totalTiendas.pct, totalTiendas.unidades,
      totalTiendas.ticket, false, true
    );
  }

  // 3. Digital channels
  for (const ch of channels) {
    addDataRow(
      ch.budget, ch.label.toUpperCase(), ch.ventaNeta, ch.budgetToDate, ch.pct,
      ch.unidades, null, false, false
    );
  }

  // 4. TOTAL DIGITAL
  if (channelGroup) {
    addDataRow(
      channelGroup.budget, "TOTAL DIGITAL", channelGroup.ventaNeta,
      channelGroup.budgetToDate, channelGroup.pct, channelGroup.unidades,
      channelGroup.ticket, false, true
    );
  }

  // 5. TOTAL COMPAÑÍA (Grand Total)
  addDataRow(
    grandTotal.budget, "TOTAL COMPAÑÍA", grandTotal.ventaNeta,
    grandTotal.budgetToDate, grandTotal.pct, grandTotal.unidades,
    grandTotal.ticket, false, true
  );

  // Last row extra bold styling
  const lastRow = ws.lastRow;
  if (lastRow) {
    lastRow.eachCell((cell) => {
      cell.font = { ...cell.font, bold: true, size: 12 };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFB4C6E7" } };
      cell.border = {
        top: { style: "medium", color: { argb: "FF000000" } },
        bottom: { style: "medium", color: { argb: "FF000000" } },
        left: { style: "medium", color: { argb: "FF000000" } },
        right: { style: "medium", color: { argb: "FF000000" } },
      };
    });
  }

  // Generate and download
  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Cumplimiento_${monthName}_${year}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
}

// Reporte diario independiente: el export anterior se conserva sin cambios.
export type FilaCumplimientoDiario = {
  grupo: string; orden_grupo: number; clave: string; nombre: string;
  presupuesto_mes: number; venta_bruta_dia: number; nc_dia: number; venta_dia: number;
  unidades_dia: number; presupuesto_dia_dist: number; presupuesto_dia_lineal: number;
  venta_bruta_acum: number; nc_acum: number; venta_acum: number; unidades_acum: number;
  presupuesto_fecha_dist: number; presupuesto_fecha_lineal: number;
};
export type ReporteCumplimientoDiario = {
  fecha: string; dias_mes: number; dias_transcurridos: number; filas: FilaCumplimientoDiario[];
};
const CAMPOS_DIARIOS = [
  "presupuesto_mes", "venta_bruta_dia", "nc_dia", "venta_dia", "unidades_dia",
  "presupuesto_dia_dist", "presupuesto_dia_lineal", "venta_bruta_acum", "nc_acum",
  "venta_acum", "unidades_acum", "presupuesto_fecha_dist", "presupuesto_fecha_lineal",
] as const;
const DIGITALES = ["Tienda Online", "Personal Shopper", "Addi Marketplace", "Falabella", "Web Silidubai"];
const MESES_DIARIOS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
export function fechaDefaultExcel(anio: number, mes: number, ahora = new Date()): string {
  const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota", year: "numeric", month: "2-digit", day: "2-digit" }).format(ahora);
  const prefijo = `${anio}-${String(mes).padStart(2, "0")}`;
  return hoy.startsWith(prefijo) ? hoy : `${prefijo}-${new Date(anio, mes, 0).getDate()}`;
}
export function nombreExcelDiario(fecha: string): string {
  const [anio, mes, dia] = fecha.split("-");
  return `Dato_de_venta_diario_${dia}-${MESES_DIARIOS[Number(mes) - 1]}-${anio}.xlsx`;
}
export function cumplimientoDiario(neta: number, presupuesto: number): number | string {
  return presupuesto === 0 ? "-" : neta / presupuesto;
}
export type LineaDiaria = { fila: FilaCumplimientoDiario; numero: number | null; total: boolean; general?: boolean };
export function filasExcelDiario(filas: FilaCumplimientoDiario[]): LineaDiaria[] {
  const resultado: LineaDiaria[] = [];
  let numero = 0;
  const subtotal = (nombre: string, items: FilaCumplimientoDiario[], general = false) => {
    const fila = { nombre } as FilaCumplimientoDiario;
    for (const campo of CAMPOS_DIARIOS) fila[campo] = items.reduce((s, item) => s + Number(item[campo] ?? 0), 0);
    resultado.push({ fila, numero: null, total: true, general });
  };
  for (const grupo of ["Zona 1", "Zona 2"]) {
    const items = filas.filter(f => f.grupo === grupo).sort((a, b) => b.venta_dia - a.venta_dia || a.nombre.localeCompare(b.nombre, "es"));
    items.forEach(fila => resultado.push({ fila, numero: ++numero, total: false }));
    subtotal(`TOTAL ${grupo.toUpperCase()}`, items);
  }
  subtotal("TOTAL TIENDAS COLOMBIA", filas.filter(f => f.grupo === "Zona 1" || f.grupo === "Zona 2"));
  const digitales = filas.filter(f => f.grupo === "Digital").sort((a, b) => {
    const ai = DIGITALES.indexOf(a.nombre), bi = DIGITALES.indexOf(b.nombre);
    return (ai < 0 ? DIGITALES.length : ai) - (bi < 0 ? DIGITALES.length : bi) || a.nombre.localeCompare(b.nombre, "es");
  });
  digitales.forEach(fila => resultado.push({ fila, numero: null, total: false }));
  subtotal("TOTAL DIGITAL", digitales);
  const mayoristas = filas.filter(f => f.grupo === "Mayoristas");
  mayoristas.forEach(fila => resultado.push({ fila, numero: null, total: false }));
  subtotal("TOTAL MAYORISTAS", mayoristas);
  subtotal("TOTAL COLOMBIA", filas, true);
  return resultado;
}
export function crearExcelCumplimientoDiario(reporte: ReporteCumplimientoDiario): ExcelJS.Workbook {
  const wb = new ExcelJS.Workbook();
  const [anio, mes, dia] = reporte.fecha.split("-");
  const lineas = filasExcelDiario(reporte.filas);
  const anchos = [7, 38, 24, 24, 24, 24, 24, 24, 24, 24, 18, 24];
  for (const acumulado of [false, true]) {
    const columnas = acumulado ? 12 : 10;
    const distribucion = acumulado ? [9, 10] : [8, 9];
    const cumplimientos = acumulado ? [8, 10] : [7, 9];
    const ws = wb.addWorksheet(acumulado ? "Acumulado" : "Día");
    ws.columns = anchos.slice(0, columnas).map(width => ({ width }));
    const nota = ws.addRow(["Venta neta = venta − notas crédito. Mayoristas: día = órdenes ingresadas ese día; acumulado = órdenes aprobadas menos notas crédito. Valores sin IVA."]);
    ws.mergeCells(nota.number, 1, nota.number, columnas);
    nota.getCell(1).font = { size: 10, color: { argb: "FF666666" } };
    nota.getCell(1).alignment = { wrapText: true, vertical: "middle" };
    nota.height = 30;
    for (let c = 1; c <= columnas; c++) nota.getCell(c).border = borderThin;
    const titulo = ws.addRow([acumulado ? `VENTAS Y CUMPLIMIENTO ACUMULADO ${MESES_DIARIOS[Number(mes) - 1].toUpperCase()} · Del 1 al ${Number(dia)} de ${anio}` : `VENTAS DEL DÍA ${dia}/${mes}/${anio}`]);
    ws.mergeCells(titulo.number, 1, titulo.number, columnas);
    titulo.height = 30;
    for (let c = 1; c <= columnas; c++) titulo.getCell(c).border = borderThin;
    titulo.getCell(1).font = { bold: true, size: 14 };
    titulo.getCell(1).alignment = { horizontal: "center", vertical: "middle" };
    const cabecera = ws.addRow(acumulado
      ? ["#", "TIENDA / CANAL", "PRESUPUESTO MENSUAL", "VENTA", "NC", "VENTA NETA", "PRESUPUESTO A LA FECHA", "CUMPLIMIENTO", "PRESUPUESTO A LA FECHA DISTRIBUCIÓN", "CUMPLIMIENTO DISTRIBUCIÓN", "UNIDADES", "PROMEDIO DIARIO"]
      : ["#", "TIENDA / CANAL", "VENTA", "NC", "VENTA NETA", "PRESUPUESTO DÍA", "CUMPLIMIENTO", "PRESUPUESTO DÍA DISTRIBUCIÓN", "CUMPLIMIENTO DISTRIBUCIÓN", "UNIDADES"]);
    cabecera.height = 48;
    cabecera.eachCell(cell => {
      cell.font = { bold: true, size: 10 };
      cell.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
      cell.border = borderThin;
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: distribucion.includes(Number(cell.col)) ? "FFFFC000" : "FFF2F2F2" } };
    });
    ws.views = [{ state: "frozen", xSplit: 2, ySplit: cabecera.number, topLeftCell: `C${cabecera.number + 1}`, activeCell: `C${cabecera.number + 1}` }];
    for (const linea of lineas) {
      const f = linea.fila;
      const r = ws.addRow(acumulado
        ? [linea.numero, f.nombre, Number(f.presupuesto_mes), Number(f.venta_bruta_acum), Number(f.nc_acum), Number(f.venta_acum), Number(f.presupuesto_fecha_lineal), cumplimientoDiario(Number(f.venta_acum), Number(f.presupuesto_fecha_lineal)), Number(f.presupuesto_fecha_dist), cumplimientoDiario(Number(f.venta_acum), Number(f.presupuesto_fecha_dist)), Number(f.unidades_acum), linea.total && reporte.dias_transcurridos > 0 ? Number(f.venta_acum) / reporte.dias_transcurridos : null]
        : [linea.numero, f.nombre, Number(f.venta_bruta_dia), Number(f.nc_dia), Number(f.venta_dia), Number(f.presupuesto_dia_lineal), cumplimientoDiario(Number(f.venta_dia), Number(f.presupuesto_dia_lineal)), Number(f.presupuesto_dia_dist), cumplimientoDiario(Number(f.venta_dia), Number(f.presupuesto_dia_dist)), Number(f.unidades_dia)]);
      for (let c = 1; c <= columnas; c++) {
        const cell = r.getCell(c), amarillo = distribucion.includes(c);
        cell.border = { ...borderThin, ...(linea.total ? { top: { style: "thick" as const, color: { argb: "FF000000" } } } : {}) };
        cell.font = { size: 11, bold: linea.total, color: { argb: linea.general && !amarillo ? "FFFFFFFF" : "FF000000" } };
        cell.alignment = { horizontal: c === 2 ? "left" : "right", vertical: "middle" };
        const fondo = linea.general ? (amarillo ? "FFFFC000" : "FF262626") : linea.total ? (amarillo ? "FFFFE699" : "FFD9E2F3") : amarillo ? "FFFFF2CC" : undefined;
        if (fondo) cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: fondo } };
        if (cumplimientos.includes(c)) {
          cell.numFmt = PCT_FMT;
          if (typeof cell.value === "number" && !linea.general) cell.font = { ...cell.font, color: pctFont(cell.value * 100).color };
        } else if (c >= 3) cell.numFmt = c === (acumulado ? 11 : 10) ? "#,##0" : COP_FMT;
      }
    }
  }
  return wb;
}
export async function exportCumplimientoDiarioXLS(fecha: string) {
  const { supabase } = await import("@/integrations/supabase/client");
  const { data, error } = await supabase.rpc("reporte_cumplimiento_diario" as any, { p_fecha: fecha });
  if (error) throw error;
  const reporte = data as unknown as ReporteCumplimientoDiario;
  if (!reporte || !Array.isArray(reporte.filas)) throw new Error("El reporte diario no devolvió filas válidas");
  const buffer = await crearExcelCumplimientoDiario(reporte).xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nombreExcelDiario(fecha);
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
