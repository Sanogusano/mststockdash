import { ProductSkuBreakdown } from "@/components/dashboard/ProductSkuBreakdown";
import { useSoloLectura } from "@/hooks/useSoloLectura";
import { isValidDays } from "@/lib/validation";
import { Fragment, useState, useEffect, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { TimeFilter, THIS_MONTH_SENTINEL, resolveDays, buildRpcDateParams, getDateRange, getPresetLabel, CUSTOM_SENTINEL } from "@/components/dashboard/TimeFilter";
import { LoadingState, EmptyState } from "@/components/dashboard/LoadingState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Download, FileText, Search, ArrowLeft, Store, Globe, Pause, Tag, Clock, Truck } from "lucide-react";
import { CollectionBadge } from "@/components/dashboard/CollectionBadge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { exportDesempenoPDF } from "@/lib/desempeno-pdf-export";
import { EtiquetaCosto } from "@/components/dashboard/EtiquetaCosto";
import { CostosComerciales, sumarCostos, margenComercial, fmtMargenComercial, fmtMillonesCosto, colorMargenComercial } from "@/lib/costos-comerciales";
import { exportToCSV } from "@/lib/csv-export";
import { ProductImageThumb } from "@/components/dashboard/ProductImageThumb";
import { ProductDetailDrawer } from "@/components/dashboard/ProductDetailDrawer";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { toast } from "sonner";


interface ProductRow extends CostosComerciales {
  foto: string;
  producto: string;
  sku: string;
  categoria: string;
  und_tiendas: number;
  und_outlets: number;
  und_digital: number;
  und_total: number;
  pct_full_price: number;
  pct_rebajas: number;
  pct_descuento: number;
  clasificacion: string;
  coleccion: string;
  stock_venta_directa: number;
  stock_tiendas: number;
  stock_online: number;
  stock_standby: number;
  stock_mayoristas: number;
  semanas_vida: number;
  primera_venta: string;
  venta_neta: number;
}

// The ranking groups products sold in more than one size under this placeholder SKU.
const VARIAS_TALLAS = "Varias Tallas";

const CANAL_OPTIONS = [
  { value: "all", label: "Todos los Canales" },
  { value: "tiendas", label: "Tiendas de Línea" },
  { value: "outlets", label: "Outlets" },
  { value: "digital", label: "Digital" },
];

const SEMANA_VIDA_OPTIONS = [
  { value: "all", label: "Todas" },
  { value: "nuevos", label: "Nuevos · 1 a 8 semanas" },
  { value: "en-ventana", label: "En ventana · 9 a 17 semanas" },
  { value: "fuera-ventana", label: "Fuera de ventana · más de 17" },
];

const MEZCLA_TOGGLE_OPTIONS = [
  { value: "all", label: "Todas", color: null as string | null },
  { value: "Full Price", label: "Full Price", color: "bg-emerald-500" },
  { value: "Rebajas", label: "Rebajas", color: "bg-blue-500" },
  { value: "Promo", label: "Promo", color: "bg-orange-500" },
];

function MezclaToggle({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-1 min-h-10">
      {MEZCLA_TOGGLE_OPTIONS.map((opt) => {
        const active = value === opt.value;
        const activeClass =
          opt.value === "all"
            ? "bg-foreground text-background border-foreground"
            : `${opt.color} text-white border-transparent`;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={cn(
              "h-10 px-3 rounded-md border text-xs font-medium transition-colors flex items-center gap-1.5",
              active ? activeClass : "bg-background text-muted-foreground border-border hover:bg-muted/50"
            )}
          >
            {opt.value !== "all" && opt.color && (
              <span
                className={cn(
                  "w-2 h-2 rounded-full",
                  active ? "bg-white/80" : opt.color
                )}
              />
            )}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function cleanClasificacion(c: string) {
  return (c || "").replace(/[🏆🏷️🧲]/g, "").trim();
}

function PriceTypeBars({ fp, reb, promo }: { fp: number; reb: number; promo: number }) {
  return (
    <div className="flex flex-col gap-1 min-w-[140px]">
      <div className="flex items-center gap-1.5">
        <div className="w-[60px] h-2 rounded-full bg-muted/40 overflow-hidden">
          <div className="h-full rounded-full bg-emerald-500" style={{ width: `${fp}%` }} />
        </div>
        <span className="text-[10px] font-medium text-emerald-600 w-[36px] text-right">{fp}%</span>
      </div>
      <div className="flex items-center gap-1.5">
        <div className="w-[60px] h-2 rounded-full bg-muted/40 overflow-hidden">
          <div className="h-full rounded-full bg-blue-500" style={{ width: `${reb}%` }} />
        </div>
        <span className="text-[10px] font-medium text-blue-500 w-[36px] text-right">{reb}%</span>
      </div>
      <div className="flex items-center gap-1.5">
        <div className="w-[60px] h-2 rounded-full bg-muted/40 overflow-hidden">
          <div className="h-full rounded-full bg-orange-500" style={{ width: `${promo}%` }} />
        </div>
        <span className="text-[10px] font-medium text-orange-500 w-[36px] text-right">{promo}%</span>
      </div>
    </div>
  );
}

const SEMANAS_VENTANA = 17;

function getLifetimeInfo(semanas: number | null, primeraVenta: string | null) {
  const over = semanas != null && semanas > SEMANAS_VENTANA;
  const colorBar = over ? "bg-rose-500" : (semanas ?? 0) >= 9 ? "bg-amber-500" : "bg-emerald-500";
  const colorText = over ? "text-rose-500" : (semanas ?? 0) >= 9 ? "text-amber-500" : "text-emerald-500";
  const pct = Math.min(100, Math.max(0, ((semanas ?? 0) / SEMANAS_VENTANA) * 100));
  const fechaPrimera = primeraVenta
    ? new Date(primeraVenta).toLocaleDateString("es-CO", { day: "numeric", month: "long" })
    : null;
  const tooltipText =
    semanas == null
      ? "Sin datos de vida"
      : fechaPrimera
      ? `Semana ${semanas.toLocaleString("es-CO")} de ${SEMANAS_VENTANA} · primera venta ${fechaPrimera}`
      : `Semana ${semanas.toLocaleString("es-CO")} de ${SEMANAS_VENTANA}`;
  return { colorBar, colorText, pct, tooltipText, fechaPrimera };
}

export default function DesempenoProductosPage() {
  const soloLectura = useSoloLectura();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialCanal = searchParams.get("canal") || "all";
  const orden = searchParams.get("orden") === "BOTTOM" ? "BOTTOM" : "TOP";
  const daysQP = searchParams.get("days");
  const initialDays = daysQP !== null && isValidDays(Number(daysQP)) ? Number(daysQP) : THIS_MONTH_SENTINEL;
  const locationId = searchParams.get("location") || null;
  const fromQP = searchParams.get("from");
  const toQP = searchParams.get("to");
  const rangeFrom = fromQP ? new Date(`${fromQP}T00:00:00`) : undefined;
  const rangeTo = toQP ? new Date(`${toQP}T00:00:00`) : undefined;

  const days = initialDays;
  const canal = initialCanal;
  const updateParams = (values: Record<string, string | null>) => setSearchParams(prev => {
    const next = new URLSearchParams(prev);
    Object.entries(values).forEach(([key, value]) => value === null ? next.delete(key) : next.set(key, value));
    return next;
  });
  const setDays = (value: number) => updateParams({ days: String(value), from: null, to: null });
  const setCanal = (value: string) => updateParams({ canal: value });
  const [expandedProduct, setExpandedProduct] = useState<string | null>(null);
  const [catFilter, setCatFilter] = useState("all");
  const [categories, setCategories] = useState<string[]>([]);
  const initialSemana = searchParams.get("semana") || "all";
  const initialMezcla = searchParams.get("mezcla") || "all";
  const [semanaFilter, setSemanaFilter] = useState(initialSemana);
  const [mezclaFilter, setMezclaFilter] = useState(initialMezcla);
  const [topN, setTopN] = useState(50);
  const [search, setSearch] = useState("");
  const [data, setData] = useState<ProductRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<{ foto: string; producto: string; product_id: string; categoria: string } | null>(null);
  const [detalleCargando, setDetalleCargando] = useState<string | null>(null);

  // Multi-size products come back with sku "Varias Tallas", so the catalog lookup
  // falls back to the exact product title before telling the user nothing was found.
  const openDetalle = async (row: ProductRow) => {
    if (detalleCargando) return;
    setDetalleCargando(row.producto);
    try {
      let pid: string | null = null;
      if (row.sku && row.sku !== VARIAS_TALLAS) {
        const { data: pc } = await supabase.from("product_catalog").select("product_id").eq("sku", row.sku).not("product_id", "is", null).limit(1).maybeSingle();
        pid = (pc as { product_id: string | null } | null)?.product_id ?? null;
      }
      if (!pid) {
        const { data: pt } = await supabase.from("product_catalog").select("product_id").eq("title", row.producto).not("product_id", "is", null).limit(1).maybeSingle();
        pid = (pt as { product_id: string | null } | null)?.product_id ?? null;
      }
      if (!pid) {
        toast.error("No se encontró el producto en el catálogo");
        return;
      }
      setSelectedProduct({ foto: row.foto, producto: row.producto, product_id: pid, categoria: row.categoria });
    } finally {
      setDetalleCargando(null);
    }
  };

  useEffect(() => {
    let active = true;
    setExpandedProduct(null);
    async function fetch() {
      setLoading(true);
      setError(null);
      const { dias_atras: effectiveDays, p_hasta: hastaParam } = buildRpcDateParams(days, rangeFrom, rangeTo);
      const canalParam = canal === "all" ? null : canal;
      const catParam = catFilter === "all" ? null : catFilter;
      const { data: rows, error: err } = await supabase.rpc("reporte_top_productos_global" as any, {
        dias_atras: effectiveDays,
        p_canal: canalParam,
        p_categoria: catParam,
        p_orden: orden,
        p_limite: topN,
        p_hasta: hastaParam,
        p_desde: fromQP,
        p_location_id: locationId,
      });
      if (!active) return;
      if (err) {
        setError(err.message);
        setData([]);
      } else {
        setData((rows ?? []) as unknown as ProductRow[]);
      }
      setLoading(false);
    }
    fetch();
    return () => { active = false; };
  }, [days, canal, catFilter, orden, topN, locationId, fromQP, toQP]);

  // Sincronizar filtros rápidos con la URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (semanaFilter === "all") params.delete("semana");
    else params.set("semana", semanaFilter);
    if (mezclaFilter === "all") params.delete("mezcla");
    else params.set("mezcla", mezclaFilter);
    navigate({ search: params.toString() }, { replace: true });
  }, [semanaFilter, mezclaFilter]);

  // Lista de líneas del catálogo completo, cargada una sola vez al abrir la página,
  // para que el filtro no dependa de los productos que ya entraron en el Top N.
  useEffect(() => {
    let active = true;
    (async () => {
      const { data: rows, error } = await supabase.rpc("categorias_disponibles", { p_dias: 90 });
      if (!active) return;
      if (!error) {
        // La lista se arma con la categoría limpia (categoria_padre): una sola vez por
        // categoría, sin vacíos y ordenada alfabéticamente.
        setCategories(
          [...new Set(
            ((rows ?? []) as { categoria_padre?: string | null; tiene_venta: boolean }[])
              .filter(r => r.tiene_venta === true)
              .map(r => (r.categoria_padre ?? "").trim())
              .filter(Boolean)
          )].sort()
        );
      }
    })();
    return () => { active = false; };
  }, []);

  // Respaldo si la lista del catálogo no llega: usar las categorías ya cargadas.
  const categoriesFromData = useMemo(() => {
    return [...new Set(data.map(r => r.categoria).filter(Boolean))].sort();
  }, [data]);
  const catOptions = categories.length ? categories : categoriesFromData;

  // Universo filtrado (colección/línea/búsqueda/filtros rápidos), antes del corte de Top N
  const universe = useMemo(() => {
    let result = data;
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(r =>
        r.producto?.toLowerCase().includes(q) || r.categoria?.toLowerCase().includes(q)
      );
    }
    if (semanaFilter !== "all") {
      result = result.filter(r => {
        const s = r.semanas_vida ?? 0;
        if (semanaFilter === "nuevos") return s >= 1 && s <= 8;
        if (semanaFilter === "en-ventana") return s >= 9 && s <= 17;
        if (semanaFilter === "fuera-ventana") return s > 17;
        return true;
      });
    }
    if (mezclaFilter !== "all") {
      result = result.filter(r => {
        const c = cleanClasificacion(r.clasificacion);
        if (mezclaFilter === "Full Price") return c.includes("Full Price");
        if (mezclaFilter === "Rebajas") return c.includes("Rebajas");
        if (mezclaFilter === "Promo") return c.includes("Promo");
        return true;
      });
    }
    return result;
  }, [data, search, semanaFilter, mezclaFilter]);

  const totalUnidadesUniverso = useMemo(
    () => universe.reduce((s, r) => s + (r.und_total ?? 0), 0),
    [universe]
  );

  const totalVentaNetaUniverso = useMemo(
    () => universe.reduce((s, r) => s + (Number(r.venta_neta) || 0), 0),
    [universe]
  );

  const costosUniverso = useMemo(() => sumarCostos(universe), [universe]);
  const ventasCanal = useMemo(() => [
    { label: "Tiendas", value: universe.reduce((s, r) => s + (Number(r.und_tiendas) || 0), 0), Icon: Store, color: "text-emerald-600", bar: "bg-emerald-500" },
    { label: "Outlets", value: universe.reduce((s, r) => s + (Number(r.und_outlets) || 0), 0), Icon: Tag, color: "text-amber-600", bar: "bg-amber-500" },
    { label: "Digital", value: universe.reduce((s, r) => s + (Number(r.und_digital) || 0), 0), Icon: Globe, color: "text-blue-600", bar: "bg-blue-500" },
  ], [universe]);

  // Inventario del universo filtrado (por canal de depósito)
  const inventarioUniverso = useMemo(() => {
    let tiendas = 0, online = 0, standby = 0, mayoristas = 0, total = 0;
    for (const r of universe) {
      tiendas += Number(r.stock_tiendas) || 0;
      online += Number(r.stock_online) || 0;
      standby += Number(r.stock_standby) || 0;
      mayoristas += Number(r.stock_mayoristas) || 0;
      total += Number(r.stock_venta_directa) || 0;
    }
    return { tiendas, online, standby, mayoristas, total };
  }, [universe]);

  const invTotal = inventarioUniverso.tiendas + inventarioUniverso.online + inventarioUniverso.standby + inventarioUniverso.mayoristas;
  const invBlocks = [
    { label: "Tiendas", value: inventarioUniverso.tiendas, Icon: Store, iconClass: "text-emerald-600", barClass: "bg-emerald-500" },
    { label: "Online", value: inventarioUniverso.online, Icon: Globe, iconClass: "text-blue-600", barClass: "bg-blue-500" },
    { label: "Stand By", value: inventarioUniverso.standby, Icon: Pause, iconClass: "text-amber-600", barClass: "bg-amber-500" },
    { label: "Mayoristas", value: inventarioUniverso.mayoristas, Icon: Truck, iconClass: "text-violet-600", barClass: "bg-violet-500" },
  ];

  const filtered = useMemo(() => universe.slice(0, topN), [universe, topN]);

  const handleExportCSV = () => {
    if (!filtered.length) return;
    exportToCSV(
      filtered.map((r, i) => ({
        Posicion: i + 1,
        Producto: r.producto,
        Categoria: r.categoria,
        Coleccion: r.coleccion || "Otros",
        "Uds Tiendas": r.und_tiendas,
        "Uds Outlets": r.und_outlets,
        "Uds Digital": r.und_digital,
        "Total Uds": r.und_total,
        "Full Price %": r.pct_full_price,
        "Rebajas %": r.pct_rebajas,
        "Desc Promo %": r.pct_descuento,
        Clasificacion: cleanClasificacion(r.clasificacion),
        "Semanas Vida": r.semanas_vida ?? "",
        "Primera Venta": r.primera_venta ?? "",
        "Stock Venta Directa": r.stock_venta_directa ?? 0,
        "Stock Tiendas": r.stock_tiendas ?? 0,
        "Stock Online": r.stock_online ?? 0,
        "Stock Stand By": r.stock_standby ?? 0,
        "Stock Mayoristas": r.stock_mayoristas ?? 0,
      })),
      `desempeno_productos_${new Date().toISOString().slice(0, 10)}`
    );
  };

  const [generatingPdf, setGeneratingPdf] = useState(false);
  const handleExportPDF = async () => {
    if (!filtered.length || generatingPdf) return;
    setGeneratingPdf(true);
    try {
      const isCustom = !!rangeFrom;
      const { from, to } = getDateRange(isCustom ? CUSTOM_SENTINEL : days, rangeFrom, rangeTo);
      const fmtD = (d: Date) => d.toLocaleDateString("es-CO", { day: "numeric", month: "short" }).replace(".", "");
      const fechas = `${fmtD(from)} – ${fmtD(to)}`;
      const preset = !isCustom ? getPresetLabel(days) : undefined;
      const periodoLabel = preset ? `${preset} · ${fechas}` : fechas;
      const filtros = [
        `Canal: ${canal === "all" ? "Todos" : CANAL_OPTIONS.find(o => o.value === canal)?.label ?? canal}`,
        `Categoría: ${catFilter === "all" ? "Todas" : catFilter}`,
      ];
      if (semanaFilter !== "all") filtros.push(`Semana: ${SEMANA_VIDA_OPTIONS.find(o => o.value === semanaFilter)?.label ?? semanaFilter}`);
      if (mezclaFilter !== "all") filtros.push(`Mezcla: ${mezclaFilter}`);
      await exportDesempenoPDF({
        rows: filtered.map(r => ({
          ...r,
          stock_tiendas: r.stock_tiendas,
          stock_online: r.stock_online,
          stock_standby: r.stock_standby,
          stock_mayoristas: r.stock_mayoristas,
          coleccion: r.coleccion,
          semanas_vida: r.semanas_vida,
          venta_neta: r.venta_neta ?? null,
        })),
        periodoLabel,
        filtrosLabel: filtros.join(" · "),
        kpis: {
          unidades: totalUnidadesUniverso,
          referencias: universe.length,
          venta_neta: totalVentaNetaUniverso,
          ...costosUniverso,
          und_tiendas: ventasCanal[0].value,
          und_outlets: ventasCanal[1].value,
          und_digital: ventasCanal[2].value,
          inventario_total: inventarioUniverso.total,
          stock_tiendas: inventarioUniverso.tiendas,
          stock_online: inventarioUniverso.online,
          stock_standby: inventarioUniverso.standby,
          stock_mayoristas: inventarioUniverso.mayoristas,
        },
      });
    } catch (e) {
      toast.error(`No se pudo generar el PDF: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setGeneratingPdf(false);
    }
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar />
        <main className="flex-1 min-w-0 flex flex-col">
          <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-4 sm:px-6 py-3 sm:py-4 border-b border-border sticky top-0 bg-background/95 backdrop-blur-sm z-10">
            <div className="flex items-center gap-3">
              <SidebarTrigger className="text-muted-foreground hover:text-foreground" />
              <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="h-8 w-8">
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-base sm:text-lg font-semibold text-foreground">{orden === "BOTTOM" ? "Menor Rotación — Venta Directa" : "Top Productos — Venta Directa"}</h1>
                <p className="text-[10px] sm:text-xs text-muted-foreground">{orden === "BOTTOM" ? "Productos con menor rotación, mezcla de precios y stock actualizado" : "Ranking por unidades vendidas, mezcla de precios y stock actualizado"}</p>
              </div>
            </div>
            <TimeFilter value={days} onChange={setDays} customFrom={rangeFrom} customTo={rangeTo} onCustomRangeChange={(from, to) => updateParams({ from: from.toLocaleDateString("en-CA"), to: to.toLocaleDateString("en-CA") })} />
          </header>
          <div className="flex-1 px-4 sm:px-6 py-4 sm:py-6 space-y-4">
            {/* Filters */}
            <div className="space-y-3">
              {/* Línea 1: Buscador, Canal, Categoría, Semana de Vida y Cantidad */}
              <div className="flex flex-col sm:flex-row flex-wrap items-start sm:items-end gap-3">
                <div className="min-w-0 w-full sm:w-auto sm:flex-1 sm:max-w-xs">
                  <label className="block text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mb-1">
                    Buscar
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Producto o categoría..."
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                      className="pl-10 h-10"
                    />
                  </div>
                </div>
                <div className="min-w-0 w-full sm:w-auto">
                  <label className="block text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mb-1">
                    Canal
                  </label>
                  <Select value={canal} onValueChange={setCanal}>
                    <SelectTrigger className="w-full sm:w-[200px] h-10">
                      <SelectValue placeholder="Todos los Canales" />
                    </SelectTrigger>
                    <SelectContent>
                      {CANAL_OPTIONS.map(o => (
                        <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="min-w-0 w-full sm:w-auto">
                  <label className="block text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mb-1">
                    Categoría
                  </label>
                  <Select value={catFilter} onValueChange={setCatFilter}>
                    <SelectTrigger className="w-full sm:w-[200px] h-10">
                      <SelectValue placeholder="Todas las categorías" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas las categorías</SelectItem>
                      {catOptions.map(c => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="min-w-0 w-full sm:w-auto">
                  <label className="block text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mb-1">
                    Semana de vida
                  </label>
                  <Select value={semanaFilter} onValueChange={setSemanaFilter}>
                    <SelectTrigger className="w-full sm:w-[210px] h-10">
                      <SelectValue placeholder="Semana de vida" />
                    </SelectTrigger>
                    <SelectContent>
                      {SEMANA_VIDA_OPTIONS.map(o => (
                        <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="min-w-0 w-full sm:w-auto">
                  <label className="block text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mb-1">
                    Cantidad
                  </label>
                  <Select value={String(topN)} onValueChange={v => setTopN(Number(v))}>
                    <SelectTrigger className="w-full sm:w-[150px] h-10">
                      <SelectValue placeholder="Cantidad" />
                    </SelectTrigger>
                    <SelectContent>
                      {[5, 10, 20, 50, 100].map(n => (
                        <SelectItem key={n} value={String(n)}>
                          {orden === "BOTTOM" ? `Bottom ${n}` : `Top ${n}`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Línea 2: Mezcla de precios a la izquierda, exportaciones a la derecha */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <label className="block text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mb-1">
                    Mezcla de precios
                  </label>
                  <MezclaToggle value={mezclaFilter} onChange={setMezclaFilter} />
                </div>
                {!soloLectura && (<div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={handleExportCSV} disabled={!filtered.length}>
                    <Download className="h-4 w-4 mr-1" /> CSV
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleExportPDF} disabled={!filtered.length || generatingPdf}>
                    <FileText className="h-4 w-4 mr-1" /> {generatingPdf ? "Generando PDF…" : "PDF"}
                  </Button>
                </div>)}
              </div>

              {/* Línea 3: Totales del universo filtrado */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="glass-card rounded-xl p-4">
                  <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-widest">Unidades vendidas — universo filtrado</p>
                    <p className="text-2xl font-display font-bold text-primary tabular-nums">
                      {totalUnidadesUniverso.toLocaleString("es-CO")}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-widest">Venta neta — universo filtrado</p>
                    <p className="text-2xl font-display font-bold text-primary tabular-nums">
                      {fmtMillonesCosto(totalVentaNetaUniverso)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-widest">Costo de lo vendido</p>
                    <p className="text-xl font-bold tabular-nums">{fmtMillonesCosto(costosUniverso.costo_venta)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-widest"><EtiquetaCosto>Margen bruto</EtiquetaCosto></p>
                    <p className={cn("text-xl font-bold tabular-nums", colorMargenComercial(costosUniverso.margen))}>{fmtMargenComercial(costosUniverso.margen)}</p>
                  </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 mt-3">
                    {ventasCanal.map((b) => <div key={b.label}>
                      <p className="flex items-center gap-1 text-[10px] text-muted-foreground"><b.Icon className={cn("h-3 w-3 shrink-0", b.color)} />{b.label}</p>
                      <p className="text-sm font-semibold tabular-nums">{b.value.toLocaleString("es-CO")}</p>
                      <p className="text-[10px] text-muted-foreground tabular-nums">{totalUnidadesUniverso > 0 ? ((b.value / totalUnidadesUniverso) * 100).toFixed(1) : "0"}%</p>
                    </div>)}
                  </div>
                  <div className="mt-3 flex h-2 w-full overflow-hidden rounded-full bg-muted/40">
                    {totalUnidadesUniverso > 0 && ventasCanal.map((b) => b.value > 0 ? <div key={b.label} className={b.bar} style={{ width: `${b.value / totalUnidadesUniverso * 100}%` }} /> : null)}
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {universe.length.toLocaleString("es-CO")} referencias · mostrando {filtered.length.toLocaleString("es-CO")}
                  </p>
                </div>
                <div className="glass-card rounded-xl p-4">
                  <div className="grid grid-cols-2 gap-3">
                  <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-widest">Inventario — universo filtrado</p>
                  <p className="text-2xl font-display font-bold text-primary tabular-nums">
                    {inventarioUniverso.total.toLocaleString("es-CO")}
                  </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-widest"><EtiquetaCosto>Inventario al costo</EtiquetaCosto></p>
                    <p className="text-2xl font-display font-bold text-primary tabular-nums">{fmtMillonesCosto(costosUniverso.costo_inventario)}</p>
                  </div>
                  </div>
                  <div className="grid grid-cols-4 gap-2 mt-3">
                    {invBlocks.map(b => (
                      <div key={b.label}>
                        <p className="flex items-center gap-1 text-[10px] text-muted-foreground">
                          <b.Icon className={cn("h-3 w-3 shrink-0", b.iconClass)} />{b.label}
                        </p>
                        <p className="text-sm font-semibold tabular-nums">{b.value.toLocaleString("es-CO")}</p>
                        <p className="text-[10px] text-muted-foreground tabular-nums">
                          {invTotal > 0 ? `${((b.value / invTotal) * 100).toFixed(1)}%` : "0%"}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 flex h-2 w-full overflow-hidden rounded-full bg-muted/40">
                    {invTotal > 0 && invBlocks.map(b =>
                      b.value > 0 ? (
                        <div key={b.label} className={b.barClass} style={{ width: `${(b.value / invTotal) * 100}%` }} />
                      ) : null
                    )}
                  </div>
                  <p className="mt-2 text-[10px] text-muted-foreground">Inventario del último archivo de NetSuite aplicado</p>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="glass-card overflow-hidden">
              {loading ? (
                <div className="p-6"><LoadingState rows={10} /></div>
              ) : error ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <p className="text-4xl mb-3">⚠️</p>
                  <p className="text-destructive text-sm font-medium">Error al cargar datos</p>
                  <p className="text-muted-foreground text-xs mt-1 max-w-md">{error}</p>
                </div>
              ) : !filtered.length ? (
                <EmptyState message="No se encontraron productos para estos filtros." />
              ) : (
                <div className="overflow-x-auto">
                    <Table className="min-w-[1000px]">
                    <TableHeader>
                      <TableRow className="bg-muted/30">
                        <TableHead className="w-[50px] text-center">#</TableHead>
                        <TableHead className="min-w-[280px]">Producto</TableHead>
                        <TableHead className="min-w-[100px]">Categoría</TableHead>
                        <TableHead className="text-right min-w-[140px]">Ventas</TableHead>
                        <TableHead className="min-w-[140px]">Mezcla de Precios</TableHead>
                        <TableHead className="min-w-[130px]">Clasificación</TableHead>
                        <TableHead className="text-right whitespace-nowrap"><EtiquetaCosto>Margen %</EtiquetaCosto></TableHead>
                        <TableHead className="text-right whitespace-nowrap"><EtiquetaCosto>Inventario al costo</EtiquetaCosto></TableHead>
                        <TableHead className="text-right min-w-[140px]">Inventario</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filtered.map((row, i) => (
                        <Fragment key={`${row.producto}-${i}`}><TableRow
                          className="cursor-pointer hover:bg-muted/40"
                          onClick={() => setExpandedProduct(expandedProduct === row.producto ? null : row.producto)}
                        >
                          <TableCell className="text-center text-sm font-bold text-muted-foreground">{i + 1}</TableCell>
                          <TableCell>
                            <div className="flex items-start gap-3">
                              <div className="shrink-0">
                                {row.foto ? (
                                  <ProductImageThumb src={row.foto} alt={row.producto} sku={row.sku} title={row.producto} className="w-12 h-12 rounded-lg object-cover bg-muted" onError={e => { e.currentTarget.style.display = "none"; }} />
                                ) : (
                                  <div className="w-12 h-12 rounded-lg bg-muted/50 flex items-center justify-center text-lg">📦</div>
                                )}
                              </div>
                              <div className="flex flex-col min-w-0">
                                <span className="text-sm font-medium text-foreground line-clamp-2 max-w-[200px] pt-0.5">{row.producto}</span>
                                {(() => {
                                  const s = row.semanas_vida;
                                  if (s == null) {
                                    return <span className="text-[9px] text-muted-foreground mt-1">—</span>;
                                  }
                                  const { colorBar, colorText, pct, tooltipText } = getLifetimeInfo(s, row.primera_venta);
                                  return (
                                    <TooltipProvider>
                                      <div className="flex items-center gap-2 mt-1">
                                        <Tooltip>
                                          <TooltipTrigger asChild>
                                            <div className={`flex items-center gap-0.5 text-[10px] font-medium tabular-nums ${colorText} cursor-default`}>
                                              <Clock className="h-3 w-3" />
                                              <span>{s.toLocaleString("es-CO")}/{SEMANAS_VENTANA}</span>
                                            </div>
                                          </TooltipTrigger>
                                          <TooltipContent side="bottom" className="text-xs">
                                            <p>{tooltipText}</p>
                                          </TooltipContent>
                                        </Tooltip>
                                        <CollectionBadge coleccion={row.coleccion} />
                                      </div>
                                      <div className="h-[3px] w-12 rounded-full bg-muted overflow-hidden mt-1">
                                        <div className={`h-full rounded-full ${colorBar}`} style={{ width: `${pct}%` }} />
                                      </div>
                                    </TooltipProvider>
                                  );
                                })()}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">{row.categoria}</TableCell>
                          <TableCell className="text-right whitespace-nowrap">
                            <div className="font-semibold tabular-nums">
                              {(row.und_total ?? 0).toLocaleString()}
                            </div>
                            <div className="text-xs text-muted-foreground tabular-nums">{fmtMillonesCosto(row.venta_neta)}</div>
                            <div className="flex items-center justify-end gap-2 text-[11px] text-muted-foreground mt-0.5">
                              <span className="flex items-center gap-0.5" title="Tiendas físicas">
                                <Store className="h-3 w-3" />{(row.und_tiendas ?? 0).toLocaleString()}
                              </span>
                              <span className="flex items-center gap-0.5" title="Outlets">
                                <Tag className="h-3 w-3" />{(row.und_outlets ?? 0).toLocaleString()}
                              </span>
                              <span className="flex items-center gap-0.5" title="Digital">
                                <Globe className="h-3 w-3" />{(row.und_digital ?? 0).toLocaleString()}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <PriceTypeBars fp={row.pct_full_price ?? 0} reb={row.pct_rebajas ?? 0} promo={row.pct_descuento ?? 0} />
                          </TableCell>
                          <TableCell>
                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-semibold whitespace-nowrap ${
                              row.clasificacion?.includes("Sin ventas")
                                ? "bg-muted text-muted-foreground"
                                : row.clasificacion?.includes("Full Price")
                                ? "bg-emerald-500/10 text-emerald-600"
                                : row.clasificacion?.includes("Rebajas")
                                ? "bg-blue-500/10 text-blue-600"
                                : "bg-orange-500/10 text-orange-600"
                            }`}>
                              {cleanClasificacion(row.clasificacion)}
                            </span>
                          </TableCell>
                          <TableCell className={cn("text-right whitespace-nowrap font-semibold tabular-nums", colorMargenComercial(margenComercial(row.venta_neta_con_costo, row.costo_venta)))}>{fmtMargenComercial(margenComercial(row.venta_neta_con_costo, row.costo_venta))}</TableCell>
                          <TableCell className="text-right whitespace-nowrap tabular-nums">{fmtMillonesCosto(row.costo_inventario)}</TableCell>
                          <TableCell className="text-right whitespace-nowrap">
                            <div className="font-semibold tabular-nums">
                              {(row.stock_venta_directa ?? 0).toLocaleString()}
                            </div>
                            <div className="flex items-center justify-end gap-2 text-[11px] text-muted-foreground mt-0.5">
                              <span className="flex items-center gap-0.5" title="Tiendas físicas">
                                <Store className="h-3 w-3 text-emerald-600" />{(row.stock_tiendas ?? 0).toLocaleString()}
                              </span>
                              <span className="flex items-center gap-0.5" title="Online">
                                <Globe className="h-3 w-3 text-blue-600" />{(row.stock_online ?? 0).toLocaleString()}
                              </span>
                              <span className="flex items-center gap-0.5" title="Stand by">
                                <Pause className="h-3 w-3 text-amber-600" />{(row.stock_standby ?? 0).toLocaleString()}
                              </span>
                              <span className="flex items-center gap-0.5" title="Mayoristas (Reserva Distribuidores)">
                                <Truck className="h-3 w-3 text-violet-600" />{(row.stock_mayoristas ?? 0).toLocaleString()}
                              </span>
                            </div>
                          </TableCell>
                        </TableRow>
                        {expandedProduct === row.producto && <TableRow><TableCell colSpan={9} className="bg-muted/20">
                          <ProductSkuBreakdown product={row.producto} days={days} canal={canal} location={locationId} from={rangeFrom} to={rangeTo} />
                          <Button variant="link" size="sm" disabled={detalleCargando === row.producto} onClick={() => openDetalle(row)}>
                            {detalleCargando === row.producto ? "Cargando…" : "Ver detalle por tienda"}
                          </Button>
                        </TableCell></TableRow>}
                        </Fragment>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
      <ProductDetailDrawer
        product={selectedProduct}
        days={resolveDays(days)}
        onClose={() => setSelectedProduct(null)}
      />
    </SidebarProvider>
  );
}
