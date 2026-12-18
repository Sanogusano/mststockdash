import { formatKpiMoney } from "@/lib/kpi-money";
import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TrendingUp, Target, Calendar, Store, Globe, MapPin, FlagTriangleRight, Turtle, Rabbit, Rocket, FileDown, FileSpreadsheet, Skull } from "lucide-react";
import { Button } from "@/components/ui/button";
import { exportCumplimientoPDF } from "@/lib/cumplimiento-pdf-export";
import { exportCumplimientoXLS } from "@/lib/cumplimiento-xls-export";
import { MultiSelectFilter } from "./MultiSelectFilter";

const MONTHS = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];
const YEARS = [2025, 2026, 2027, 2028, 2029, 2030];


type ConfigRow = { nombre_identificador: string; monto: number; tipo: string };
type LocationRow = { location_id: string; name: string; zona: string | null };

// ── Helpers ──
function daysInMonth(year: number, month: number) {
  return new Date(year, month, 0).getDate();
}

function fmtCOP(n: number) {
  return "$" + Math.round(n).toLocaleString("es-CO");
}

const fmtCOPCompact = formatKpiMoney;

type CumplimientoLevel = "sobrecumple" | "si-cumple-verde" | "si-cumple-amarillo" | "cumplimiento-regular" | "no-cumple" | "no-cumple-critico";

const CUMPLIMIENTO_OPCIONES = [
  "Sobrecumple",
  "Sí Cumple",
  "Regular",
  "No Cumple",
  "Crítico",
];

function getCumplimientoLevel(pct: number): CumplimientoLevel {
  if (pct >= 104.9) return "sobrecumple";
  if (pct >= 100) return "si-cumple-verde";
  if (pct >= 90) return "si-cumple-amarillo";
  if (pct >= 85) return "cumplimiento-regular";
  if (pct >= 75) return "no-cumple";
  return "no-cumple-critico";
}

function getCumplimientoLabel(pct: number): string {
  const level = getCumplimientoLevel(pct);
  const labels: Record<CumplimientoLevel, string> = {
    "sobrecumple": "Sobrecumple",
    "si-cumple-verde": "Sí Cumple",
    "si-cumple-amarillo": "Sí Cumple",
    "cumplimiento-regular": "Regular",
    "no-cumple": "No Cumple",
    "no-cumple-critico": "Crítico",
  };
  return labels[level];
}

function pctColor(pct: number) {
  const level = getCumplimientoLevel(pct);
  const colors: Record<CumplimientoLevel, string> = {
    "sobrecumple": "text-blue-600",
    "si-cumple-verde": "text-green-600",
    "si-cumple-amarillo": "text-yellow-600",
    "cumplimiento-regular": "text-orange-500",
    "no-cumple": "text-red-500",
    "no-cumple-critico": "text-red-800",
  };
  return colors[level];
}

function pctBg(pct: number) {
  const level = getCumplimientoLevel(pct);
  const bgs: Record<CumplimientoLevel, string> = {
    "sobrecumple": "bg-blue-600",
    "si-cumple-verde": "bg-green-600",
    "si-cumple-amarillo": "bg-yellow-500",
    "cumplimiento-regular": "bg-orange-500",
    "no-cumple": "bg-red-500",
    "no-cumple-critico": "bg-red-800",
  };
  return bgs[level];
}

function pctBadgeClass(pct: number) {
  const level = getCumplimientoLevel(pct);
  const classes: Record<CumplimientoLevel, string> = {
    "sobrecumple": "bg-blue-100 text-blue-700 border-blue-300 hover:bg-blue-200",
    "si-cumple-verde": "bg-green-100 text-green-700 border-green-300 hover:bg-green-200",
    "si-cumple-amarillo": "bg-yellow-100 text-yellow-700 border-yellow-300 hover:bg-yellow-200",
    "cumplimiento-regular": "bg-orange-100 text-orange-700 border-orange-300 hover:bg-orange-200",
    "no-cumple": "bg-red-100 text-red-700 border-red-300 hover:bg-red-200",
    "no-cumple-critico": "bg-red-200 text-red-800 border-red-400 hover:bg-red-300",
  };
  return classes[level];
}

// ── Types for aggregation ──
type SalesData = {
  ventaNeta: number;
  pedidos: number;
  unidades: number;
};

type DailySales = Record<string, SalesData>; // "YYYY-MM-DD" -> data

/** Tienda fija del rol tienda: con ella el panel solo consulta y muestra esa tienda, sin exportar. */
export type TiendaPresupuesto = { id: string; nombre: string };

