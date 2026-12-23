import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Printer } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { LoadingState } from "@/components/dashboard/LoadingState";
import { useUserRole } from "@/hooks/useUserRole";
import { cn } from "@/lib/utils";
import { fmtInt } from "@/lib/finanzas-format";
import { fechaCorta } from "@/lib/casos-cambios";
import { horaEscaneo } from "@/lib/recibir-paquetes";
import {
  ESTADOS_CALIDAD, ESTADOS_ENTREGA, MARCA_VACIA, agruparPorBodega, claseEstadoEntrega, cuerpoRecepcion, etiquetaEstadoEntrega,
  puedeConfirmarRecepcion, rolPuedeRecibirEntrega, totalPrendas,
  type EntregaDetalle, type LoteEntrega, type MarcasEntrega, type RespuestaCrearEntrega, type RespuestaPendientes, type RespuestaRecibirEntrega,
} from "@/lib/entregas-bodega";
import logoMonastery from "@/assets/Logo_Web_Monastery.svg";
import { errMsg, useParamsUrl } from "./useParamsUrl";

const TODOS = "todos";
const ALERTA = "rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700";
type ActaAbierta = { entregas: EntregaDetalle[]; imprimir: boolean };

function Insignia({ estado }: { estado: string | null | undefined }) {
  return <span className={cn("inline-flex rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap", claseEstadoEntrega(estado))}>{etiquetaEstadoEntrega(estado)}</span>;
}

