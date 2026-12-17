import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, Check, Download, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { fmtCOP, fmtFecha, fmtInt } from "@/lib/finanzas-format";
import { exportToXLS } from "@/lib/xls-export";
import { toast } from "sonner";
import {
  ESTADOS_SIN_PEDIDO, cambiosConfirmar, cambiosDescartar, filasExcelSinPedido, filtrarSinPedido, opcionesUnicas,
  type AddiTransaccion, type PedidoSugerido,
} from "@/lib/addi-cruce";

const COLUMNAS =
  "id,id_transaccion,fecha_creacion,nombre_tienda,nombre_cliente,cc,monto,canal,cruce_estado,cruce_candidato_order_id";
const PAGE_SIZE = 50;
const db = supabase as any;
const msg = (e: unknown) => (e instanceof Error ? e.message : (e as any)?.message ?? String(e));

async function fetchTodas(filtrar: (q: any) => any): Promise<AddiTransaccion[]> {
  const chunk = 1000;
  const all: AddiTransaccion[] = [];
  for (let from = 0; ; from += chunk) {
    const { data, error } = await filtrar(db.from("addi_transactions").select(COLUMNAS))
      .order("fecha_creacion", { ascending: false })
      .order("id")
      .range(from, from + chunk - 1);
    if (error) throw error;
    all.push(...((data ?? []) as AddiTransaccion[]));
    if ((data ?? []).length < chunk) return all;
  }
}

async function fetchPedidos(ids: string[]): Promise<Record<string, PedidoSugerido>> {
  const mapa: Record<string, PedidoSugerido> = {};
  const unicos = Array.from(new Set(ids));
  for (let i = 0; i < unicos.length; i += 200) {
    const { data, error } = await db
      .from("orders")
      .select("shopify_order_id,order_number,total_price")
      .in("shopify_order_id", unicos.slice(i, i + 200));
    if (error) throw error;
    for (const o of (data ?? []) as PedidoSugerido[]) mapa[o.shopify_order_id] = o;
  }
  return mapa;
}

function usePaginado<T>(rows: T[]) {
  const [page, setPage] = useState(1);
  const total = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const actual = Math.min(page, total);
  useEffect(() => { setPage(1); }, [rows.length]);
  return {
    visibles: rows.slice((actual - 1) * PAGE_SIZE, actual * PAGE_SIZE),
    pie: rows.length > PAGE_SIZE ? (
      <div className="flex flex-col gap-3 border-t px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          Mostrando {fmtInt((actual - 1) * PAGE_SIZE + 1)}–{fmtInt(Math.min(actual * PAGE_SIZE, rows.length))} de {fmtInt(rows.length)} · Página {fmtInt(actual)} de {fmtInt(total)}
        </p>
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" size="sm" disabled={actual <= 1} onClick={() => setPage(actual - 1)}>Anterior</Button>
          <Button type="button" variant="outline" size="sm" disabled={actual >= total} onClick={() => setPage(actual + 1)}>Siguiente</Button>
        </div>
      </div>
    ) : null,
  };
}

