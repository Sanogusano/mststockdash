import { Fragment, useMemo, useState } from "react";
import { IncentivoDetalleTable, fetchDetalleSheetRows } from "./IncentivoDetalleTable";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Download } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { exportToCSV } from "@/lib/csv-export";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { tiendaInfo, ordenarPorTiendaVendedor, type LocInfo } from "./tienda-info";
import type { LiquidacionRow, CampanaResumen } from "./types";

type FilterCumple = "todos" | "cumple" | "no_cumple";

interface Props {
  campana: CampanaResumen;
  rows: LiquidacionRow[];
  vendedorMap: Map<string, string>;
  locMap: Map<string, string>;
  locInfo: Map<string, LocInfo>;
}

const fmt = (n: number) => "$" + Math.round(n).toLocaleString("es-CO");
const fmtDate = (d: string) => {
  if (!d) return "—";
  return new Date(d + "T12:00:00").toLocaleDateString("es-CO", { day: "numeric", month: "short" });
};
const pct = (l: number, m: number) => (m > 0 ? Math.min((l / m) * 100, 100) : 0);

export function SkuDetailView({ campana, rows, vendedorMap, locMap, locInfo }: Props) {
  const [filterTienda, setFilterTienda] = useState("todas");
  const [exporting, setExporting] = useState(false);
  const [filterCumple, setFilterCumple] = useState<FilterCumple>("todos");
  const [expanded, setExpanded] = useState<string | null>(null);

  const skus = Array.isArray(campana.parametros?.skus)
    ? campana.parametros.skus.join(", ")
    : campana.parametros?.skus ?? "—";
  const tipoVenta = campana.parametros?.tipo_venta === "full_price" ? "Full Price" : "Cualquiera";
  const skusList: string[] = Array.isArray(campana.parametros?.skus)
    ? campana.parametros.skus
    : campana.parametros?.skus
    ? [campana.parametros.skus]
    : [];
  const metaUnidades = campana.valor_objetivo;
  const recompensa = campana.recompensa;
  const soloFullPrice = rows.some((r) => (r.progreso_actual as any)?.solo_full_price)
    || (!rows.some((r) => (r.progreso_actual as any)?.solo_full_price === false) && !!campana.parametros?.solo_full_price);
  const isAsesor = campana.alcance === "vendedor" || campana.alcance === "asesor";

  const participantesAll = rows
    .map((r) => {
      const p = r.progreso_actual ?? {};
      const unidades = p.unidades_vendidas ?? 0;
      const meta = p.meta_unidades ?? metaUnidades;
      const id = isAsesor ? r.vendedor_id ?? "" : r.location_id ?? "";
      const nombre = isAsesor
        ? vendedorMap.get(id) ?? id ?? "—"
        : locMap.get(id) ?? id ?? "—";
      return { id: r.id, refId: id, nombre, ...tiendaInfo(locInfo, r.location_id), unidades, meta, cumple_meta: r.cumple_meta, monto_ganado: r.monto_ganado ?? 0, unidades_periodo: (p as any).unidades_periodo_asesor ?? null, valor_tramo: (p as any).valor_tramo ?? null };
    })
    .sort((a, b) => b.unidades - a.unidades);

  const participantes = useMemo(
    () =>
      participantesAll
        .filter((v) => filterCumple === "todos" || (filterCumple === "cumple" ? v.cumple_meta : !v.cumple_meta))
        .filter((v) => !isAsesor || filterTienda === "todas" || v.tienda === filterTienda),
    [participantesAll, filterCumple, filterTienda, isAsesor]
  );
  const tiendasOpc = useMemo(() => [...new Set(participantesAll.map((v) => v.tienda))].sort((a, b) => a.localeCompare(b, "es")), [participantesAll]);
  const paraExport = isAsesor ? ordenarPorTiendaVendedor(participantes) : participantes;
  const colsTienda = (v: { tienda: string; ciudad: string; zona: string }) => (isAsesor ? { Tienda: v.tienda, Ciudad: v.ciudad, Zona: v.zona } : {});

  const totalUnidades = participantes.reduce((s, v) => s + v.unidades, 0);
  const cumplen = participantes.filter((v) => v.cumple_meta).length;
  const totalGanado = participantes.reduce((s, v) => s + v.monto_ganado, 0);

  const escalonado = recompensa?.tipo_pago === "por_unidad_escalonado";
  const recompensaLabel = recompensa
    ? escalonado
      ? "Por unidad escalonado"
      : recompensa.tipo_pago === "por_unidad"
      ? `${fmt(recompensa.valor)} por unidad`
      : recompensa.tipo_pago === "porcentaje_venta"
      ? `${recompensa.valor}% sobre venta`
      : `${fmt(recompensa.valor)} al cumplir meta`
    : "—";

  const exportExcel = async () => {
    setExporting(true);
    try {
      const summaryRows = paraExport.map((v, i) => ({
        "#": i + 1,
        [isAsesor ? "Vendedor" : "Tienda"]: v.nombre,
        ...colsTienda(v),
        SKUs: skus,
        Desde: campana.fecha_inicio,
        Hasta: campana.fecha_fin,
        Meta: v.meta,
        "Unidades Vendidas": v.unidades,
        "% Avance": Math.round(pct(v.unidades, v.meta)),
        "¿Cumple?": v.cumple_meta ? "Sí" : "No",
        "Monto Ganado": v.monto_ganado,
      }));

      // Detalle real del incentivo (aplica SKUs y solo full price)
      const refIds = [...new Set(participantes.map((p) => p.refId).filter(Boolean))];
      const orderRows = await fetchDetalleSheetRows(
        campana.incentivo_id,
        refIds.map((refId) => ({ refId, isAsesor }))
      );


      const XLSX = await import("xlsx");
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summaryRows), "Liquidación");
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(orderRows), "Pedidos");
      const sufijo = filterCumple === "cumple" ? "_cumplen" : filterCumple === "no_cumple" ? "_no_cumplen" : "";
      XLSX.writeFile(wb, `liquidacion_${campana.nombre}${sufijo}.xlsx`);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="border rounded-lg p-4 bg-muted/30">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3 text-xs">
          <div><p className="text-muted-foreground">SKUs</p><p className="font-semibold text-foreground truncate" title={skus}>{skus}</p></div>
          <div><p className="text-muted-foreground">Tipo de Venta</p><p className="font-semibold">{tipoVenta}</p></div>
          <div><p className="text-muted-foreground">Criterio</p><p className="font-semibold">{soloFullPrice ? "Solo precio pleno" : "Cualquier venta"}</p></div>
          <div><p className="text-muted-foreground">Meta</p><p className="font-semibold">{metaUnidades} unidades</p></div>
          <div><p className="text-muted-foreground">Pago</p><p className="font-semibold">{recompensaLabel}</p></div>
          <div><p className="text-muted-foreground">Periodo</p><p className="font-semibold">{fmtDate(campana.fecha_inicio)} – {fmtDate(campana.fecha_fin)}</p></div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card><CardContent className="p-3"><p className="text-[11px] text-muted-foreground">{isAsesor ? "Asesores" : "Tiendas"}</p><p className="text-xl font-semibold tabular-nums">{participantes.length}</p></CardContent></Card>
        <Card><CardContent className="p-3"><p className="text-[11px] text-muted-foreground">Total Unidades</p><p className="text-xl font-semibold tabular-nums">{totalUnidades}</p></CardContent></Card>
        <Card><CardContent className="p-3"><p className="text-[11px] text-muted-foreground">Cumplen Meta</p><p className="text-xl font-semibold tabular-nums">{cumplen}/{participantes.length}</p></CardContent></Card>
        <Card><CardContent className="p-3"><p className="text-[11px] text-muted-foreground">Total a Pagar</p><p className="text-xl font-semibold tabular-nums">{fmt(totalGanado)}</p></CardContent></Card>
      </div>

      <div className="flex flex-wrap justify-between items-center gap-2">
        <ToggleGroup type="single" value={filterCumple} onValueChange={(v) => v && setFilterCumple(v as FilterCumple)} size="sm">
          <ToggleGroupItem value="todos" className="text-xs">Todos</ToggleGroupItem>
          <ToggleGroupItem value="cumple" className="text-xs">Cumplen</ToggleGroupItem>
          <ToggleGroupItem value="no_cumple" className="text-xs">No cumplen</ToggleGroupItem>
        </ToggleGroup>
        {isAsesor && (
          <Select value={filterTienda} onValueChange={setFilterTienda}>
            <SelectTrigger className="h-8 w-48 text-xs"><SelectValue placeholder="Tienda" /></SelectTrigger>
            <SelectContent><SelectItem value="todas">Todas las tiendas</SelectItem>{tiendasOpc.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
          </Select>
        )}
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="gap-1.5" onClick={() => exportToCSV(paraExport.map((v, i) => ({ "#": i + 1, Nombre: v.nombre, ...colsTienda(v), Unidades: v.unidades, Meta: v.meta, Cumple: v.cumple_meta ? "Sí" : "No", Ganado: v.monto_ganado })), `liquidacion_${campana.nombre}`)}>
            <Download className="h-3.5 w-3.5" /> CSV
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5" onClick={exportExcel} disabled={exporting}>
            <Download className="h-3.5 w-3.5" /> Excel
          </Button>
        </div>
      </div>

      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px]">#</TableHead>
              <TableHead>{isAsesor ? "Vendedor" : "Tienda"}</TableHead>
              {isAsesor && <TableHead>Tienda</TableHead>}
              <TableHead className="text-center">Unidades</TableHead>
              <TableHead className="text-center">Meta</TableHead>
              <TableHead className="min-w-[180px]">% Avance</TableHead>
              <TableHead>¿Cumple?</TableHead>
              {escalonado && <TableHead className="text-center">Unidades período</TableHead>}
              {escalonado && <TableHead className="text-right">Valor tramo</TableHead>}
              <TableHead className="text-right">Ganado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {participantes.map((v, i) => {
              const avance = pct(v.unidades, v.meta);
              const isOpen = expanded === v.id;
              return (
                <Fragment key={v.id}>
                <TableRow className="cursor-pointer hover:bg-muted/40" onClick={() => setExpanded(isOpen ? null : v.id)}>
                  <TableCell className="text-sm font-medium tabular-nums">{i + 1}</TableCell>
                  <TableCell className="text-sm">{v.nombre}</TableCell>
                  {isAsesor && <TableCell className="text-sm text-muted-foreground">{v.tienda}</TableCell>}
                  <TableCell className="text-center tabular-nums font-medium">{v.unidades}</TableCell>
                  <TableCell className="text-center tabular-nums text-muted-foreground">{v.meta}</TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <Progress value={avance} className="h-2" indicatorClassName={avance >= 100 ? "bg-[hsl(var(--success))]" : avance >= 70 ? "bg-[hsl(var(--warning))]" : "bg-destructive"} />
                      <p className="text-[10px] text-muted-foreground text-right">{avance.toFixed(1)}%</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    {v.cumple_meta
                      ? <Badge className="bg-[hsl(var(--success))]/15 text-[hsl(var(--success))]">Sí</Badge>
                      : <Badge variant="secondary">No</Badge>}
                  </TableCell>
                  {escalonado && <TableCell className="text-center tabular-nums">{v.unidades_periodo ?? "—"}</TableCell>}
                  {escalonado && <TableCell className="text-right tabular-nums">{v.valor_tramo != null ? fmt(Number(v.valor_tramo)) : "—"}</TableCell>}
                  <TableCell className="text-right tabular-nums font-medium text-sm">{fmt(v.monto_ganado)}</TableCell>
                </TableRow>
                {isOpen && (
                  <TableRow>
                    <TableCell colSpan={(isAsesor ? 8 : 7) + (escalonado ? 2 : 0)} className="bg-muted/20">
                      <IncentivoDetalleTable
                        incentivoId={campana.incentivo_id}
                        vendedorId={isAsesor ? v.refId : null}
                        locationId={isAsesor ? null : v.refId}
                      />
                    </TableCell>
                  </TableRow>
                )}
                </Fragment>
              );
            })}
          </TableBody>
        </Table>
      </div>

    </div>
  );
}
