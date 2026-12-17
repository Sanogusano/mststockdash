import { useEffect, useMemo, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { ArrowDown, ArrowUp, ArrowUpDown, Download, ExternalLink, RefreshCw, Search } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { LoadingState } from "@/components/dashboard/LoadingState";
import { cn } from "@/lib/utils";
import { exportToXLS } from "@/lib/xls-export";
import { fmtCOP, fmtInt } from "@/lib/finanzas-format";
import {
  ATAJOS_RANGO, COLUMNAS_REFERENCIA, atajoActivo, detalleDeProducto, detallePorMotivo, filasExcelDetalle,
  hoyBogota, nivelPct, normalizarReporte, parseOrden, rangoAtajo, referenciasVisibles, siguienteOrden,
  type ColumnaReferencia, type VistaReferencias,
} from "@/lib/cambios-garantias";

const TODAS = "__todas__";
const VISTAS: { key: VistaReferencias; label: string }[] = [
  { key: "todas", label: "Todas" },
  { key: "talla", label: "Más cambios de talla" },
  { key: "garantia", label: "Más garantías" },
];
const COLOR = { talla: "#3b82f6", garantia: "#ef4444", no_gusto: "#f59e0b", motivo: "#64748b" };
const ESFECHA = /^\d{4}-\d{2}-\d{2}$/;

const mesCorto = (mes: string) => {
  const [a, m] = mes.split("-").map(Number);
  if (!a || !m) return mes;
  return new Date(a, m - 1, 1).toLocaleDateString("es-CO", { month: "short", year: "2-digit" });
};
const fmtFecha = (s: string | null) => {
  if (!s) return "—";
  const [a, m, d] = s.slice(0, 10).split("-");
  return a && m && d ? `${d}/${m}/${a}` : s;
};
const pctTexto = (v: number | null | undefined) =>
  v == null ? "—" : `${Number(v).toLocaleString("es-CO", { maximumFractionDigits: 1 })}%`;
const errMsg = (e: unknown) => (e as { message?: string })?.message ?? String(e);

export default function CambiosGarantiasPage() {
  const [sp, setSp] = useSearchParams();
  const hoy = hoyBogota();
  const porDefecto = rangoAtajo("90d", hoy);
  const desde = ESFECHA.test(sp.get("desde") ?? "") ? sp.get("desde")! : porDefecto.desde;
  const hasta = ESFECHA.test(sp.get("hasta") ?? "") ? sp.get("hasta")! : porDefecto.hasta;
  const categoria = sp.get("categoria") || null;
  const vista = (VISTAS.find((v) => v.key === sp.get("vista"))?.key ?? "todas") as VistaReferencias;
  const orden = parseOrden(sp.get("orden"), vista);
  const buscar = sp.get("q") ?? "";
  const motivo = sp.get("motivo") || null;
  const productoAbierto = sp.get("ref");

  const cambiar = (cambios: Record<string, string | null>) =>
    setSp((prev) => {
      const n = new URLSearchParams(prev);
      Object.entries(cambios).forEach(([k, v]) => (v ? n.set(k, v) : n.delete(k)));
      return n;
    }, { replace: true });

  const rangoValido = desde <= hasta;
  const q = useQuery({
    queryKey: ["reporte-cambios-garantias", desde, hasta, categoria],
    enabled: rangoValido,
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const { data, error } = await (supabase.rpc as any)("reporte_cambios_garantias", {
        p_desde: desde, p_hasta: hasta, p_categoria: categoria,
      });
      if (error) throw error;
      return normalizarReporte(data);
    },
  });
  const r = q.data;

  // La lista de categorías sale de por_categoria; se conserva la del reporte sin filtro
  // para poder cambiar de categoría sin volver a "Todas".
  const [categorias, setCategorias] = useState<string[]>([]);
  useEffect(() => {
    if (!r || q.isPlaceholderData) return;
    const lista = r.por_categoria.map((c) => c.categoria).filter((c): c is string => !!c);
    if (!categoria) setCategorias(lista);
    else setCategorias((prev) => Array.from(new Set([...prev, ...lista, categoria])));
  }, [r, categoria, q.isPlaceholderData]);
  const opcionesCategoria = useMemo(
    () => categorias.slice().sort((a, b) => a.localeCompare(b, "es")),
    [categorias],
  );

  const referencias = useMemo(
    () => referenciasVisibles(r?.referencias ?? [], vista, buscar, orden),
    [r, vista, buscar, orden.columna, orden.dir],
  );
  const detalle = useMemo(() => detallePorMotivo(r?.detalle ?? [], motivo), [r, motivo]);
  const motivos = useMemo(
    () => Array.from(new Set((r?.detalle ?? []).map((d) => d.grupo).filter((g): g is string => !!g))).sort((a, b) => a.localeCompare(b, "es")),
    [r],
  );
  const refAbierta = useMemo(
    () => (productoAbierto ? (r?.referencias ?? []).find((x) => String(x.product_id) === productoAbierto) ?? null : null),
    [r, productoAbierto],
  );
  const detalleRef = useMemo(() => detalleDeProducto(r?.detalle ?? [], productoAbierto), [r, productoAbierto]);

  const k = r?.kpis ?? {};
  const kpis: { label: string; valor: string; sub?: string; cls?: string }[] = [
    { label: "Prendas solicitadas", valor: fmtInt(k.prendas) },
    { label: "Tickets", valor: fmtInt(k.tickets) },
    { label: "Cambios de talla", valor: fmtInt(k.cambios_talla), cls: "text-blue-700" },
    { label: "Garantías", valor: fmtInt(k.garantias), cls: "text-red-700" },
    { label: "No le gustó", valor: fmtInt(k.no_le_gusto), cls: "text-amber-700" },
    { label: "Pedido equivocado", valor: fmtInt(k.pedido_equivocado) },
    { label: "Valor devuelto", valor: fmtCOP(k.valor_devuelto) },
    { label: "Tasa de cambio", valor: pctTexto(k.tasa_pct), sub: `sobre ${fmtInt(k.uds_vendidas_online)} uds vendidas online` },
  ];

  const atajo = atajoActivo(desde, hasta, hoy);
  const exportar = () => exportToXLS(filasExcelDetalle(detalle), `cambios_garantias_${desde}_${hasta}`, "Detalle");
  const ordenarPor = (columna: ColumnaReferencia) => {
    const s = siguienteOrden(orden, columna);
    cambiar({ orden: `${s.columna}.${s.dir}` });
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full min-w-0 overflow-x-hidden bg-background">
        <AppSidebar />
        <main className="flex-1 min-w-0 flex flex-col overflow-x-hidden">
          <header className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 sm:py-4 border-b border-border sticky top-0 bg-background/90 backdrop-blur-sm z-10">
            <div className="flex items-center gap-3 min-w-0">
              <SidebarTrigger />
              <RefreshCw className="h-5 w-5 text-muted-foreground" />
              <div className="min-w-0">
                <h1 className="text-lg font-semibold text-foreground">Cambios y Garantías</h1>
                <p className="text-xs text-muted-foreground">Monitor de cambios, tallas y garantías</p>
              </div>
            </div>
          </header>

          <div className="p-4 sm:p-6 space-y-4 min-w-0">
            {/* Filtros */}
            <Card>
              <CardContent className="p-4 flex flex-wrap items-end gap-3">
                <div className="space-y-1">
                  <label htmlFor="cg-desde" className="text-xs text-muted-foreground">Desde</label>
                  <Input id="cg-desde" type="date" value={desde} max={hasta} className="h-9 w-[150px]"
                    onChange={(e) => e.target.value && cambiar({ desde: e.target.value, hasta })} />
                </div>
                <div className="space-y-1">
                  <label htmlFor="cg-hasta" className="text-xs text-muted-foreground">Hasta</label>
                  <Input id="cg-hasta" type="date" value={hasta} min={desde} className="h-9 w-[150px]"
                    onChange={(e) => e.target.value && cambiar({ desde, hasta: e.target.value })} />
                </div>
                <div className="flex flex-wrap gap-1">
                  {ATAJOS_RANGO.map((a) => (
                    <Button key={a.key} size="sm" variant={atajo === a.key ? "default" : "outline"} aria-pressed={atajo === a.key}
                      onClick={() => cambiar(rangoAtajo(a.key, hoy))}>
                      {a.label}
                    </Button>
                  ))}
                </div>
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground block">Categoría</span>
                  <Select value={categoria ?? TODAS} onValueChange={(v) => cambiar({ categoria: v === TODAS ? null : v })}>
                    <SelectTrigger className="h-9 w-[220px]" aria-label="Categoría"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value={TODAS}>Todas las categorías</SelectItem>
                      {categoria && !opcionesCategoria.includes(categoria) && <SelectItem value={categoria}>{categoria}</SelectItem>}
                      {opcionesCategoria.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                {q.isFetching && r && <span className="text-xs text-muted-foreground pb-2">Actualizando…</span>}
              </CardContent>
            </Card>

            {!rangoValido && (
              <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                La fecha "Desde" no puede ser posterior a "Hasta".
              </div>
            )}
            {q.error && (
              <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                No se pudo cargar el reporte: {errMsg(q.error)}
              </div>
            )}
            {q.isLoading && <LoadingState rows={6} message="Cargando cambios y garantías…" />}

            {r && (
              <>
                {/* KPIs */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {kpis.map((c) => (
                    <Card key={c.label} className="min-w-0">
                      <CardContent className="p-4">
                        <p className="text-xs text-muted-foreground">{c.label}</p>
                        <p className={cn("text-xl sm:text-2xl font-semibold tabular-nums truncate", c.cls ?? "text-foreground")}>{c.valor}</p>
                        {c.sub && <p className="text-[11px] text-muted-foreground mt-0.5">{c.sub}</p>}
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Gráficos */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <Card className="min-w-0">
                    <CardHeader className="pb-2"><CardTitle className="text-sm">Solicitudes por mes</CardTitle></CardHeader>
                    <CardContent>
                      {r.por_mes.length === 0 ? <Vacio /> : (
                        <ResponsiveContainer width="100%" height={280}>
                          <BarChart data={r.por_mes} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                            <XAxis dataKey="mes" tickFormatter={mesCorto} tick={{ fontSize: 11 }} />
                            <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                            <Tooltip labelFormatter={(l) => mesCorto(String(l))} formatter={(v: number) => fmtInt(v)} />
                            <Legend wrapperStyle={{ fontSize: 12 }} />
                            <Bar dataKey="talla" name="Talla" stackId="a" fill={COLOR.talla} />
                            <Bar dataKey="garantia" name="Garantía" stackId="a" fill={COLOR.garantia} />
                            <Bar dataKey="no_gusto" name="No le gustó" stackId="a" fill={COLOR.no_gusto} radius={[3, 3, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      )}
                    </CardContent>
                  </Card>
                  <Card className="min-w-0">
                    <CardHeader className="pb-2"><CardTitle className="text-sm">Solicitudes por motivo</CardTitle></CardHeader>
                    <CardContent>
                      {r.por_motivo.length === 0 ? <Vacio /> : (
                        <ResponsiveContainer width="100%" height={280}>
                          <BarChart data={r.por_motivo} layout="vertical" margin={{ top: 8, right: 24, left: 8, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                            <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
                            <YAxis type="category" dataKey="grupo" width={130} tick={{ fontSize: 11 }} />
                            <Tooltip formatter={(v: number) => fmtInt(v)} />
                            <Bar dataKey="n" name="Prendas" fill={COLOR.motivo} radius={[0, 3, 3, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      )}
                    </CardContent>
                  </Card>
                </div>

                {/* Por categoría */}
                <Card className="min-w-0">
                  <CardHeader className="pb-2"><CardTitle className="text-sm">Por categoría</CardTitle></CardHeader>
                  <CardContent>
                    <div className="max-h-[320px] overflow-auto rounded-md border border-border">
                      <Table>
                        <TableHeader className="sticky top-0 bg-background z-[1]">
                          <TableRow>
                            <TableHead>Categoría</TableHead>
                            <TableHead className="text-right">Solicitudes</TableHead>
                            <TableHead className="text-right">Talla</TableHead>
                            <TableHead className="text-right">Garantía</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {r.por_categoria.length === 0 && <FilaVacia cols={4} />}
                          {r.por_categoria.map((c, i) => (
                            <TableRow key={`${c.categoria}-${i}`}>
                              <TableCell>{c.categoria ?? "Sin categoría"}</TableCell>
                              <TableCell className="text-right tabular-nums">{fmtInt(c.solicitudes)}</TableCell>
                              <TableCell className="text-right tabular-nums">{fmtInt(c.talla)}</TableCell>
                              <TableCell className="text-right tabular-nums">{fmtInt(c.garantia)}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>

                {/* Referencias */}
                <Card className="min-w-0">
                  <CardHeader className="pb-2 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <CardTitle className="text-sm">Referencias <span className="font-normal text-muted-foreground">({fmtInt(referencias.length)})</span></CardTitle>
                      <div className="relative w-full sm:w-64">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input aria-label="Buscar referencia" placeholder="Buscar referencia…" className="h-9 pl-8"
                          value={buscar} onChange={(e) => cambiar({ q: e.target.value || null })} />
                      </div>
                    </div>
                    <div role="tablist" className="flex min-w-0 max-w-full overflow-x-auto gap-1 border-b-2 border-border">
                      {VISTAS.map((v) => (
                        <button key={v.key} role="tab" aria-selected={vista === v.key}
                          onClick={() => cambiar({ vista: v.key === "todas" ? null : v.key, orden: null })}
                          className={cn("px-4 py-2 text-sm font-medium rounded-t-md border-2 border-b-0 transition whitespace-nowrap",
                            vista === v.key ? "relative top-[2px] bg-background border-border text-foreground" : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/40")}>
                          {v.label}
                        </button>
                      ))}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="max-h-[560px] overflow-auto rounded-md border border-border">
                      <Table>
                        <TableHeader className="sticky top-0 bg-background z-[1]">
                          <TableRow>
                            {COLUMNAS_REFERENCIA.map((c) => {
                              const activa = orden.columna === c.key;
                              const Icono = !activa ? ArrowUpDown : orden.dir === "asc" ? ArrowUp : ArrowDown;
                              return (
                                <TableHead key={c.key} className={cn("whitespace-nowrap", c.numerica && "text-right")}
                                  aria-sort={activa ? (orden.dir === "asc" ? "ascending" : "descending") : "none"}>
                                  <button type="button" onClick={() => ordenarPor(c.key)}
                                    className={cn("inline-flex items-center gap-1 hover:text-foreground", activa && "text-foreground font-semibold")}>
                                    {c.label}
                                    <Icono className={cn("h-3 w-3", !activa && "opacity-40")} />
                                  </button>
                                </TableHead>
                              );
                            })}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {referencias.length === 0 && <FilaVacia cols={COLUMNAS_REFERENCIA.length} />}
                          {referencias.map((x) => {
                            const nivel = nivelPct(x.pct);
                            return (
                              <TableRow key={String(x.product_id)}>
                                <TableCell className="min-w-[220px]">
                                  <button type="button" onClick={() => cambiar({ ref: String(x.product_id) })}
                                    className="text-left font-medium text-foreground underline-offset-2 hover:underline">
                                    {x.referencia ?? "Sin nombre"}
                                  </button>
                                </TableCell>
                                <TableCell className="whitespace-nowrap text-muted-foreground">{x.categoria ?? "—"}</TableCell>
                                <TableCell className="text-right tabular-nums">{fmtInt(x.solicitudes)}</TableCell>
                                <TableCell className="text-right tabular-nums">{fmtInt(x.talla)}</TableCell>
                                <TableCell className="text-right tabular-nums">{fmtInt(x.garantia)}</TableCell>
                                <TableCell className="text-right tabular-nums">{fmtInt(x.no_gusto)}</TableCell>
                                <TableCell className="text-right tabular-nums">{fmtInt(x.pedido_equivocado)}</TableCell>
                                <TableCell className="text-right tabular-nums">{x.uds_online == null ? "—" : fmtInt(x.uds_online)}</TableCell>
                                <TableCell className={cn("text-right tabular-nums",
                                  nivel === "rojo" && "text-red-600 font-semibold",
                                  nivel === "ambar" && "text-amber-600 font-semibold")}>
                                  {pctTexto(x.pct)}
                                </TableCell>
                                <TableCell className="text-right tabular-nums whitespace-nowrap">{x.valor == null ? "—" : fmtCOP(x.valor)}</TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>

                {/* Detalle */}
                <Card className="min-w-0">
                  <CardHeader className="pb-2">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <CardTitle className="text-sm">Detalle <span className="font-normal text-muted-foreground">({fmtInt(detalle.length)} prendas)</span></CardTitle>
                      <div className="flex flex-wrap items-center gap-2">
                        <Select value={motivo ?? TODAS} onValueChange={(v) => cambiar({ motivo: v === TODAS ? null : v })}>
                          <SelectTrigger className="h-9 w-[200px]" aria-label="Motivo"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value={TODAS}>Todos los motivos</SelectItem>
                            {motivo && !motivos.includes(motivo) && <SelectItem value={motivo}>{motivo}</SelectItem>}
                            {motivos.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                          </SelectContent>
                        </Select>
                        <Button size="sm" variant="outline" onClick={exportar} disabled={!detalle.length}>
                          <Download className="h-4 w-4 mr-1" /> Exportar Excel
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="max-h-[560px] overflow-auto rounded-md border border-border">
                      <Table>
                        <TableHeader className="sticky top-0 bg-background z-[1]">
                          <TableRow>
                            <TableHead>Fecha</TableHead>
                            <TableHead>Ticket</TableHead>
                            <TableHead>Prenda</TableHead>
                            <TableHead>Motivo</TableHead>
                            <TableHead>Comentario del cliente</TableHead>
                            <TableHead className="text-right whitespace-nowrap">Precio pagado</TableHead>
                            <TableHead className="whitespace-nowrap">Prenda pedida a cambio</TableHead>
                            <TableHead />
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {detalle.length === 0 && <FilaVacia cols={8} />}
                          {detalle.map((d, i) => (
                            <TableRow key={`${d.ticket}-${d.sku}-${i}`}>
                              <TableCell className="whitespace-nowrap">{fmtFecha(d.fecha)}</TableCell>
                              <TableCell className="whitespace-nowrap">{d.ticket ?? "—"}</TableCell>
                              <TableCell className="min-w-[200px]">{d.nombre ?? d.referencia_producto ?? "—"}</TableCell>
                              <TableCell className="min-w-[160px]">
                                <span className="font-medium">{d.grupo ?? "—"}</span>
                                {d.motivo && <span className="block text-xs text-muted-foreground">{d.motivo}</span>}
                              </TableCell>
                              <TableCell className="min-w-[220px] max-w-[360px] text-xs text-muted-foreground">{d.comentario_cliente || "—"}</TableCell>
                              <TableCell className="text-right tabular-nums whitespace-nowrap">{d.precio_pagado == null ? "—" : fmtCOP(d.precio_pagado)}</TableCell>
                              <TableCell className="min-w-[180px]">{d.nombre_nuevo ?? "—"}</TableCell>
                              <TableCell><EnlaceReversso url={d.url_reverso} /></TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        </main>
      </div>

      <Sheet open={!!productoAbierto} onOpenChange={(o) => !o && cambiar({ ref: null })}>
        <SheetContent side="right" className="w-full sm:max-w-xl overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{refAbierta?.referencia ?? "Referencia"}</SheetTitle>
            <SheetDescription>
              {refAbierta?.categoria ? `${refAbierta.categoria} · ` : ""}{fmtInt(detalleRef.length)} {detalleRef.length === 1 ? "prenda" : "prendas"} en el período
            </SheetDescription>
          </SheetHeader>
          <div className="mt-4 space-y-3">
            {detalleRef.length === 0 && <p className="text-sm text-muted-foreground">No hay filas de detalle para esta referencia.</p>}
            {detalleRef.map((d, i) => (
              <div key={`${d.ticket}-${d.sku}-${i}`} className="rounded-md border border-border p-3 space-y-2 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium">{fmtFecha(d.fecha)} · {d.ticket ?? "Sin ticket"}</span>
                  <EnlaceReversso url={d.url_reverso} />
                </div>
                <Dato etiqueta="Talla / variante" valor={d.nombre} />
                <Dato etiqueta="Motivo" valor={d.motivo ?? d.grupo} />
                <Dato etiqueta="Comentario del cliente" valor={d.comentario_cliente} />
                <Dato etiqueta="Precio pagado" valor={d.precio_pagado == null ? null : fmtCOP(d.precio_pagado)} />
                <Dato etiqueta="Prenda pedida a cambio" valor={d.nombre_nuevo} />
              </div>
            ))}
          </div>
        </SheetContent>
      </Sheet>
    </SidebarProvider>
  );
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string | null | undefined }) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{etiqueta}</p>
      <p className="text-foreground">{valor || "—"}</p>
    </div>
  );
}

function EnlaceReversso({ url }: { url: string | null }) {
  if (!url) return null;
  return (
    <Button asChild size="sm" variant="outline" className="h-8 whitespace-nowrap">
      <a href={url} target="_blank" rel="noopener noreferrer">
        <ExternalLink className="h-3.5 w-3.5 mr-1" /> Ver en Reversso
      </a>
    </Button>
  );
}

function Vacio() {
  return <p className="py-10 text-center text-sm text-muted-foreground">Sin datos en el período.</p>;
}

function FilaVacia({ cols }: { cols: number }) {
  return (
    <TableRow>
      <TableCell colSpan={cols} className="py-8 text-center text-sm text-muted-foreground">Sin resultados.</TableCell>
    </TableRow>
  );
}
