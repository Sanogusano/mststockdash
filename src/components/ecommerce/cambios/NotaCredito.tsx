import { useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useUserRole } from "@/hooks/useUserRole";
import { cn } from "@/lib/utils";
import { fmtCOP } from "@/lib/finanzas-format";
import { fechaCorta, type Caso } from "@/lib/casos-cambios";
import {
  AVISO_PARCIAL, avisosDe, bodegaHistorial, bodegaNota, claseBodega, erroresDe, estadoHistorial, invocarNotaCredito, notasDe,
  numerosCreados, puedeConfirmar, puedeGenerarNotaCredito, rolPuedeNotaCredito, tituloNota, type NotaCreada, type RespuestaNC,
} from "@/lib/nota-credito-reverso";
import { errMsg } from "./useParamsUrl";

const claveHistorial = (ticketId: string) => ["reverso-nc-creadas", ticketId];
const etiqueta = "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap";

/** Botón "Generar nota crédito" con vista previa y confirmación. No se pinta si el rol o la próxima acción no aplican. */
type CasoNC = Pick<Caso, "ticket_id" | "ticket" | "pedido_original" | "proxima_accion">;
/** Con "siempre" (revisión con contenido OK) basta el rol; si no, también se exige la próxima acción de nota crédito. */
export function GenerarNotaCredito({ caso, siempre = false }: { caso: CasoNC; siempre?: boolean }) {
  const { role } = useUserRole();
  const qc = useQueryClient();
  const [vista, setVista] = useState<RespuestaNC | null>(null);
  const [cargando, setCargando] = useState(false);
  const [creando, setCreando] = useState(false);
  const [revisado, setRevisado] = useState(false);
  const [fallo, setFallo] = useState<RespuestaNC | null>(null);
  const enCurso = useRef(false);

  if (siempre ? !rolPuedeNotaCredito(role) : !puedeGenerarNotaCredito(role, caso.proxima_accion)) return null;

  const abrir = async () => {
    if (enCurso.current) return;
    enCurso.current = true;
    setCargando(true);
    setRevisado(false);
    setFallo(null);
    try {
      setVista(await invocarNotaCredito(caso.ticket_id, "prueba"));
    } catch (e) {
      setVista({ ok: false, error: errMsg(e) });
    } finally {
      enCurso.current = false;
      setCargando(false);
    }
  };

  const confirmar = async () => {
    if (enCurso.current || !puedeConfirmar(vista, revisado)) return;
    enCurso.current = true;
    setCreando(true);
    setFallo(null);
    let r: RespuestaNC;
    try {
      r = await invocarNotaCredito(caso.ticket_id, "real");
    } catch (e) {
      r = { ok: false, error: errMsg(e) };
    }
    enCurso.current = false;
    setCreando(false);
    qc.invalidateQueries({ queryKey: claveHistorial(caso.ticket_id) });
    if (r.ok === true) {
      const nums = numerosCreados(r);
      toast.success(nums.length ? `Nota crédito creada en NetSuite: ${nums.join(", ")}` : "Nota crédito creada en NetSuite");
      setVista(null);
      qc.invalidateQueries({ queryKey: ["casos-cambios-garantias"] });
      qc.invalidateQueries({ queryKey: ["mis-paquetes"] });
      return;
    }
    setRevisado(false);
    setFallo({ ...r, error: r.error || erroresDe(r)[0] || "NetSuite no confirmó la creación" });
  };

  const notas = notasDe(vista);
  const avisos = avisosDe(vista);
  const errores = erroresDe(vista);
  const creadas = notasDe(fallo).filter((n) => n.nc_ns_numero);
  const f = vista?.factura;
  const ticket = vista?.ticket ?? caso.ticket;
  const pedido = vista?.pedido ?? caso.pedido_original;

  return (
    <>
      <Button type="button" className="w-full" onClick={abrir} disabled={cargando}>
        {cargando ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <FileText className="h-4 w-4 mr-2" />}
        {cargando ? "Preparando vista previa…" : "Generar nota crédito"}
      </Button>

      <Dialog open={!!vista} onOpenChange={(o) => { if (!o && !creando) setVista(null); }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Revisar nota crédito</DialogTitle>
            <DialogDescription>
              {[ticket && `Ticket ${ticket}`, pedido && `Pedido #${pedido}`, f?.numero && `Factura ${f.numero}`].filter(Boolean).join(" · ") || "Sin datos del ticket"}
            </DialogDescription>
            {(f?.mostrador || f?.cliente) && (
              <p className="text-sm text-foreground">Facturado a: <span className="font-medium">{f?.mostrador ? "CLIENTE MOSTRADOR" : f?.cliente}</span></p>
            )}
          </DialogHeader>

          <div className="space-y-3 min-w-0">
            {notas.length >= 2 && <p className="text-sm font-medium text-foreground">Se crearán {notas.length} notas crédito, en este orden.</p>}

            {notas.map((n, i) => (
              <div key={i} data-testid="nota-credito" className="rounded-md border border-border p-3 space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-sm font-semibold text-foreground">{tituloNota(n)}</h4>
                  {bodegaNota(n) && <span className={cn(etiqueta, claseBodega(bodegaNota(n)))}>{bodegaNota(n)}</span>}
                  <span className="text-xs text-muted-foreground">{n.mueve_inventario === true ? "Entra a inventario" : "No mueve inventario"}</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border text-xs text-muted-foreground">
                        <th className="py-1.5 pr-3 text-left font-medium">Prenda</th>
                        <th className="py-1.5 pr-3 text-left font-medium">Motivo</th>
                        <th className="py-1.5 text-right font-medium whitespace-nowrap">Valor con IVA</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(n.lineas ?? []).map((l, j) => (
                        <tr key={j} className="border-b border-border last:border-b-0">
                          <td className="py-1.5 pr-3 text-foreground">{l.nombre || "—"}</td>
                          <td className="py-1.5 pr-3 text-muted-foreground">{l.motivo || "—"}</td>
                          <td className="py-1.5 text-right tabular-nums whitespace-nowrap">{l.con_iva != null ? fmtCOP(l.con_iva) : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t border-border font-semibold">
                        <td className="pt-2" colSpan={2}>Total con IVA</td>
                        <td className="pt-2 text-right tabular-nums whitespace-nowrap">{n.total_con_iva != null ? fmtCOP(n.total_con_iva) : "—"}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            ))}

            {avisos.length > 0 && (
              <div data-testid="nc-avisos" className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 space-y-1">
                {avisos.map((a, i) => <p key={i}>{a}</p>)}
              </div>
            )}
            {errores.length > 0 && (
              <div role="alert" data-testid="nc-errores" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 space-y-1">
                {errores.map((e, i) => <p key={i}>{e}</p>)}
              </div>
            )}

            {fallo && (
              <div role="alert" data-testid="nc-fallo" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 space-y-2">
                <p>{fallo.error}</p>
                {creadas.length > 0 && (
                  <>
                    <ul className="space-y-1">
                      {creadas.map((n, i) => (
                        <li key={i} className="flex items-center gap-1.5 text-emerald-700">
                          <CheckCircle2 className="h-4 w-4 shrink-0" /> {tituloNota(n)}: {n.nc_ns_numero} creada
                        </li>
                      ))}
                    </ul>
                    <p className="font-semibold">{AVISO_PARCIAL}</p>
                  </>
                )}
              </div>
            )}

            <label className="flex items-start gap-2 text-sm text-foreground">
              <Checkbox className="mt-0.5" checked={revisado} disabled={creando} onCheckedChange={(v) => setRevisado(v === true)} />
              <span>Revisé físicamente las prendas y coinciden con esta nota crédito</span>
            </label>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setVista(null)} disabled={creando}>Cancelar</Button>
            <Button type="button" onClick={confirmar} disabled={creando || !puedeConfirmar(vista, revisado)}>
              {creando && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {creando ? "Creando en NetSuite…" : "Crear en NetSuite"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

const ESTADO_CLS: Record<string, string> = {
  creada: "bg-emerald-100 text-emerald-800 border-emerald-200",
  error: "bg-red-100 text-red-800 border-red-200",
  enviando: "bg-amber-100 text-amber-800 border-amber-200",
};

/** Historial de notas crédito generadas desde Selliq para un ticket. */
export function NotasCreditoGeneradas({ ticketId }: { ticketId: string }) {
  const q = useQuery({
    queryKey: claveHistorial(ticketId),
    queryFn: async () => {
      const { data, error } = await supabase.from("reverso_nc_creadas").select("*").eq("ticket_id", ticketId).order("creado_en", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as NotaCreada[];
    },
  });
  return (
    <section>
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Notas crédito generadas desde Selliq</h3>
      {q.isLoading && <p className="text-sm text-muted-foreground">Cargando…</p>}
      {q.error && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-2 text-sm text-red-700">No se pudo cargar el historial: {errMsg(q.error)}</p>}
      {q.data?.length === 0 && <p className="text-sm text-muted-foreground">Aún no se ha generado ninguna nota crédito desde Selliq.</p>}
      <ul className="space-y-2">
        {(q.data ?? []).map((n) => (
          <li key={n.id} className="rounded-md border border-border p-3 text-sm space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex flex-wrap items-center gap-2">
                <span className={cn(etiqueta, claseBodega(bodegaHistorial(n.ubicacion_ns)))}>{bodegaHistorial(n.ubicacion_ns)}</span>
                <span className="font-medium text-foreground">{n.nc_ns_numero || "Sin número"}</span>
              </span>
              <span className={cn(etiqueta, ESTADO_CLS[n.estado] ?? "bg-muted text-muted-foreground border-border")}>{estadoHistorial(n.estado)}</span>
            </div>
            <p className="text-xs text-muted-foreground">
              {[n.valor != null && fmtCOP(n.valor), n.creado_por_email, fechaCorta(n.creado_en)].filter(Boolean).join(" · ") || "—"}
            </p>
            {n.estado === "error" && n.error && <p className="text-xs text-red-700">{n.error}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
