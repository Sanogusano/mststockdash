import { useEffect, useMemo, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Download, Info, Search } from "lucide-react";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip as GraficoTooltip, XAxis, YAxis } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { LoadingState } from "@/components/dashboard/LoadingState";
import { cn } from "@/lib/utils";
import { exportToXLS } from "@/lib/xls-export";
import { fmtCOP, fmtInt } from "@/lib/finanzas-format";
import { fechaCorta } from "@/lib/casos-cambios";
import {
  ATAJOS_RANGO, FILAS_POR_PAGINA, atajoActivo, detalleDeProducto, filasExcelDetalle, hoyBogota, nivelPct,
  normalizarReporte, rangoAtajo, referenciasVisibles, type VistaReferencias,
} from "@/lib/cambios-garantias";
import { errMsg, useParamsUrl } from "./useParamsUrl";

const TODAS = "__todas__";
const VISTAS: { key: VistaReferencias; label: string }[] = [
  { key: "talla", label: "Más cambios de talla" },
  { key: "garantia", label: "Más garantías" },
];
const ESFECHA = /^\d{4}-\d{2}-\d{2}$/;
const NOTA_GRAFICO = "La tasa del mes compara solicitudes del mes contra ventas del mismo mes; después de temporadas altas (ej. Black Friday) sube porque llegan cambios de ventas del mes anterior.";

const mesCorto = (mes: string) => {
  const [a, m] = mes.split("-").map(Number);
  if (!a || !m) return mes;
  return new Date(a, m - 1, 1).toLocaleDateString("es-CO", { month: "short", year: "2-digit" });
};
const pctTexto = (v: number | null | undefined) =>
  v == null ? "—" : `${Number(v).toLocaleString("es-CO", { maximumFractionDigits: 2 })}%`;