export function CumplimientoDashboard({ tienda }: { tienda?: TiendaPresupuesto } = {}) {
  const now = new Date();
  const [anio, setAnio] = useState(now.getFullYear());
  const [mes, setMes] = useState(now.getMonth() + 1);
  const [configs, setConfigs] = useState<ConfigRow[]>([]);
  const [locations, setLocations] = useState<LocationRow[]>([]);
  const [salesByStore, setSalesByStore] = useState<Record<string, SalesData>>({});
  const [salesByChannel, setSalesByChannel] = useState<Record<string, SalesData>>({});
  const [dailySales, setDailySales] = useState<DailySales>({});
  const [loading, setLoading] = useState(true);
  const [filtroCumplimiento, setFiltroCumplimiento] = useState<string[]>([]);

  // Helper to fetch all rows with pagination (bypasses 1000-row limit)
  async function fetchAll<T>(
    tableName: string,
    select: string,
    filters: (q: any) => any,
    pageSize = 1000
  ): Promise<T[]> {
    let allData: T[] = [];
    let from = 0;
    let hasMore = true;
    while (hasMore) {
      const query = filters((supabase.from as any)(tableName).select(select));
      const { data, error } = await query.range(from, from + pageSize - 1);
      if (error || !data || data.length === 0) { hasMore = false; break; }
      allData = allData.concat(data as T[]);
      if (data.length < pageSize) hasMore = false;
      from += pageSize;
    }
    return allData;
  }

  useEffect(() => {
    const load = async () => {
      setLoading(true);

      const startDate = `${anio}-${String(mes).padStart(2, "0")}-01`;
      const endMonth = mes === 12 ? 1 : mes + 1;
      const endYear = mes === 12 ? anio + 1 : anio;
      const endDate = `${endYear}-${String(endMonth).padStart(2, "0")}-01`;

      // End date for daily RPC: last day of the month (inclusive)
      const lastDay = daysInMonth(anio, mes);
      const dailyEndDate = `${anio}-${String(mes).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;

      // Rol tienda: solo se piden su meta y su venta; nada de otras tiendas, canales ni total de la compañía.
      if (tienda) {
        const [cfgsTienda, kpisTienda, diasTienda] = await Promise.all([
          supabase
            .from("presupuestos_config")
            .select("nombre_identificador, monto, tipo")
            .eq("anio", anio)
            .eq("mes", mes)
            .eq("tipo", "tienda")
            .eq("nombre_identificador", tienda.nombre)
            .then(r => r.data || []),
          supabase.rpc("reporte_kpis_por_rango" as any, { p_desde: startDate, p_hasta: dailyEndDate, p_location_id: tienda.id } as any)
            .then(r => ((r.data as any[]) || [])),
          supabase.rpc("reporte_ventas_diarias", { p_desde: startDate, p_hasta: dailyEndDate, p_canal: null, p_location_id: tienda.id, p_zona: null })
            .then(r => ((r.data as any[]) || [])),
        ]);
        const diasPropios: DailySales = {};
        diasTienda.forEach((r) => {
          if (!r?.dia) return;
          diasPropios[r.dia] = { ventaNeta: Number(r.ingresos_netos || 0), pedidos: Number(r.ordenes || 0), unidades: Number(r.unidades || 0) };
        });
        setConfigs(cfgsTienda as ConfigRow[]);
        setLocations([]);
        setSalesByStore({
          [tienda.nombre]: {
            ventaNeta: Number(kpisTienda[0]?.ingresos_netos || 0),
            pedidos: Number(kpisTienda[0]?.total_pedidos || 0),
            unidades: Number(kpisTienda[0]?.unidades_vendidas || 0),
          },
        });
        setSalesByChannel({});
        setDailySales(diasPropios);
        setLoading(false);
        return;
      }

      // Parallel fetches
      const [cfgs, orders, locs, globalKpis, dailyRpc, channelRpc] = await Promise.all([
        supabase
          .from("presupuestos_config")
          .select("nombre_identificador, monto, tipo")
          .eq("anio", anio)
          .eq("mes", mes)
          .then(r => r.data || []),
        fetchAll<any>(
          "orders",
          "shopify_order_id, location_id, total_price, source_name, created_at, financial_status",
          (q: any) => q.gte("created_at", startDate).lt("created_at", endDate).in("financial_status", ["paid", "partially_refunded", "partially_paid"])
        ),
        supabase
          .from("locations")
          .select("location_id, name, zona")
          .eq("is_active", true)
          .then(r => r.data || []),
        supabase.rpc("reporte_kpis_por_rango", {
          p_desde: startDate,
          p_hasta: endDate,
        }).then(r => r.data || []),
        supabase.rpc("reporte_ventas_diarias", {
          p_desde: startDate,
          p_hasta: dailyEndDate,
          p_canal: null,
          p_location_id: null,
          p_zona: null,
        }).then(r => r.data || []),
        supabase.rpc("reporte_ventas_por_canal", {
          p_desde: startDate,
          p_hasta: dailyEndDate,
        }).then(r => r.data || []),
      ]);

      setConfigs(cfgs);
      setLocations(locs);

      // Correct global net revenue from RPC (same calculation as Executive Dashboard)
      const correctVentaNeta = Number(globalKpis[0]?.ingresos_netos || 0);
      const correctUnidades = Number(globalKpis[0]?.unidades_vendidas || 0);
      const correctPedidos = Number(globalKpis[0]?.total_pedidos || 0);

      // Build location map
      const locMap: Record<string, string> = {};
      const locZonaMap: Record<string, string> = {};
      locs.forEach((l: any) => {
        locMap[l.location_id] = l.name;
        locZonaMap[l.location_id] = l.zona || "Sin Zona";
      });

      // Aggregate using total_price for PROPORTIONS only
      const byStoreRaw: Record<string, { tp: number; pedidos: number }> = {};
      const byChannelRaw: Record<string, { tp: number; pedidos: number }> = {};
      const byDayRaw: Record<string, { tp: number; pedidos: number }> = {};
      let totalTP = 0;

      orders.forEach((o: any) => {
        const tp = Number(o.total_price || 0);
        totalTP += tp;
        const storeName = locMap[o.location_id] || o.location_id;

        // By store
        if (!byStoreRaw[storeName]) byStoreRaw[storeName] = { tp: 0, pedidos: 0 };
        byStoreRaw[storeName].tp += tp;
        byStoreRaw[storeName].pedidos += 1;

        // By channel
        let channel = "POS";
        if (o.source_name === "shopify_draft_order") {
          channel = "Personal Shopper";
        } else if (o.location_id === "71474315479" || o.source_name !== "pos") {
          channel = "Tienda Online";
        }
        if (!byChannelRaw[channel]) byChannelRaw[channel] = { tp: 0, pedidos: 0 };
        byChannelRaw[channel].tp += tp;
        byChannelRaw[channel].pedidos += 1;

        // By day — convert UTC timestamp to Colombia local date (UTC-5)
        let day = "";
        if (o.created_at) {
          const utc = new Date(o.created_at);
          const col = new Date(utc.getTime() - 5 * 60 * 60 * 1000);
          day = `${col.getUTCFullYear()}-${String(col.getUTCMonth() + 1).padStart(2, "0")}-${String(col.getUTCDate()).padStart(2, "0")}`;
        }
        if (day) {
          if (!byDayRaw[day]) byDayRaw[day] = { tp: 0, pedidos: 0 };
          byDayRaw[day].tp += tp;
          byDayRaw[day].pedidos += 1;
        }
      });

      // Scale proportionally to match the correct RPC-based total
      const scaleFactor = totalTP > 0 ? correctVentaNeta / totalTP : 0;
      const unitsScaleFactor = totalTP > 0 ? correctUnidades / orders.length : 0;

      const byStore: Record<string, SalesData> = {};
      for (const [name, raw] of Object.entries(byStoreRaw)) {
        byStore[name] = {
          ventaNeta: raw.tp * scaleFactor,
          pedidos: raw.pedidos,
          unidades: Math.round(raw.pedidos * unitsScaleFactor),
        };
      }

      // Channel data: use RPC (source of truth) instead of scaleFactor
      const byChannel: Record<string, SalesData> = {};
      (channelRpc as any[]).forEach((r: any) => {
        if (!r?.canal) return;
        byChannel[r.canal] = {
          ventaNeta: Number(r.ingresos_netos || 0),
          pedidos: Number(r.ordenes || 0),
          unidades: Number(r.unidades || 0),
        };
      });

      // Daily series: from RPC reporte_ventas_diarias (source of truth, no scaleFactor, no proration).
      const byDay: DailySales = {};
      (dailyRpc as any[]).forEach((r) => {
        if (!r?.dia) return;
        byDay[r.dia] = {
          ventaNeta: Number(r.ingresos_netos || 0),
          pedidos: Number(r.ordenes || 0),
          unidades: Number(r.unidades || 0),
        };
      });

      setSalesByStore(byStore);
      setSalesByChannel(byChannel);
      setDailySales(byDay);
      setLoading(false);
    };
    load();
  }, [anio, mes, tienda?.id, tienda?.nombre]);

  // ── Computed ──
  const storeConfigs = configs.filter(c => c.tipo === "tienda");
  const channelConfigs = configs.filter(c => c.tipo === "canal");
  const totalBudgetCanales = channelConfigs.reduce((s, c) => s + Number(c.monto), 0);
  const totalBudgetTiendas = storeConfigs.reduce((s, c) => s + Number(c.monto), 0);
  // Meta global = tiendas + canales (Personal Shopper, Tienda Online, etc.).
  // Se excluyen presupuestos de tipo "vendedor" (metas individuales, no del negocio).
  const totalBudget = totalBudgetTiendas + totalBudgetCanales;
  const totalVentaNeta = Object.values(salesByStore).reduce((s, v) => s + v.ventaNeta, 0);
  const totalPedidos = Object.values(salesByStore).reduce((s, v) => s + v.pedidos, 0);
  const totalUnidades = Object.values(salesByStore).reduce((s, v) => s + v.unidades, 0);
  const globalPct = totalBudget > 0 ? (totalVentaNeta / totalBudget) * 100 : 0;
  const ticketPromedio = totalPedidos > 0 ? totalVentaNeta / totalPedidos : 0;
  const totalVentaCanales = Object.entries(salesByChannel)
    .filter(([ch]) => ch !== "POS")
    .reduce((s, [, v]) => s + v.ventaNeta, 0);

  // Cumplimiento a la fecha: presupuesto prorrateado
  const numDaysInMonth = daysInMonth(anio, mes);
  const todayRef = new Date();
  const isCurrentMonthRef = todayRef.getFullYear() === anio && todayRef.getMonth() + 1 === mes;
  const daysElapsed = isCurrentMonthRef ? todayRef.getDate() : numDaysInMonth;
  const budgetToDate = totalBudget > 0 ? (totalBudget / numDaysInMonth) * daysElapsed : 0;
  const pctToDate = budgetToDate > 0 ? (totalVentaNeta / budgetToDate) * 100 : 0;

  // Total Tiendas aggregation
  const totalVentaTiendas = storeConfigs.reduce((s, c) => s + (salesByStore[c.nombre_identificador]?.ventaNeta || 0), 0);
  const totalPedidosTiendas = storeConfigs.reduce((s, c) => s + (salesByStore[c.nombre_identificador]?.pedidos || 0), 0);
  const totalUnidadesTiendas = storeConfigs.reduce((s, c) => s + (salesByStore[c.nombre_identificador]?.unidades || 0), 0);

  // Daily chart data
  const numDays = daysInMonth(anio, mes);
  const dailyTarget = totalBudget > 0 ? totalBudget / numDays : 0;

  const dailyData = useMemo(() => {
    const result = [];
    for (let d = 1; d <= numDays; d++) {
      const dateStr = `${anio}-${String(mes).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const data = dailySales[dateStr] || { ventaNeta: 0, pedidos: 0, unidades: 0 };
      const pct = dailyTarget > 0 ? (data.ventaNeta / dailyTarget) * 100 : 0;
      result.push({ day: d, dateStr, ...data, pct });
    }
    return result;
  }, [dailySales, numDays, dailyTarget, anio, mes]);

  // Hierarchical table rows
  const tableRows = useMemo(() => {
    const rows: Array<{
      level: "group" | "subgroup" | "item" | "total-tiendas";
      label: string;
      budget: number;
      ventaNeta: number;
      pct: number;
      pctGeneral: number;
      pctToDate: number;
      budgetToDate: number;
      unidades: number;
      ticket: number;
    }> = [];

    const calcPctGeneral = (venta: number) => totalVentaNeta > 0 ? (venta / totalVentaNeta) * 100 : 0;
    const calcBudgetToDate = (budget: number) => budget > 0 ? (budget / numDaysInMonth) * daysElapsed : 0;
    const calcPctToDate = (budget: number, venta: number) => {
      const bToDate = calcBudgetToDate(budget);
      return bToDate > 0 ? (venta / bToDate) * 100 : 0;
    };

    // ── Digital ──
    const digitalVenta = channelConfigs.reduce((s, c) => {
      const ch = salesByChannel[c.nombre_identificador];
      return s + (ch?.ventaNeta || 0);
    }, 0);
    const digitalPedidos = channelConfigs.reduce((s, c) => {
      const ch = salesByChannel[c.nombre_identificador];
      return s + (ch?.pedidos || 0);
    }, 0);
    const digitalUnidades = channelConfigs.reduce((s, c) => {
      const ch = salesByChannel[c.nombre_identificador];
      return s + (ch?.unidades || 0);
    }, 0);

    rows.push({
      level: "group",
      label: "🌐 Canales Digitales",
      budget: totalBudgetCanales,
      ventaNeta: digitalVenta,
      pct: totalBudgetCanales > 0 ? (digitalVenta / totalBudgetCanales) * 100 : 0,
      pctGeneral: calcPctGeneral(digitalVenta),
      pctToDate: calcPctToDate(totalBudgetCanales, digitalVenta),
      budgetToDate: calcBudgetToDate(totalBudgetCanales),
      unidades: digitalUnidades,
      ticket: digitalPedidos > 0 ? digitalVenta / digitalPedidos : 0,
    });

    channelConfigs.forEach((c) => {
      const ch = salesByChannel[c.nombre_identificador] || { ventaNeta: 0, pedidos: 0, unidades: 0 };
      rows.push({
        level: "item",
        label: c.nombre_identificador,
        budget: Number(c.monto),
        ventaNeta: ch.ventaNeta,
        pct: Number(c.monto) > 0 ? (ch.ventaNeta / Number(c.monto)) * 100 : 0,
        pctGeneral: calcPctGeneral(ch.ventaNeta),
        pctToDate: calcPctToDate(Number(c.monto), ch.ventaNeta),
        budgetToDate: calcBudgetToDate(Number(c.monto)),
        unidades: ch.unidades,
        ticket: ch.pedidos > 0 ? ch.ventaNeta / ch.pedidos : 0,
      });
    });

    // ── Total Tiendas ──
    rows.push({
      level: "total-tiendas",
      label: "🏪 TOTAL TIENDAS",
      budget: totalBudgetTiendas,
      ventaNeta: totalVentaTiendas,
      pct: totalBudgetTiendas > 0 ? (totalVentaTiendas / totalBudgetTiendas) * 100 : 0,
      pctGeneral: calcPctGeneral(totalVentaTiendas),
      pctToDate: calcPctToDate(totalBudgetTiendas, totalVentaTiendas),
      budgetToDate: calcBudgetToDate(totalBudgetTiendas),
      unidades: totalUnidadesTiendas,
      ticket: totalPedidosTiendas > 0 ? totalVentaTiendas / totalPedidosTiendas : 0,
    });

    // ── Tiendas by Zona ──
    const zonaGroups: Record<string, { stores: ConfigRow[]; zona: string }> = {};
    storeConfigs.forEach((c) => {
      const loc = locations.find(l => l.name === c.nombre_identificador);
      const zona = loc?.zona || "Sin Zona";
      if (!zonaGroups[zona]) zonaGroups[zona] = { stores: [], zona };
      zonaGroups[zona].stores.push(c);
    });

    Object.entries(zonaGroups)
      .sort(([a], [b]) => a.localeCompare(b))
      .forEach(([zona, { stores }]) => {
        const zonaVenta = stores.reduce((s, c) => s + (salesByStore[c.nombre_identificador]?.ventaNeta || 0), 0);
        const zonaBudget = stores.reduce((s, c) => s + Number(c.monto), 0);
        const zonaPedidos = stores.reduce((s, c) => s + (salesByStore[c.nombre_identificador]?.pedidos || 0), 0);
        const zonaUnidades = stores.reduce((s, c) => s + (salesByStore[c.nombre_identificador]?.unidades || 0), 0);

        rows.push({
          level: "subgroup",
          label: `📍 ${zona.toUpperCase()}`,
          budget: zonaBudget,
          ventaNeta: zonaVenta,
          pct: zonaBudget > 0 ? (zonaVenta / zonaBudget) * 100 : 0,
          pctGeneral: calcPctGeneral(zonaVenta),
          pctToDate: calcPctToDate(zonaBudget, zonaVenta),
          budgetToDate: calcBudgetToDate(zonaBudget),
          unidades: zonaUnidades,
          ticket: zonaPedidos > 0 ? zonaVenta / zonaPedidos : 0,
        });

        stores
          .sort((a, b) => a.nombre_identificador.localeCompare(b.nombre_identificador))
          .forEach((c) => {
            const st = salesByStore[c.nombre_identificador] || { ventaNeta: 0, pedidos: 0, unidades: 0 };
            rows.push({
              level: "item",
              label: c.nombre_identificador,
              budget: Number(c.monto),
              ventaNeta: st.ventaNeta,
              pct: Number(c.monto) > 0 ? (st.ventaNeta / Number(c.monto)) * 100 : 0,
              pctGeneral: calcPctGeneral(st.ventaNeta),
              pctToDate: calcPctToDate(Number(c.monto), st.ventaNeta),
              budgetToDate: calcBudgetToDate(Number(c.monto)),
              unidades: st.unidades,
              ticket: st.pedidos > 0 ? st.ventaNeta / st.pedidos : 0,
            });
          });
      });

    return rows;
  }, [configs, salesByStore, salesByChannel, locations, storeConfigs, channelConfigs, totalBudgetCanales, totalBudgetTiendas, totalVentaTiendas, totalPedidosTiendas, totalUnidadesTiendas, totalVentaNeta, numDaysInMonth, daysElapsed]);

  // Filter rows based on cumplimiento status
  const filteredRows = useMemo(() => {
    if (filtroCumplimiento.length === 0) return tableRows;
    return tableRows.filter(row => {
      if (row.level !== "item") return true; // always show group/subgroup headers
      const label = getCumplimientoLabel(row.pct);
      return filtroCumplimiento.includes(label);
    });
  }, [tableRows, filtroCumplimiento]);

  // Today index for daily chart
  const today = new Date();
  const isCurrentMonth = today.getFullYear() === anio && today.getMonth() + 1 === mes;
  const currentDay = isCurrentMonth ? today.getDate() : numDays;

  // Max daily value for chart scaling
  const maxDailyValue = Math.max(dailyTarget, ...dailyData.map(d => d.ventaNeta), 1);

  if (loading) {
    return <div className="text-center py-12 text-muted-foreground text-sm">Cargando cumplimiento...</div>;
  }

  if (configs.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Target className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">No hay presupuestos configurados para {MONTHS[mes - 1]} {anio}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Period Selector & Filters */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Calendar className="h-5 w-5 text-muted-foreground" />
            <Select value={anio.toString()} onValueChange={(v) => setAnio(Number(v))}>
              <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
              <SelectContent>
                {YEARS.map(y => <SelectItem key={y} value={y.toString()}>{y}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={mes.toString()} onValueChange={(v) => setMes(Number(v))}>
              <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
              <SelectContent>
                {MONTHS.map((m, i) => <SelectItem key={i} value={(i + 1).toString()}>{m}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          {!tienda && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={() => exportCumplimientoXLS(
                filteredRows,
                {
                  label: "TOTAL COMPAÑÍA",
                  budget: totalBudget,
                  ventaNeta: totalVentaNeta,
                  pct: globalPct,
                  pctToDate,
                  budgetToDate,
                  unidades: totalUnidades,
                  ticket: ticketPromedio,
                },
                MONTHS[mes - 1],
                anio
              )}
            >
              <FileSpreadsheet className="h-4 w-4" />
              Generar Excel
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={() => exportCumplimientoPDF(
                "cumplimiento-dashboard-content",
                MONTHS[mes - 1],
                anio
              )}
            >
              <FileDown className="h-4 w-4" />
              Generar PDF
            </Button>
          </div>
          )}
        </div>
        {!tienda && (
        <div className="flex items-center gap-3">
          <MultiSelectFilter
            label="Estado cumplimiento"
            options={CUMPLIMIENTO_OPCIONES}
            selected={filtroCumplimiento}
            onChange={setFiltroCumplimiento}
          />
        </div>
        )}
      </div>

      <div id="cumplimiento-dashboard-content" className="space-y-6 bg-background">
      {/* ── Master KPI ── */}
      <div data-pdf-section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Cumplimiento Mes */}
        <Card className="min-w-0 overflow-hidden">
          <CardContent className="py-6">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                <span className="font-semibold text-foreground">Cumplimiento Mes</span>
                <FlagTriangleRight className="h-4 w-4 text-muted-foreground" />
              </div>
              <span className={`text-3xl font-bold ${pctColor(globalPct)}`}>{globalPct.toFixed(1)}%</span>
            </div>
            <div className="relative mt-6 min-w-0">
              <Progress
                value={Math.min(globalPct, 100)}
                className="h-3"
                indicatorClassName={pctBg(globalPct)}
              />
              {(() => {
                const expectedPct = (daysElapsed / numDaysInMonth) * 100;
                const diff = globalPct - expectedPct;
                const PaceIcon = diff >= 10 ? Rocket : diff >= 0 ? Rabbit : Turtle;
                const paceColor = diff >= 10 ? "text-[hsl(var(--success))]" : diff >= 0 ? "text-[hsl(var(--warning))]" : "text-[hsl(var(--danger))]";
                const paceLabel = diff >= 0 ? `+${diff.toFixed(1)}%` : `${diff.toFixed(1)}%`;
                const position = Math.min(Math.max(globalPct, 8), 92);
                return (
                  <div className="absolute flex flex-col items-center" style={{ left: `${position}%`, bottom: '100%', transform: 'translateX(-50%)' }}>
                    <PaceIcon className={`h-5 w-5 ${paceColor}`} />
                    <span className={`text-[9px] font-bold ${paceColor}`}>{paceLabel}</span>
                  </div>
                );
              })()}
            </div>
            <div className="flex justify-between mt-2 text-xs text-muted-foreground">
              <span>Venta Neta: <span className="sm:hidden">{fmtCOPCompact(totalVentaNeta)}</span><span className="hidden sm:inline">{fmtCOPCompact(totalVentaNeta)}</span></span>
              <span>Meta: <span className="sm:hidden">{fmtCOPCompact(totalBudget)}</span><span className="hidden sm:inline">{fmtCOPCompact(totalBudget)}</span></span>
            </div>
          </CardContent>
        </Card>

        {/* Cumplimiento a la Fecha */}
        <Card className="min-w-0 overflow-hidden">
          <CardContent className="py-6">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                <span className="font-semibold text-foreground">Cumplimiento a la Fecha</span>
              </div>
              <span className={`text-3xl font-bold ${pctColor(pctToDate)}`}>{pctToDate.toFixed(1)}%</span>
            </div>
            <Progress
              value={Math.min(pctToDate, 100)}
              className="h-3"
              indicatorClassName={pctBg(pctToDate)}
            />
            <div className="flex justify-between mt-2 text-xs text-muted-foreground">
              <span>Venta: <span className="sm:hidden">{fmtCOPCompact(totalVentaNeta)}</span><span className="hidden sm:inline">{fmtCOPCompact(totalVentaNeta)}</span></span>
              <span>Meta día {daysElapsed}: <span className="sm:hidden">{fmtCOPCompact(budgetToDate)}</span><span className="hidden sm:inline">{fmtCOPCompact(budgetToDate)}</span></span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Secondary KPIs */}
      <div data-pdf-section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="min-w-0 overflow-hidden">
          <CardContent className="py-4 text-center min-w-0">
            <p className="text-xs text-muted-foreground mb-1">Unidades Vendidas</p>
            <p className="text-xl font-bold text-foreground">{totalUnidades.toLocaleString("es-CO")}</p>
          </CardContent>
        </Card>
        <Card className="min-w-0 overflow-hidden">
          <CardContent className="py-4 text-center min-w-0">
            <p className="text-xs text-muted-foreground mb-1">Ticket Promedio</p>
            <p className="text-xl font-bold text-foreground whitespace-normal break-words tabular-nums">
              <span className="sm:hidden">{fmtCOPCompact(ticketPromedio)}</span>
              <span className="hidden sm:inline">{fmtCOPCompact(ticketPromedio)}</span>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* ── Daily Gamified History ── */}
      <Card data-pdf-section className="min-w-0 overflow-hidden">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Target className="h-4 w-4" /> Historial Diario
            </CardTitle>
            {(() => {
              const daysWithSales = dailyData.slice(0, currentDay).filter(d => d.ventaNeta > 0);
              const avgPct = daysWithSales.length > 0 ? daysWithSales.reduce((s, d) => s + d.pct, 0) / daysWithSales.length : 0;
              return (
                <span className={`text-sm font-bold ${pctColor(avgPct)}`}>
                  Promedio diario: {avgPct.toFixed(1)}%
                </span>
              );
            })()}
          </div>
          <p className="text-xs text-muted-foreground">
            Objetivo diario: {fmtCOP(dailyTarget)}
          </p>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-[2px] h-40 min-w-0">
            {dailyData.slice(0, currentDay).map((d) => {
              const heightPct = maxDailyValue > 0 ? (d.ventaNeta / maxDailyValue) * 100 : 0;
              const level = getCumplimientoLevel(d.pct);
              const barColor = level === "sobrecumple"
                ? "bg-blue-500"
                : level === "si-cumple-verde"
                ? "bg-green-500"
                : level === "si-cumple-amarillo"
                ? "bg-yellow-500"
                : level === "cumplimiento-regular"
                ? "bg-orange-500"
                : level === "no-cumple"
                ? "bg-red-500"
                : "bg-red-800";
              return (
                <div
                  key={d.day}
                  className="group relative flex-1 min-w-0 flex flex-col items-center justify-end h-full"
                >
                  <div
                    className={`w-full rounded-t-sm ${barColor} transition-all min-h-[2px]`}
                    style={{ height: `${Math.max(heightPct, 1.5)}%` }}
                  />
                  <div className="absolute bottom-full mb-1 hidden group-hover:block z-10 bg-popover border border-border rounded-md px-2 py-1 shadow-md whitespace-nowrap">
                    <p className="text-[10px] font-semibold text-foreground">{d.day} {MONTHS[mes - 1]}</p>
                    <p className="text-[10px] text-muted-foreground">Venta: {fmtCOP(d.ventaNeta)}</p>
                    <p className={`text-[10px] font-bold ${pctColor(d.pct)}`}>{d.pct.toFixed(0)}%</p>
                  </div>
                </div>
              );
            })}
          </div>
          {/* Day legend below */}
          <div className="flex gap-[2px] mt-1 min-w-0">
            {dailyData.slice(0, currentDay).map((d) => (
              <div key={d.day} className="flex-1 min-w-0 text-center">
                <span
                  className={`text-[8px] text-muted-foreground ${
                    d.day % 5 === 0 || d.day === 1 ? "" : "hidden sm:inline"
                  }`}
                >
                  {d.day}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ── Hierarchical Compliance Table ── */}
      <Card data-pdf-section className="min-w-0 overflow-hidden">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Store className="h-4 w-4" /> Tabla de Cumplimiento
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <Table className="min-w-[640px]">
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="font-semibold sticky left-0 z-20 bg-muted/70 backdrop-blur min-w-[140px] max-w-[200px]">Canal / Tienda</TableHead>
                <TableHead className="text-right font-semibold min-w-[90px]">Presupuesto</TableHead>
                <TableHead className="text-right font-semibold min-w-[90px]">Venta Neta</TableHead>
                <TableHead className="text-right font-semibold min-w-[90px]">Cumpl. General %</TableHead>
                <TableHead className="text-right font-semibold min-w-[80px]">% a la Fecha</TableHead>
                <TableHead className="text-right font-semibold min-w-[60px]">Uds.</TableHead>
                <TableHead className="text-right font-semibold min-w-[90px]">Ticket Prom.</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {/* Grand total row */}
              {!tienda && (
              <TableRow className="bg-primary/5 font-bold border-b-2 border-primary/20">
                <TableCell className="font-bold text-foreground sticky left-0 z-10 bg-primary/10 min-w-[140px] max-w-[200px] whitespace-normal break-words">🏆 VENTA DIRECTA</TableCell>
                <TableCell className="text-right font-bold">{fmtCOP(totalBudget)}</TableCell>
                <TableCell className="text-right font-bold">{fmtCOP(totalVentaNeta)}</TableCell>
                <TableCell className="text-right">
                  <Badge className={`text-xs font-bold border ${pctBadgeClass(globalPct)}`}>
                    {globalPct.toFixed(1)}%
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Badge className={`text-xs font-bold border ${pctBadgeClass(pctToDate)}`}>
                    {pctToDate.toFixed(1)}%
                  </Badge>
                </TableCell>
                <TableCell className="text-right font-bold">{totalUnidades.toLocaleString("es-CO")}</TableCell>
                <TableCell className="text-right font-bold">{fmtCOP(ticketPromedio)}</TableCell>
              </TableRow>
              )}

              {(tienda ? filteredRows.filter((row) => row.level === "item") : filteredRows).map((row, idx) => {
                const isGroup = row.level === "group";
                const isSubgroup = row.level === "subgroup";
                const isItem = row.level === "item";
                const isTotalTiendas = row.level === "total-tiendas";
                const zebraClass = isItem && idx % 2 === 0 ? "bg-muted/20" : "";
                const isPctCritico = getCumplimientoLevel(row.pct) === "no-cumple-critico";
                const isPctToDateCritico = getCumplimientoLevel(row.pctToDate) === "no-cumple-critico";

                return (
                  <TableRow
                    key={`${row.label}-${idx}`}
                    className={`
                      ${isGroup ? "bg-muted/40 font-semibold border-t-2 border-border" : ""}
                      ${isTotalTiendas ? "bg-accent/10 font-bold border-t-2 border-border" : ""}
                      ${isSubgroup ? "bg-muted/30 font-bold uppercase tracking-wide border-t border-border" : ""}
                      ${zebraClass}
                    `}
                  >
                    <TableCell className={`sticky left-0 z-10 min-w-[140px] max-w-[200px] whitespace-normal break-words
                      ${isGroup ? "font-semibold text-foreground bg-muted/40" : ""}
                      ${isTotalTiendas ? "font-bold text-foreground bg-accent/10" : ""}
                      ${isSubgroup ? "font-bold uppercase tracking-wide text-foreground pl-6 bg-muted/30" : ""}
                      ${isItem ? "pl-10 text-sm text-muted-foreground " + (idx % 2 === 0 ? "bg-muted/20" : "bg-background") : ""}
                    `}>
                      <span className="flex items-center gap-1">
                        {(row.level === "item" || row.level === "subgroup" || row.level === "total-tiendas") && row.pctToDate < 100 && (
                          <Turtle className="h-3.5 w-3.5 text-[hsl(var(--danger))] shrink-0" />
                        )}
                        {(row.level === "item" || row.level === "subgroup" || row.level === "total-tiendas") && row.pctToDate >= 100 && (
                          <Rocket className="h-3.5 w-3.5 text-[hsl(var(--success))] shrink-0" />
                        )}
                        {row.label}
                      </span>
                    </TableCell>
                    <TableCell className="text-right text-sm">{fmtCOP(row.budget)}</TableCell>
                    <TableCell className="text-right text-sm">{fmtCOP(row.ventaNeta)}</TableCell>
                    <TableCell className="text-right">
                      <Badge className={`text-xs border ${pctBadgeClass(row.pct)}`}>
                        {isPctCritico && <Skull className="h-3 w-3 mr-0.5" />}
                        {row.pct.toFixed(1)}%
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge className={`text-xs border ${pctBadgeClass(row.pctToDate)}`}>
                        {isPctToDateCritico && <Skull className="h-3 w-3 mr-0.5" />}
                        {row.pctToDate.toFixed(1)}%
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right text-sm">{row.unidades.toLocaleString("es-CO")}</TableCell>
                    <TableCell className="text-right text-sm">{fmtCOP(row.ticket)}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      </div>
    </div>
  );
}