export function EntregasTab() {
  const [sp, cambiar] = useParamsUrl();
  const [acta, setActa] = useState<ActaAbierta | null>(null);
  const estado = ESTADOS_ENTREGA.find((e) => e.key === sp.get("estado_lote"))?.key ?? null;
  const loteId = Number(sp.get("lote")) > 0 ? Number(sp.get("lote")) : null;

  const lotes = useQuery({
    queryKey: ["entregas-lotes", estado],
    queryFn: async (): Promise<LoteEntrega[]> => {
      const { data, error } = await (supabase.rpc as any)("listar_entregas", { p_estado: estado });
      if (error) throw error;
      return (data ?? []) as LoteEntrega[];
    },
  });

  return (
    <div className="space-y-6 min-w-0">
      <PorEntregar alCrear={(entregas) => setActa({ entregas, imprimir: false })} />

      <section aria-label="Lotes" className="space-y-3 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-foreground">Lotes</h2>
          <Select value={estado ?? TODOS} onValueChange={(v) => cambiar({ estado_lote: v === TODOS ? null : v })}>
            <SelectTrigger className="h-9 w-[220px]" aria-label="Estado del lote"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value={TODOS}>Todos los estados</SelectItem>
              {ESTADOS_ENTREGA.map((e) => <SelectItem key={e.key} value={e.key}>{e.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        {lotes.error && <p role="alert" className={ALERTA}>No se pudieron cargar los lotes: {errMsg(lotes.error)}</p>}
        {lotes.isLoading && <LoadingState rows={4} message="Cargando lotes…" />}
        {lotes.data && (
          <Card className="min-w-0 overflow-hidden">
            <div className="max-w-full overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead className="bg-muted/30 text-xs text-muted-foreground">
                  <tr>{["Lote", "Bodega", "Estado", "Creado", "Creado por", "Recibido", "Prendas"].map((t) => <th key={t} scope="col" className="px-3 py-2 text-left font-medium">{t}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {lotes.data.map((l) => (
                    <tr key={l.id} className="hover:bg-muted/40">
                      <td className="px-3 py-2">
                        <button type="button" className="whitespace-nowrap font-semibold underline underline-offset-2" onClick={() => cambiar({ lote: String(l.id) })}>{l.lote || `Lote ${l.id}`}</button>
                      </td>
                      <td className="px-3 py-2">{l.bodega || "—"}</td>
                      <td className="px-3 py-2"><Insignia estado={l.estado} /></td>
                      <td className="px-3 py-2 whitespace-nowrap">{horaEscaneo(l.creado_en)}</td>
                      <td className="px-3 py-2 break-all">{l.creado_por || "—"}</td>
                      <td className="px-3 py-2 whitespace-nowrap">{l.recibido_en ? `${horaEscaneo(l.recibido_en)}${l.recibido_por ? ` · ${l.recibido_por}` : ""}` : "—"}</td>
                      <td className="px-3 py-2 tabular-nums">{fmtInt(l.total_prendas ?? 0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {lotes.data.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">{estado ? "No hay lotes en este estado." : "Aún no hay lotes de entrega."}</p>}
          </Card>
        )}
      </section>

      <Sheet open={loteId !== null} onOpenChange={(o) => !o && cambiar({ lote: null })}>
        <SheetContent side="right" className="w-full sm:max-w-2xl overflow-y-auto">
          {loteId !== null && <DetalleLote key={loteId} id={loteId} alImprimir={(d) => setActa({ entregas: [d], imprimir: true })} />}
        </SheetContent>
      </Sheet>

      <DialogoActa acta={acta} onClose={() => setActa(null)} />
    </div>
  );
}

function PorEntregar({ alCrear }: { alCrear: (entregas: EntregaDetalle[]) => void }) {
  const qc = useQueryClient();
  const [elegidas, setElegidas] = useState<Set<string>>(new Set());
  const [notas, setNotas] = useState("");
  const q = useQuery({
    queryKey: ["entregas-pendientes"],
    queryFn: async (): Promise<RespuestaPendientes> => {
      const { data, error } = await (supabase.rpc as any)("entregas_pendientes");
      if (error) throw error;
      return (data ?? {}) as RespuestaPendientes;
    },
  });
  const prendas = useMemo(() => (q.data?.ok === true ? q.data.prendas ?? [] : []), [q.data]);
  const grupos = useMemo(() => agruparPorBodega(prendas), [prendas]);
  // Solo cuentan las prendas que siguen pendientes: una lista actualizada no arrastra selecciones viejas.
  const seleccion = useMemo(() => prendas.filter((p) => elegidas.has(p.producto_id)).map((p) => p.producto_id), [prendas, elegidas]);
  const alternar = (ids: string[], marcar: boolean) => setElegidas((prev) => {
    const n = new Set(prev);
    ids.forEach((id) => (marcar ? n.add(id) : n.delete(id)));
    return n;
  });

  const crear = useMutation({
    mutationFn: async (): Promise<RespuestaCrearEntrega> => {
      const { data, error } = await (supabase.rpc as any)("crear_entrega", { p_productos: seleccion, p_notas: notas.trim() || null });
      if (error) throw error;
      return (data ?? {}) as RespuestaCrearEntrega;
    },
    onSuccess: (r) => {
      if (r.ok !== true) { toast.error(r.mensaje || "No se pudo generar la entrega"); return; }
      const entregas = r.entregas ?? [];
      toast.success(entregas.length === 1 ? "Entrega generada" : `${entregas.length} entregas generadas, una por bodega`);
      setElegidas(new Set()); setNotas("");
      if (entregas.length) alCrear(entregas);
    },
    onError: (e) => toast.error(`No se pudo generar la entrega: ${errMsg(e)}`),
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: ["entregas-pendientes"] });
      void qc.invalidateQueries({ queryKey: ["entregas-lotes"] });
    },
  });

  return (
    <section aria-label="Por entregar" className="space-y-3 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-foreground">Por entregar</h2>
        <p className="text-sm text-muted-foreground" aria-live="polite">{fmtInt(seleccion.length)} de {fmtInt(prendas.length)} prendas seleccionadas</p>
      </div>
      {q.error && <p role="alert" className={ALERTA}>No se pudieron cargar las prendas por entregar: {errMsg(q.error)}</p>}
      {q.data && q.data.ok !== true && <p role="alert" className={ALERTA}>{q.data.mensaje || "No se pudieron cargar las prendas por entregar"}</p>}
      {q.isLoading && <LoadingState rows={4} message="Cargando prendas por entregar…" />}
      {q.data?.ok === true && prendas.length === 0 && <Card className="p-8 text-center text-sm text-muted-foreground">No hay prendas pendientes por entregar a bodega.</Card>}

      {grupos.map((g) => {
        const ids = g.prendas.map((p) => p.producto_id);
        const marcadas = ids.filter((id) => elegidas.has(id)).length;
        return (
          <Card key={g.bodega} className="min-w-0 overflow-hidden" data-testid={`bodega-${g.bodega}`}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/30 px-3 py-2">
              <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-foreground">
                <Checkbox aria-label={`Seleccionar todo ${g.bodega}`} checked={marcadas === ids.length ? true : marcadas > 0 ? "indeterminate" : false}
                  onCheckedChange={(v) => alternar(ids, v === true)} />
                {g.bodega}
              </label>
              <span className="text-xs text-muted-foreground">{fmtInt(marcadas)} de {fmtInt(ids.length)}</span>
            </div>
            <div className="max-w-full overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead className="text-xs text-muted-foreground">
                  <tr>{["", "Caso", "Cliente", "SKU", "Prenda", "Nota crédito", "Revisado", "Responsable"].map((t, i) => <th key={i} scope="col" className="px-3 py-2 text-left font-medium">{t}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {g.prendas.map((p) => (
                    <tr key={p.producto_id}>
                      <td className="px-3 py-2">
                        <Checkbox aria-label={`Seleccionar ${p.caso || ""} ${p.sku || p.nombre || ""}`.trim()} checked={elegidas.has(p.producto_id)}
                          onCheckedChange={(v) => alternar([p.producto_id], v === true)} />
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap font-medium">{p.caso || "—"}</td>
                      <td className="px-3 py-2">{p.cliente || "Sin nombre"}</td>
                      <td className="px-3 py-2 break-all">{p.sku || "—"}</td>
                      <td className="px-3 py-2">
                        {p.nombre || "Sin nombre"}
                        {p.garantia && <span className="ml-2 rounded-full border border-red-200 bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800">Garantía</span>}
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap">{p.nota_credito || "—"}</td>
                      <td className="px-3 py-2 whitespace-nowrap">{fechaCorta(p.revisado_en) ?? "—"}</td>
                      <td className="px-3 py-2 break-all">{p.responsable || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        );
      })}

      {prendas.length > 0 && (
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-0 flex-1 space-y-1">
            <label htmlFor="notas-entrega" className="block text-xs text-muted-foreground">Notas de la entrega (opcional)</label>
            <Input id="notas-entrega" className="h-10" value={notas} onChange={(e) => setNotas(e.target.value)} />
          </div>
          <Button type="button" className="h-10" disabled={seleccion.length === 0 || crear.isPending} onClick={() => crear.mutate()}>
            {crear.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Generar entrega ({fmtInt(seleccion.length)} {seleccion.length === 1 ? "prenda" : "prendas"})
          </Button>
        </div>
      )}
    </section>
  );
}

function DetalleLote({ id, alImprimir }: { id: number; alImprimir: (d: EntregaDetalle) => void }) {
  const qc = useQueryClient();
  const { role } = useUserRole();
  const [marcas, setMarcas] = useState<MarcasEntrega>({});
  const [notas, setNotas] = useState("");
  const q = useQuery({
    queryKey: ["entrega-detalle", id],
    queryFn: async (): Promise<EntregaDetalle | null> => {
      const { data, error } = await (supabase.rpc as any)("entrega_detalle", { p_entrega_id: id });
      if (error) throw error;
      return (data ?? null) as EntregaDetalle | null;
    },
  });
  const d = q.data;
  const items = d?.items ?? [];
  const recibiendo = d?.estado === "enviada" && rolPuedeRecibirEntrega(role);
  const marcar = (pid: string, cambio: Partial<MarcasEntrega[string]>) => setMarcas((m) => ({ ...m, [pid]: { ...(m[pid] ?? MARCA_VACIA), ...cambio } }));

  const recibir = useMutation({
    mutationFn: async (): Promise<RespuestaRecibirEntrega> => {
      const { data, error } = await (supabase.rpc as any)("recibir_entrega", cuerpoRecepcion(id, items, marcas, notas));
      if (error) throw error;
      return (data ?? {}) as RespuestaRecibirEntrega;
    },
    onSuccess: (r) => {
      if (r.ok !== true) { toast.error(r.mensaje || "No se pudo confirmar la recepción"); return; }
      toast.success(r.mensaje || "Entrega recibida");
      void qc.invalidateQueries({ queryKey: ["entrega-detalle", id] });
      void qc.invalidateQueries({ queryKey: ["entregas-lotes"] });
    },
    onError: (e) => toast.error(`No se pudo confirmar la recepción: ${errMsg(e)}`),
  });

  if (q.isLoading) return <SheetHeader><SheetTitle>Lote</SheetTitle><SheetDescription>Cargando…</SheetDescription></SheetHeader>;
  if (q.error) return <SheetHeader><SheetTitle>Lote</SheetTitle><SheetDescription className="text-red-700">No se pudo cargar el lote: {errMsg(q.error)}</SheetDescription></SheetHeader>;
  if (!d) return <SheetHeader><SheetTitle>Lote</SheetTitle><SheetDescription>No encontramos este lote o no tienes permiso para verlo.</SheetDescription></SheetHeader>;

  return (
    <div className="space-y-5">
      <SheetHeader className="space-y-2 text-left">
        <div className="flex flex-wrap items-center gap-2 pr-6">
          <SheetTitle>Lote {d.lote}</SheetTitle>
          <Insignia estado={d.estado} />
        </div>
        <SheetDescription>
          {[d.bodega && `Bodega ${d.bodega}`, `${fmtInt(totalPrendas(d))} prendas`, `Creado ${horaEscaneo(d.creado_en)}`, d.creado_por].filter(Boolean).join(" · ")}
        </SheetDescription>
        {d.recibido_en && <p className="text-sm text-muted-foreground">Recibido {horaEscaneo(d.recibido_en)}{d.recibido_por ? ` por ${d.recibido_por}` : ""}</p>}
        {d.notas && <p className="text-sm text-muted-foreground">Notas: {d.notas}</p>}
        <Button type="button" variant="outline" className="w-full sm:w-auto" onClick={() => alImprimir(d)}>
          <Printer className="mr-2 h-4 w-4" /> Imprimir acta
        </Button>
      </SheetHeader>

      {d.estado === "enviada" && !recibiendo && <p className="rounded-md border border-border bg-muted/40 p-3 text-sm text-muted-foreground">Pendiente de recibir en bodega. Solo Calidad, personal shopper o un administrador pueden recibirlo.</p>}

      <ul className="space-y-3">
        {items.map((i) => {
          const m = marcas[i.producto_id] ?? MARCA_VACIA;
          return (
            <li key={i.producto_id} className="space-y-2 rounded-md border border-border p-3 text-sm">
              <div>
                <p className="font-medium text-foreground">{i.nombre || "Sin nombre"}</p>
                <p className="break-words text-xs text-muted-foreground">{[i.caso, i.cliente, i.sku && `SKU ${i.sku}`, `Cant. ${i.cantidad ?? 1}`, i.nota_credito].filter(Boolean).join(" · ")}</p>
              </div>
              {recibiendo ? (
                <fieldset className="space-y-2">
                  <legend className="text-xs font-medium text-muted-foreground">¿Llegó?</legend>
                  <div role="group" aria-label={`¿Llegó? ${i.sku || i.nombre || i.producto_id}`} className="grid grid-cols-2 gap-2 sm:w-48">
                    <Button type="button" size="sm" variant={m.recibido === true ? "default" : "outline"} aria-pressed={m.recibido === true} onClick={() => marcar(i.producto_id, { recibido: true })}>Sí</Button>
                    <Button type="button" size="sm" variant={m.recibido === false ? "destructive" : "outline"} aria-pressed={m.recibido === false} onClick={() => marcar(i.producto_id, { recibido: false, estado_calidad: "" })}>No</Button>
                  </div>
                  {m.recibido === true && (
                    <Select value={m.estado_calidad || undefined} onValueChange={(v) => marcar(i.producto_id, { estado_calidad: v })}>
                      <SelectTrigger className="h-9" aria-label={`Estado de calidad ${i.sku || i.nombre || i.producto_id}`}><SelectValue placeholder="Estado de calidad (obligatorio)" /></SelectTrigger>
                      <SelectContent>{ESTADOS_CALIDAD.map((e) => <SelectItem key={e} value={e}>{e}</SelectItem>)}</SelectContent>
                    </Select>
                  )}
                  <Input aria-label={`Comentario ${i.sku || i.nombre || i.producto_id}`} placeholder="Comentario (opcional)" className="h-9" value={m.comentario}
                    onChange={(e) => marcar(i.producto_id, { comentario: e.target.value })} />
                </fieldset>
              ) : d.estado !== "enviada" && (
                <p className={cn("text-xs font-medium", i.recibido === false ? "text-amber-700" : "text-emerald-700")}>
                  {i.recibido === false ? "No llegó" : `Llegó${i.estado_calidad ? ` · ${i.estado_calidad}` : ""}`}
                  {i.comentario && <span className="font-normal text-muted-foreground"> · “{i.comentario}”</span>}
                </p>
              )}
            </li>
          );
        })}
        {items.length === 0 && <li className="text-sm text-muted-foreground">Este lote no tiene prendas.</li>}
      </ul>

      {recibiendo && (
        <div className="space-y-2">
          <label htmlFor="notas-recepcion" className="block text-xs text-muted-foreground">Notas de la recepción (opcional)</label>
          <Input id="notas-recepcion" className="h-10" value={notas} onChange={(e) => setNotas(e.target.value)} />
          <Button type="button" className="h-11 w-full" disabled={!puedeConfirmarRecepcion(items, marcas) || recibir.isPending} onClick={() => recibir.mutate()}>
            {recibir.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Confirmar recepción
          </Button>
          {!puedeConfirmarRecepcion(items, marcas) && <p className="text-xs text-muted-foreground">Marca si llegó cada prenda y el estado de calidad de las que sí llegaron.</p>}
        </div>
      )}
    </div>
  );
}

/** Vista previa del acta; la copia para imprimir vive fuera del diálogo para que la hoja solo contenga el acta. */
function DialogoActa({ acta, onClose }: { acta: ActaAbierta | null; onClose: () => void }) {
  const entregas = acta?.entregas ?? [];
  const imprimir = acta?.imprimir === true;
  useEffect(() => {
    if (!imprimir) return;
    const t = window.setTimeout(() => window.print(), 150);
    return () => window.clearTimeout(t);
  }, [imprimir, acta]);

  return (
    <>
      <Dialog open={!!acta} onOpenChange={(o) => !o && onClose()}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{entregas.length > 1 ? `Actas de entrega (${entregas.length} lotes)` : "Acta de entrega"}</DialogTitle>
            <DialogDescription>Una hoja tamaño carta por lote. Imprímela y hazla firmar al entregar.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {entregas.map((e) => <div key={e.id} className="overflow-x-auto rounded-md border border-border bg-white p-4"><ActaEntrega entrega={e} /></div>)}
          </div>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose}>Cerrar</Button>
            <Button type="button" onClick={() => window.print()}><Printer className="mr-2 h-4 w-4" /> Imprimir acta</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {acta && createPortal(
        <div className="acta-impresion" aria-hidden>
          {entregas.map((e) => <div key={e.id} className="acta-pagina"><ActaEntrega entrega={e} /></div>)}
        </div>, document.body)}
    </>
  );
}

const CELDA = "border border-black px-2 py-1 text-left align-top";
function Firma({ titulo }: { titulo: string }) {
  return (
    <div className="border border-black p-3">
      <p className="font-semibold">{titulo}</p>
      {["Nombre", "Firma", "Fecha"].map((c) => <p key={c} className="mt-6 border-b border-black pb-0.5">{c}:</p>)}
    </div>
  );
}

/** Acta en blanco y negro, pensada para una hoja carta. */
export function ActaEntrega({ entrega: e }: { entrega: EntregaDetalle }) {
  const items = e.items ?? [];
  return (
    <article className="mx-auto w-full max-w-[720px] bg-white font-sans text-[12px] leading-snug text-black">
      <header className="flex items-center justify-between gap-4 border-b-2 border-black pb-2">
        <img src={logoMonastery} alt="MONASTERY" className="h-14 w-auto" style={{ filter: "invert(1)" }} />
        <h2 className="text-right text-base font-bold tracking-wide">ACTA DE ENTREGA A BODEGA</h2>
      </header>
      <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1">
        <div><dt className="inline font-semibold">Lote: </dt><dd className="inline">{e.lote || e.id}</dd></div>
        <div><dt className="inline font-semibold">Fecha y hora: </dt><dd className="inline">{horaEscaneo(e.creado_en)}</dd></div>
        <div><dt className="inline font-semibold">Bodega destino: </dt><dd className="inline">{e.bodega || "—"}</dd></div>
        <div><dt className="inline font-semibold">Entregado por: </dt><dd className="inline break-all">{e.creado_por || "—"}</dd></div>
      </dl>
      {e.notas && <p className="mt-1"><span className="font-semibold">Notas: </span>{e.notas}</p>}
      <table className="mt-3 w-full border-collapse">
        <thead>
          <tr>{["#", "Caso", "Cliente", "SKU", "Prenda", "Cant.", "Nota crédito"].map((t) => <th key={t} scope="col" className={cn(CELDA, "font-semibold")}>{t}</th>)}</tr>
        </thead>
        <tbody>
          {items.map((i, n) => (
            <tr key={i.producto_id}>
              <td className={CELDA}>{n + 1}</td>
              <td className={cn(CELDA, "whitespace-nowrap")}>{i.caso || "—"}</td>
              <td className={CELDA}>{i.cliente || "—"}</td>
              <td className={cn(CELDA, "break-all")}>{i.sku || "—"}</td>
              <td className={CELDA}>{i.nombre || "—"}</td>
              <td className={CELDA}>{i.cantidad ?? 1}</td>
              <td className={cn(CELDA, "whitespace-nowrap")}>{i.nota_credito || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-right font-semibold">Total de prendas: {totalPrendas(e)}</p>
      <div className="mt-6 grid grid-cols-2 gap-6">
        <Firma titulo="Entrega" />
        <Firma titulo="Recibe (bodega/calidad)" />
      </div>
      <footer className="mt-4 border-t border-black pt-1 text-center text-[10px]">Generado en Selliq</footer>
    </article>
  );
}
