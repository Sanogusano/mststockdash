import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Copy, ExternalLink, Link2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { formatCOP } from "@/lib/catalogo";
import {
  ESTADOS_PEDIDO, adminUrlDraft, esEnlacePersonal, filtrarPedidos, textoCambio, unidadesItems,
  type CambioDraft, type EstadoPedido, type ItemPedido, type PedidoCatalogo,
} from "@/lib/catalogo-pedidos";

// Poner en true para reactivar "Copiar link de pago" y "Marcar pagado".
export const PAGOS_CATALOGO_HABILITADO = false;
const AVISO_PAGOS = "Temporalmente deshabilitado";

const fechaBogota = (iso: string) => new Date(iso).toLocaleString("es-CO", {
  timeZone: "America/Bogota", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true,
});

export const CHIP_ESTADO: Record<string, string> = {
  nuevo: "bg-primary/10 text-primary border-primary/30",
  draft_creado: "bg-warning/15 text-warning-foreground border-warning/40",
  pagado: "bg-success/15 text-success border-success/40",
  descartado: "bg-muted text-muted-foreground border-border",
};

export default function CatalogoPedidosPage() {
  const { session } = useAuth();
  const uid = session?.user?.id ?? null;
  const qc = useQueryClient();
  const [estados, setEstados] = useState<EstadoPedido[]>(["nuevo", "draft_creado"]);
  const [soloMios, setSoloMios] = useState(false);
  const [q, setQ] = useState("");
  const [selId, setSelId] = useState<number | null>(null);

  const pedidosQ = useQuery({
    queryKey: ["catalogo_pedidos"],
    queryFn: async () => {
      const { data, error } = await supabase.from("catalogo_pedidos").select("*").order("creado_en", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as PedidoCatalogo[];
    },
  });
  const asesorasIds = useMemo(() => [...new Set((pedidosQ.data ?? []).map((p) => p.asesora).filter(Boolean))] as string[], [pedidosQ.data]);
  const asesorasQ = useQuery({
    queryKey: ["catalogo_pedidos_asesoras", asesorasIds],
    enabled: asesorasIds.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase.from("user_profiles").select("user_id, full_name").in("user_id", asesorasIds);
      if (error) throw error;
      return new Map((data ?? []).map((r) => [r.user_id, r.full_name ?? ""]));
    },
  });
  const lista = useMemo(() => filtrarPedidos(pedidosQ.data ?? [], { estados, soloMios, uid, q }), [pedidosQ.data, estados, soloMios, uid, q]);
  const sel = (pedidosQ.data ?? []).find((p) => p.id === selId) ?? null;
  const refrescar = () => {
    qc.invalidateQueries({ queryKey: ["catalogo_pedidos"] });
    qc.invalidateQueries({ queryKey: ["catalogo_pedidos_nuevos"] });
  };

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div>
        <h1 className="text-xl font-semibold">Pedidos de catálogo</h1>
        <p className="text-sm text-muted-foreground">Pedidos enviados por clientes desde los catálogos compartidos.</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {ESTADOS_PEDIDO.map((e) => {
          const on = estados.includes(e.id);
          return (
            <button key={e.id} type="button" aria-pressed={on}
              onClick={() => setEstados(on ? estados.filter((x) => x !== e.id) : [...estados, e.id])}
              className={cn("rounded-full border px-3 py-1 text-xs", on ? "border-foreground bg-foreground text-background" : "border-border")}>
              {e.label}
            </button>
          );
        })}
        <div className="ml-2 flex items-center gap-2">
          <Switch id="solo-mios" checked={soloMios} onCheckedChange={setSoloMios} />
          <Label htmlFor="solo-mios" className="text-sm">Solo mis pedidos</Label>
        </div>
        <Input className="ml-auto w-full max-w-xs" placeholder="Buscar consecutivo, nombre o celular" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {pedidosQ.error && <p className="text-sm text-destructive">{(pedidosQ.error as Error).message}</p>}
      <div className="overflow-x-auto rounded-lg border border-border bg-card">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
            <tr><th className="p-2">Consecutivo</th><th className="p-2">Fecha</th><th className="p-2">Cliente</th><th className="p-2 text-right">Unidades</th><th className="p-2 text-right">Total</th><th className="p-2">Asesora</th><th className="p-2">Estado</th></tr>
          </thead>
          <tbody>
            {pedidosQ.isLoading && <tr><td colSpan={7} className="p-4 text-center text-muted-foreground">Cargando…</td></tr>}
            {!pedidosQ.isLoading && lista.length === 0 && <tr><td colSpan={7} className="p-4 text-center text-muted-foreground">No hay pedidos con esos filtros</td></tr>}
            {lista.map((p) => (
              <tr key={p.id} className="cursor-pointer border-t border-border hover:bg-muted/40" onClick={() => setSelId(p.id)}>
                <td className="p-2 font-medium"><span className="inline-flex items-center gap-1">{p.consecutivo}{esEnlacePersonal(p.notas) && <Link2 className="h-3.5 w-3.5 text-primary" aria-label="Enlace personal" />}</span></td>
                <td className="p-2 whitespace-nowrap">{fechaBogota(p.creado_en)}</td>
                <td className="p-2">
                  <div>{p.cliente_nombre}</div>
                  <a className="text-xs text-primary underline" href={`https://wa.me/57${p.cliente_celular}`} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>{p.cliente_celular}</a>
                </td>
                <td className="p-2 text-right">{unidadesItems(p.items)}</td>
                <td className="p-2 text-right">{formatCOP(p.total)}</td>
                <td className="p-2">{p.asesora ? asesorasQ.data?.get(p.asesora) || "—" : "—"}</td>
                <td className="p-2"><EstadoChip estado={p.estado} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Detalle pedido={sel} onClose={() => setSelId(null)} onCambio={refrescar} />
    </div>
  );
}

const EstadoChip = ({ estado }: { estado: string }) => (
  <span className={cn("rounded-full border px-2 py-0.5 text-xs", CHIP_ESTADO[estado] ?? CHIP_ESTADO.descartado)}>
    {ESTADOS_PEDIDO.find((e) => e.id === estado)?.label ?? estado}
  </span>
);

function Detalle({ pedido, onClose, onCambio }: { pedido: PedidoCatalogo | null; onClose: () => void; onCambio: () => void }) {
  const [cambios, setCambios] = useState<CambioDraft[] | null>(null);
  const [draft, setDraft] = useState<{ nombre?: string; admin_url?: string; invoice_url?: string } | null>(null);
  const [motivo, setMotivo] = useState("");
  const [descartando, setDescartando] = useState(false);
  const [ocupado, setOcupado] = useState(false);

  const cerrar = () => { setCambios(null); setDraft(null); setMotivo(""); setDescartando(false); onClose(); };

  const crearDraft = async (confirmar = false) => {
    if (!pedido) return;
    setOcupado(true);
    const { data, error } = await supabase.functions.invoke("catalogo-draft-crear", { body: { pedido_id: pedido.id, ...(confirmar ? { confirmar: true } : {}) } });
    setOcupado(false);
    if (error) { toast.error(error.message); return; }
    if (data?.requiere_confirmar) { setCambios(data.cambios ?? []); return; }
    if (data?.ok) {
      setCambios(null);
      setDraft(data.draft ?? null);
      toast.success(`Draft ${data.draft?.nombre ?? ""} creado`);
      onCambio();
      return;
    }
    toast.error(data?.error ?? "No se pudo crear el draft");
  };
  const cambiarEstado = async (estado: EstadoPedido, notas?: string) => {
    if (!pedido) return;
    setOcupado(true);
    const { error } = await supabase.rpc("catalogo_pedido_estado", { p_id: pedido.id, p_estado: estado, p_notas: notas?.trim() || undefined });
    setOcupado(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Pedido actualizado");
    setDescartando(false); setMotivo("");
    onCambio();
  };
  const copiar = async (txt: string | null | undefined) => {
    if (!txt) { toast.error("No hay link de pago"); return; }
    try { await navigator.clipboard.writeText(txt); toast.success("Link de pago copiado"); } catch { toast.error("No se pudo copiar"); }
  };

  const items = (pedido?.items ?? []) as ItemPedido[];
  const adminUrl = draft?.admin_url ?? (pedido ? adminUrlDraft(pedido.shopify_draft_id) : null);
  const invoice = draft?.invoice_url ?? pedido?.shopify_invoice_url;

  return (
    <Sheet open={!!pedido} onOpenChange={(v) => { if (!v) cerrar(); }}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        {pedido && (
          <>
            <SheetHeader>
              <SheetTitle className="flex items-center gap-2">Pedido {pedido.consecutivo} <EstadoChip estado={pedido.estado} /></SheetTitle>
              <SheetDescription>{fechaBogota(pedido.creado_en)} · catálogo {pedido.slug}</SheetDescription>
            </SheetHeader>
            <div className="mt-4 space-y-4 text-sm">
              <div className="rounded-md border border-border p-3">
                <p className="font-medium">{pedido.cliente_nombre}</p>
                <p className="text-muted-foreground">{pedido.cliente_email}</p>
                <a className="text-primary underline" href={`https://wa.me/57${pedido.cliente_celular}`} target="_blank" rel="noreferrer">{pedido.cliente_celular}</a>
              </div>
              <div className="divide-y divide-border rounded-md border border-border">
                {items.map((i, k) => (
                  <div key={`${i.sku ?? k}`} className="flex gap-3 p-2">
                    {i.imagen ? <img src={i.imagen} alt={i.nombre} className="h-16 w-12 rounded object-cover" /> : <div className="h-16 w-12 rounded bg-muted" />}
                    <div className="min-w-0 flex-1">
                      <p className="font-medium leading-tight">{i.nombre}</p>
                      <p className="text-xs text-muted-foreground">{[i.color, i.talla && `Talla ${i.talla}`].filter(Boolean).join(" · ")}</p>
                      <p className="text-xs">{i.cantidad} × {formatCOP(i.precio)}</p>
                    </div>
                    <p className="font-medium">{formatCOP(Number(i.precio) * Number(i.cantidad))}</p>
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-base font-bold"><span>Total</span><span>{formatCOP(pedido.total)}</span></div>
              {pedido.notas && <p className="rounded-md bg-muted p-2 text-xs"><span className="font-medium">Notas:</span> {pedido.notas}</p>}

              {cambios && (
                <div className="space-y-2 rounded-md border border-warning bg-warning/10 p-3">
                  <p className="font-medium">Hay cambios frente al pedido:</p>
                  <ul className="list-disc pl-5 text-xs">{cambios.map((c, k) => <li key={k}>{textoCambio(c)}</li>)}</ul>
                  <div className="flex gap-2">
                    <Button size="sm" disabled={ocupado} onClick={() => crearDraft(true)}>Crear con estos cambios</Button>
                    <Button size="sm" variant="outline" onClick={() => setCambios(null)}>Cancelar</Button>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {pedido.estado === "nuevo" && !cambios && !draft && (
                  <Button disabled={ocupado} onClick={() => crearDraft(false)}>{ocupado ? "Creando…" : "Crear draft en Shopify"}</Button>
                )}
                {(pedido.estado === "draft_creado" || draft) && (
                  <>
                    {(draft?.nombre || pedido.shopify_draft_name) && <p className="w-full text-xs text-muted-foreground">Draft {draft?.nombre ?? pedido.shopify_draft_name}</p>}
                    {adminUrl && <Button variant="outline" asChild><a href={adminUrl} target="_blank" rel="noreferrer"><ExternalLink className="mr-1 h-4 w-4" />Abrir en Shopify</a></Button>}
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="inline-flex">
                          <Button variant="outline" disabled={!PAGOS_CATALOGO_HABILITADO} onClick={() => copiar(invoice)}><Copy className="mr-1 h-4 w-4" />Copiar link de pago</Button>
                        </span>
                      </TooltipTrigger>
                      {!PAGOS_CATALOGO_HABILITADO && <TooltipContent>{AVISO_PAGOS}</TooltipContent>}
                    </Tooltip>
                    {pedido.estado === "draft_creado" && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="inline-flex">
                            <Button disabled={ocupado || !PAGOS_CATALOGO_HABILITADO} onClick={() => cambiarEstado("pagado")}>Marcar pagado</Button>
                          </span>
                        </TooltipTrigger>
                        {!PAGOS_CATALOGO_HABILITADO && <TooltipContent>{AVISO_PAGOS}</TooltipContent>}
                      </Tooltip>
                    )}
                  </>
                )}
                {(pedido.estado === "nuevo" || pedido.estado === "draft_creado") && !descartando && (
                  <Button variant="ghost" className="text-destructive" onClick={() => setDescartando(true)}>Descartar</Button>
                )}
                {(pedido.estado === "pagado" || pedido.estado === "descartado") && (
                  <Button variant="outline" disabled={ocupado} onClick={() => cambiarEstado("nuevo")}>Volver a nuevo</Button>
                )}
              </div>
              {descartando && (
                <div className="space-y-2 rounded-md border border-border p-3">
                  <Label htmlFor="motivo">Motivo (opcional)</Label>
                  <Textarea id="motivo" value={motivo} maxLength={500} onChange={(e) => setMotivo(e.target.value)} />
                  <div className="flex gap-2">
                    <Button size="sm" variant="destructive" disabled={ocupado} onClick={() => cambiarEstado("descartado", motivo)}>Confirmar descarte</Button>
                    <Button size="sm" variant="outline" onClick={() => setDescartando(false)}>Cancelar</Button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