export function AnalisisTab() {
  const [sp, cambiar] = useParamsUrl();
  const hoy = hoyBogota();
  const porDefecto = rangoAtajo("90d", hoy);
  const desde = ESFECHA.test(sp.get("desde") ?? "") ? sp.get("desde")! : porDefecto.desde;
  const hasta = ESFECHA.test(sp.get("hasta") ?? "") ? sp.get("hasta")! : porDefecto.hasta;
  const categoria = sp.get("categoria") || null;
  const vista: VistaReferencias = sp.get("vista") === "garantia" ? "garantia" : "talla";
  const buscar = sp.get("buscar") ?? "";
  const productoAbierto = sp.get("ref");
  const [visibles, setVisibles] = useState(FILAS_POR_PAGINA);
  useEffect(() => setVisibles(FILAS_POR_PAGINA), [vista, buscar, desde, hasta, categoria]);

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

  // La lista de categorías se guarda de la carga sin filtro, para poder cambiar de categoría sin volver a "Todas".
  const [categorias, setCategorias] = useState<string[]>([]);
  useEffect(() => {
    if (!r || q.isPlaceholderData) return;
    const lista = r.por_categoria.map((c) => c.categoria).filter((c): c is string => !!c);
    if (!categoria) setCategorias(lista);
    else setCategorias((prev) => Array.from(new Set([...prev, ...lista, categoria])));
  }, [r, categoria, q.isPlaceholderData]);
  const opcionesCategoria = useMemo(() => categorias.slice().sort((a, b) => a.localeCompare(b, "es")), [categorias]);

  const referencias = useMemo(() => referenciasVisibles(r?.referencias ?? [], vista, buscar), [r, vista, buscar]);
  const refAbierta = useMemo(
    () => (productoAbierto ? (r?.referencias ?? []).find((x) => String(x.product_id) === productoAbierto) ?? null : null),
    [r, productoAbierto],
  );
  const detalleRef = useMemo(() => detalleDeProducto(r?.detalle ?? [], productoAbierto), [r, productoAbierto]);

  const k = r?.kpis ?? {};
  const tarjetas = [
    { titulo: "Tasa de solicitudes", pct: k.tasa_solicitudes_pct, dato: `${fmtInt(k.prendas)} prendas de ${fmtInt(k.uds_vendidas_online)} vendidas online`,
      ayuda: "Todo lo que el cliente pidió cambiar o devolver en Reversso" },
    { titulo: "Tasa de cambios", pct: k.tasa_cambios_pct, dato: `${fmtInt(k.prendas_cambio)} prendas`,
      ayuda: "Solicitudes que terminaron en prenda nueva o nota crédito, sin reembolso de dinero" },
    { titulo: "Tasa de devolución real", pct: k.tasa_devolucion_pct, dato: `${fmtInt(k.uds_devueltas)} uds · ${fmtCOP(k.valor_devuelto)} COP devueltos`,
      ayuda: "Dinero efectivamente reembolsado en Shopify por pedidos online. Excluye pedidos cancelados antes del despacho y líneas agotadas" },
    { titulo: "Tasa de garantías", pct: k.tasa_garantias_pct, dato: `${fmtInt(k.garantias)} prendas`,
      ayuda: "Prendas reportadas como defectuosas" },
  ];
  const atajo = atajoActivo(desde, hasta, hoy);

  return (
    <TooltipProvider delayDuration={150}>
      <div className="space-y-4 min-w-0">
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
            <div className="ml-auto flex items-center gap-3">
              {q.isFetching && r && <span className="text-xs text-muted-foreground">Actualizando…</span>}
              <Button size="sm" variant="outline" disabled={!r?.detalle.length}
                onClick={() => r && exportToXLS(filasExcelDetalle(r.detalle), `cambios_garantias_${desde}_${hasta}`, "Detalle")}>
                <Download className="h-4 w-4 mr-1" /> Exportar a Excel
              </Button>
            </div>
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
        {q.isLoading && <LoadingState rows={6} message="Cargando análisis…" />}

        {r && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
              {tarjetas.map((t) => (
                <Card key={t.titulo} className="min-w-0">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm text-muted-foreground">{t.titulo}</p>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button type="button" aria-label={`Qué es ${t.titulo}`} className="text-muted-foreground hover:text-foreground">
                            <Info className="h-4 w-4" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-[260px] text-xs">{t.ayuda}</TooltipContent>
                      </Tooltip>
                    </div>
                    <p className="mt-1 text-3xl sm:text-4xl font-semibold tabular-nums text-foreground">{pctTexto(t.pct)}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{t.dato}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className="min-w-0">
              <CardHeader className="pb-2"><CardTitle className="text-sm">Tasas por mes</CardTitle></CardHeader>
              <CardContent>
                {r.por_mes.length === 0 ? <p className="py-10 text-center text-sm text-muted-foreground">Sin datos en el período.</p> : (
                  <ResponsiveContainer width="100%" height={280}>
                    <LineChart data={r.por_mes} margin={{ top: 8, right: 16, left: -8, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                      <XAxis dataKey="mes" tickFormatter={mesCorto} tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${v}%`} />
                      <GraficoTooltip labelFormatter={(l) => mesCorto(String(l))} formatter={(v: number) => pctTexto(v)} />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Line type="monotone" dataKey="tasa_solicitudes_pct" name="Tasa de solicitudes" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="tasa_devolucion_pct" name="Tasa de devolución real" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                )}
                <p className="mt-2 text-xs text-muted-foreground">{NOTA_GRAFICO}</p>
              </CardContent>
            </Card>

            <Card className="min-w-0">
              <CardHeader className="pb-2 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <CardTitle className="text-sm">Referencias <span className="font-normal text-muted-foreground">({fmtInt(referencias.length)})</span></CardTitle>
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input aria-label="Buscar referencia" placeholder="Buscar referencia…" className="h-9 pl-8"
                      value={buscar} onChange={(e) => cambiar({ buscar: e.target.value || null })} />
                  </div>
                </div>
                <div role="tablist" className="flex min-w-0 max-w-full overflow-x-auto gap-1 border-b-2 border-border">
                  {VISTAS.map((v) => (
                    <button key={v.key} type="button" role="tab" aria-selected={vista === v.key}
                      onClick={() => cambiar({ vista: v.key === "talla" ? null : v.key })}
                      className={cn("px-4 py-2 text-sm font-medium rounded-t-md border-2 border-b-0 transition whitespace-nowrap",
                        vista === v.key ? "relative top-[2px] bg-background border-border text-foreground" : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/40")}>
                      {v.label}
                    </button>
                  ))}
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto rounded-md border border-border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Referencia</TableHead>
                        <TableHead>Categoría</TableHead>
                        {["Solicitudes", "Talla", "Garantía", "Devoluciones", "Uds vendidas online", "% solicitudes", "% devolución"].map((h) => (
                          <TableHead key={h} className="text-right whitespace-nowrap">{h}</TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {referencias.length === 0 && (
                        <TableRow><TableCell colSpan={9} className="py-8 text-center text-sm text-muted-foreground">Sin resultados.</TableCell></TableRow>
                      )}
                      {referencias.slice(0, visibles).map((x) => {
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
                            <TableCell className="text-right tabular-nums">{fmtInt(x.devoluciones)}</TableCell>
                            <TableCell className="text-right tabular-nums">{x.uds_online == null ? "—" : fmtInt(x.uds_online)}</TableCell>
                            <TableCell className={cn("text-right tabular-nums",
                              nivel === "rojo" && "text-red-600 font-semibold", nivel === "ambar" && "text-amber-600 font-semibold")}>
                              {pctTexto(x.pct)}
                            </TableCell>
                            <TableCell className="text-right tabular-nums">{pctTexto(x.pct_devolucion)}</TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
                {referencias.length > visibles && (
                  <div className="mt-3 flex items-center justify-center gap-3">
                    <span className="text-xs text-muted-foreground">Mostrando {fmtInt(visibles)} de {fmtInt(referencias.length)}</span>
                    <Button size="sm" variant="outline" onClick={() => setVisibles((n) => n + FILAS_POR_PAGINA)}>Ver más</Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}

        <Sheet open={!!productoAbierto} onOpenChange={(o) => !o && cambiar({ ref: null })}>
          <SheetContent side="right" className="w-full sm:max-w-xl overflow-y-auto">
            <SheetHeader className="text-left">
              <SheetTitle>{refAbierta?.referencia ?? "Referencia"}</SheetTitle>
              <SheetDescription>
                {refAbierta?.categoria ? `${refAbierta.categoria} · ` : ""}{fmtInt(detalleRef.length)} {detalleRef.length === 1 ? "comentario" : "comentarios"} de clientes en el período
              </SheetDescription>
            </SheetHeader>
            <div className="mt-4 space-y-3">
              {detalleRef.length === 0 && <p className="text-sm text-muted-foreground">No hay comentarios para esta referencia.</p>}
              {detalleRef.map((d, i) => (
                <div key={`${d.ticket}-${d.sku}-${i}`} className="rounded-md border border-border p-3 text-sm space-y-1">
                  <p className="text-xs text-muted-foreground">{fechaCorta(d.fecha) ?? "Sin fecha"}</p>
                  <p className="font-medium text-foreground">{d.nombre || "—"}</p>
                  <p className="text-xs text-muted-foreground">{d.motivo ?? d.grupo ?? "Sin motivo"}</p>
                  {d.comentario_cliente && <p className="italic text-foreground">“{d.comentario_cliente}”</p>}
                </div>
              ))}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </TooltipProvider>
  );
}