function Cargando() {
  return (
    <div className="p-4 space-y-2">
      {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
    </div>
  );
}

function ErrorCarga({ error }: { error: unknown }) {
  return (
    <div role="alert" className="m-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
      <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
      <span>{msg(error)}</span>
    </div>
  );
}

function CeldasBase({ r }: { r: AddiTransaccion }) {
  return (
    <>
      <td className="px-3 py-2 text-muted-foreground whitespace-nowrap">{fmtFecha(r.fecha_creacion)}</td>
      <td className="px-3 py-2">{r.nombre_tienda ?? "—"}</td>
      <td className="px-3 py-2">{r.nombre_cliente ?? "—"}</td>
      <td className="px-3 py-2 tabular-nums">{r.cc ?? "—"}</td>
      <td className="px-3 py-2 text-right tabular-nums">{fmtCOP(Number(r.monto ?? 0))}</td>
      <td className="px-3 py-2 font-mono text-xs">{r.id_transaccion ?? "—"}</td>
    </>
  );
}

const ENCABEZADOS_BASE = (
  <>
    <th className="px-3 py-2 min-w-[110px]">Fecha creación</th>
    <th className="px-3 py-2 min-w-[150px]">Tienda</th>
    <th className="px-3 py-2 min-w-[170px]">Cliente</th>
    <th className="px-3 py-2 min-w-[110px]">CC</th>
    <th className="px-3 py-2 text-right min-w-[110px]">Monto</th>
    <th className="px-3 py-2 min-w-[140px]">ID Transacción</th>
  </>
);

/* ══════════════════ Por revisar ══════════════════ */
export function TabPorRevisar() {
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({
    queryKey: ["addi-por-revisar"],
    queryFn: async () => {
      const rows = await fetchTodas((q) => q.eq("cruce_estado", "revisar"));
      const pedidos = await fetchPedidos(rows.map((r) => r.cruce_candidato_order_id).filter(Boolean) as string[]);
      return { rows, pedidos };
    },
  });
  const rows = data?.rows ?? [];
  const { visibles, pie } = usePaginado(rows);

  const accion = useMutation({
    mutationFn: async ({ row, tipo }: { row: AddiTransaccion; tipo: "confirmar" | "descartar" }) => {
      const cambios = tipo === "confirmar" ? cambiosConfirmar(row) : cambiosDescartar();
      const { data: upd, error: e } = await db
        .from("addi_transactions").update(cambios).eq("id", row.id).eq("cruce_estado", "revisar").select("id");
      if (e) throw e;
      if (!upd?.length) throw new Error("No se actualizó la transacción: ya fue gestionada o tu usuario no tiene permiso para editarla.");
      return tipo;
    },
    onSuccess: (tipo) => {
      toast.success(tipo === "confirmar" ? "Cruce confirmado" : "Sugerencia descartada");
      void qc.invalidateQueries({ queryKey: ["addi-por-revisar"] });
      void qc.invalidateQueries({ queryKey: ["addi-sin-pedido"] });
    },
    onError: (e) => toast.error(`Error actualizando la transacción: ${msg(e)}`),
  });

  return (
    <Card>
      <CardContent className="p-0">
        <div className="px-4 py-3 border-b flex items-center gap-2">
          <p className="text-sm font-semibold">Transacciones por revisar</p>
          <Badge variant="outline">{fmtInt(rows.length)}</Badge>
        </div>
        {isLoading ? <Cargando /> : error ? <ErrorCarga error={error} /> : rows.length === 0 ? (
          <div className="p-10 text-center text-sm text-muted-foreground">No hay transacciones por revisar.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-xs uppercase">
                <tr className="text-left">
                  {ENCABEZADOS_BASE}
                  <th className="px-3 py-2 min-w-[170px]">Pedido sugerido</th>
                  <th className="px-3 py-2 min-w-[210px]">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {visibles.map((r) => {
                  const pedido = r.cruce_candidato_order_id ? data?.pedidos[r.cruce_candidato_order_id] : undefined;
                  const ocupado = accion.isPending && accion.variables?.row.id === r.id;
                  return (
                    <tr key={r.id} className="border-t hover:bg-muted/20">
                      <CeldasBase r={r} />
                      <td className="px-3 py-2">
                        {pedido ? (
                          <>
                            <span className="font-medium">{pedido.order_number ?? "—"}</span>
                            <span className="block text-xs text-muted-foreground tabular-nums">{fmtCOP(Number(pedido.total_price ?? 0))}</span>
                          </>
                        ) : (
                          <span className="text-muted-foreground">{r.cruce_candidato_order_id ?? "—"}</span>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex gap-2">
                          <Button size="sm" className="gap-1 bg-emerald-600 hover:bg-emerald-700 text-white" disabled={ocupado || !r.cruce_candidato_order_id}
                            onClick={() => accion.mutate({ row: r, tipo: "confirmar" })}>
                            <Check className="h-3.5 w-3.5" /> Confirmar
                          </Button>
                          <Button size="sm" variant="outline" className="gap-1" disabled={ocupado}
                            onClick={() => accion.mutate({ row: r, tipo: "descartar" })}>
                            <X className="h-3.5 w-3.5" /> Descartar
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {pie}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ══════════════════ Sin pedido ══════════════════ */
export function TabSinPedido() {
  const [params, setParams] = useSearchParams();
  const tienda = params.get("sp_tienda") ?? "all";
  const canal = params.get("sp_canal") ?? "all";
  const setFiltro = (clave: string, valor: string) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (valor === "all") next.delete(clave); else next.set(clave, valor);
      return next;
    }, { replace: true });

  const { data: rows = [], isLoading, error } = useQuery({
    queryKey: ["addi-sin-pedido"],
    queryFn: () => fetchTodas((q) =>
      q.eq("estado", "Exitosa").is("shopify_order_id", null).in("cruce_estado", [...ESTADOS_SIN_PEDIDO])),
  });
  const filtradas = filtrarSinPedido(rows, tienda, canal);
  const { visibles, pie } = usePaginado(filtradas);

  function exportar() {
    try {
      exportToXLS(filasExcelSinPedido(filtradas), "addi-sin-pedido", "Sin pedido");
    } catch (e) {
      toast.error(`Error exportando: ${msg(e)}`);
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-4 flex flex-wrap gap-3 items-end">
          <div>
            <label className="text-xs text-muted-foreground block mb-1">Tienda</label>
            <Select value={tienda} onValueChange={(v) => setFiltro("sp_tienda", v)}>
              <SelectTrigger className="h-9 w-56" aria-label="Tienda"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las tiendas</SelectItem>
                {opcionesUnicas(rows, "nombre_tienda").map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground block mb-1">Canal</label>
            <Select value={canal} onValueChange={(v) => setFiltro("sp_canal", v)}>
              <SelectTrigger className="h-9 w-56" aria-label="Canal"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los canales</SelectItem>
                {opcionesUnicas(rows, "canal").map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <p className="text-xs text-muted-foreground pb-2">
            {fmtInt(filtradas.length)} transacciones · {fmtCOP(filtradas.reduce((s, r) => s + Number(r.monto ?? 0), 0))}
          </p>
          <Button onClick={exportar} variant="outline" className="gap-2 ml-auto" disabled={isLoading || filtradas.length === 0}>
            <Download className="h-4 w-4" /> Exportar Excel
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {isLoading ? <Cargando /> : error ? <ErrorCarga error={error} /> : filtradas.length === 0 ? (
            <div className="p-10 text-center text-sm text-muted-foreground">Sin transacciones para los filtros seleccionados.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-xs uppercase">
                  <tr className="text-left">
                    {ENCABEZADOS_BASE}
                    <th className="px-3 py-2 min-w-[120px]">Canal</th>
                    <th className="px-3 py-2 min-w-[150px]">Motivo</th>
                  </tr>
                </thead>
                <tbody>
                  {visibles.map((r) => (
                    <tr key={r.id} className="border-t hover:bg-muted/20">
                      <CeldasBase r={r} />
                      <td className="px-3 py-2 text-muted-foreground">{r.canal ?? "—"}</td>
                      <td className="px-3 py-2">
                        {r.cruce_estado === "tienda_sin_mapear"
                          ? <Badge className="bg-amber-100 text-amber-800 border-0">Tienda sin mapear</Badge>
                          : <Badge className="bg-rose-100 text-rose-800 border-0">Sin candidato</Badge>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {pie}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
