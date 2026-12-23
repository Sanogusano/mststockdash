import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check, Copy, ExternalLink, Search } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { LoadingState } from "@/components/dashboard/LoadingState";
import { cn } from "@/lib/utils";
import { fmtCOP, fmtInt } from "@/lib/finanzas-format";
import { hoyBogota, restarDias } from "@/lib/cambios-garantias";
import {
  BANDEJAS, DIAS_CASOS, buscarCasos, casosDeBandeja, contarBandejas, datoPaso, fechaCorta, indicePasoActual,
  nivelDias, normalizarCasos, urlPedidoShopify, type Bandeja, type Caso,
} from "@/lib/casos-cambios";
import { errMsg, useParamsUrl } from "./useParamsUrl";
import { GenerarNotaCredito, NotasCreditoGeneradas } from "./NotaCredito";
import { BotonImprimirNotaCredito } from "./ImprimirNotaCredito";
import { GestionarCambio } from "./GestionarCambio";
import { RevisarContenidoSheet } from "./RevisarContenido";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { ACCION_NOVEDAD, ACCION_REVISAR, esMiCaso, nombreAsignado, rolPuedeRevisarContenido } from "@/lib/recibir-paquetes";
import { RecibirPaqueteCaso } from "./RecibirPaqueteCaso";
import { EstadoSincronizacionReverso } from "./EstadoSincronizacionReverso";

const CLASE_CLS: Record<string, string> = {
  Talla: "bg-blue-100 text-blue-800 border-blue-200",
  "Garantía": "bg-red-100 text-red-800 border-red-200",
};
const textoDias = (d: number | null | undefined) => (d == null ? "—" : `${fmtInt(d)} ${Number(d) === 1 ? "día" : "días"}`);

function EtiquetaClase({ clase }: { clase: string | null | undefined }) {
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
      CLASE_CLS[clase ?? ""] ?? "bg-muted text-muted-foreground border-border")}>
      {clase || "Otro"}
    </span>
  );
}

export function CasosTab() {
  const [sp, cambiar] = useParamsUrl();
  const bandeja = (BANDEJAS.find((b) => b.key === sp.get("bandeja"))?.key ?? "por_atender") as Bandeja;
  const buscar = sp.get("q") ?? "";
  const abierto = sp.get("caso");
  const soloMios = sp.get("mios") === "1";
  const correo = useAuth().session?.user?.email;
  const hasta = hoyBogota();
  const desde = restarDias(hasta, DIAS_CASOS);

  const q = useQuery({
    queryKey: ["casos-cambios-garantias", desde, hasta],
    queryFn: async () => {
      const { data, error } = await (supabase.rpc as any)("casos_cambios_garantias", { p_desde: desde, p_hasta: hasta });
      if (error) throw error;
      return normalizarCasos(data);
    },
  });
  const casos = q.data;
  const encontrados = useMemo(() => {
    const e = buscarCasos(casos ?? [], buscar);
    return soloMios ? e.filter((c) => esMiCaso(c.asignado_email, correo)) : e;
  }, [casos, buscar, soloMios, correo]);
  const conteo = useMemo(() => contarBandejas(encontrados), [encontrados]);
  const lista = useMemo(() => casosDeBandeja(encontrados, bandeja), [encontrados, bandeja]);
  const caso = useMemo(() => (abierto ? (casos ?? []).find((c) => c.ticket_id === abierto) ?? null : null), [casos, abierto]);

  return (
    <div className="space-y-4 min-w-0">
      <EstadoSincronizacionReverso variante="banner" />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Bandeja" className="inline-flex max-w-full overflow-x-auto rounded-lg border border-border bg-muted/40 p-1">
          {BANDEJAS.map((b) => (
            <button key={b.key} type="button" aria-pressed={bandeja === b.key} onClick={() => cambiar({ bandeja: b.key === "por_atender" ? null : b.key })}
              className={cn("flex items-center gap-2 rounded-md px-3 sm:px-4 py-2 text-sm font-medium whitespace-nowrap transition",
                bandeja === b.key ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
              {b.label}
              <span className={cn("rounded-full px-2 py-0.5 text-xs tabular-nums",
                bandeja === b.key ? "bg-foreground text-background" : "bg-muted text-muted-foreground")}>
                {casos ? fmtInt(conteo[b.key]) : "–"}
              </span>
            </button>
          ))}
        </div>
        <Button type="button" variant={soloMios ? "default" : "outline"} size="sm" className="h-9" aria-pressed={soloMios}
          onClick={() => cambiar({ mios: soloMios ? null : "1" })}>
          Mis casos
        </Button>
        <div className="relative w-full sm:w-96 sm:ml-auto">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input aria-label="Buscar caso" placeholder="Cliente, correo, documento, pedido o ticket…" className="h-9 pl-8"
            value={buscar} onChange={(e) => cambiar({ q: e.target.value || null })} />
        </div>
      </div>

      {q.error && (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          No se pudieron cargar los casos: {errMsg(q.error)}
        </div>
      )}
      {q.isLoading && <LoadingState rows={6} message="Cargando casos…" />}

      {casos && (
        <Card className="min-w-0 overflow-hidden">
          <div className="hidden sm:grid grid-cols-[minmax(0,1.2fr)_100px_90px_minmax(0,1.6fr)_110px] gap-3 border-b border-border bg-muted/30 px-4 py-2 text-xs font-medium text-muted-foreground">
            <span>Cliente</span><span>Tipo</span><span>Días abierto</span><span>Próxima acción</span><span>Asignado a</span>
          </div>
          {lista.length === 0 && (
            <p className="py-10 text-center text-sm text-muted-foreground">
              {buscar ? "Ningún caso coincide con la búsqueda en esta bandeja." : soloMios ? "No tienes casos asignados en esta bandeja." : "No hay casos en esta bandeja."}
            </p>
          )}
          <ul className="divide-y divide-border">
            {lista.map((c) => {
              const nivel = nivelDias(c.dias_abierto, c.bandeja);
              return (
                <li key={c.ticket_id}>
                  <button type="button" onClick={() => cambiar({ caso: c.ticket_id })}
                    className="grid w-full grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1.2fr)_100px_90px_minmax(0,1.6fr)_110px] items-center gap-x-3 gap-y-1.5 px-4 py-3 text-left transition hover:bg-muted/40 focus-visible:bg-muted/40 focus-visible:outline-none">
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-foreground">{c.cliente_nombre || "Sin nombre"}</span>
                      <span className="block text-xs text-muted-foreground">{c.pedido_original ? `Pedido #${c.pedido_original}` : "Sin pedido"}</span>
                    </span>
                    <span><EtiquetaClase clase={c.clase} /></span>
                    <span className={cn("order-4 sm:order-none text-sm tabular-nums whitespace-nowrap text-muted-foreground",
                      nivel === "ambar" && "text-amber-600 font-semibold", nivel === "rojo" && "text-red-600 font-semibold")}>
                      {textoDias(c.dias_abierto)}
                    </span>
                    <span className={cn("order-3 sm:order-none min-w-0 text-sm font-semibold", c.proxima_accion === ACCION_NOVEDAD ? "text-red-600" : "text-foreground")}>{c.proxima_accion || "—"}</span>
                    <span data-testid="asignado-a" className="order-5 sm:order-none col-span-2 sm:col-span-1 min-w-0 truncate text-xs sm:text-sm text-muted-foreground">
                      {nombreAsignado(c.asignado_email)
                        ? <><span className="sm:hidden">Asignado a </span>{nombreAsignado(c.asignado_email)}</>
                        : <span className="hidden sm:inline">—</span>}
                    </span>
                  </button>
                  {c.nc_ns_numero && (
                    <div className="flex justify-end border-t border-border/60 bg-muted/10 px-4 py-1.5">
                      <BotonImprimirNotaCredito numero={c.nc_ns_numero} compacto />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      <Sheet open={!!abierto} onOpenChange={(o) => !o && cambiar({ caso: null })}>
        <SheetContent side="right" className="w-full sm:max-w-xl overflow-y-auto">
          {caso ? <DetalleCaso caso={caso} alRevisar={() => cambiar({ revisar: caso.ticket_id })} /> : (
            <SheetHeader>
              <SheetTitle>Caso</SheetTitle>
              <SheetDescription>{q.isLoading ? "Cargando…" : "Este caso no está en los últimos 120 días."}</SheetDescription>
            </SheetHeader>
          )}
        </SheetContent>
      </Sheet>
      <RevisarContenidoSheet />
    </div>
  );
}

function DetalleCaso({ caso: c, alRevisar }: { caso: Caso; alRevisar: () => void }) {
  const { role } = useUserRole();
  const linea = c.linea_tiempo ?? [];
  const actual = indicePasoActual(linea);
  const urlOriginal = urlPedidoShopify(c.pedido_original_shopify_id);
  const urlNuevo = urlPedidoShopify(c.pedido_nuevo_shopify_id);
  const fechaReembolso = fechaCorta(c.reembolso?.fecha);
  return (
    <div className="space-y-6">
      <SheetHeader className="space-y-2 text-left">
        <div className="flex flex-wrap items-center gap-2 pr-6">
          <SheetTitle>{c.cliente_nombre || "Sin nombre"}</SheetTitle>
          <EtiquetaClase clase={c.clase} />
        </div>
        <SheetDescription>
          {[c.ticket && `Ticket ${c.ticket}`, c.pedido_original && `Pedido #${c.pedido_original}`, `${textoDias(c.dias_abierto)} abierto`].filter(Boolean).join(" · ")}
        </SheetDescription>
        <div className="rounded-md border border-border bg-muted/40 p-3">
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Próxima acción</p>
          <p className={cn("text-base font-semibold", c.proxima_accion === ACCION_NOVEDAD ? "text-red-600" : "text-foreground")}>{c.proxima_accion || "—"}</p>
        </div>
        <RecibirPaqueteCaso caso={c} />
        {c.proxima_accion === ACCION_REVISAR && rolPuedeRevisarContenido(role) && (
          <Button type="button" className="w-full" onClick={alRevisar}>Revisar contenido</Button>
        )}
        <GenerarNotaCredito caso={c} />
        <BotonImprimirNotaCredito numero={c.nc_ns_numero} />
      </SheetHeader>

      <GestionarCambio ticketId={c.ticket_id} cliente={c.cliente_nombre} />

      <Seccion titulo="Línea de tiempo">
        <ol>
          {linea.map((p, i) => {
            const hecho = p.hecho === true;
            const esActual = i === actual;
            const dato = datoPaso(p);
            const fecha = fechaCorta(p.fecha);
            return (
              <li key={`${p.paso}-${i}`} className="relative flex gap-3 pb-4 last:pb-0" aria-current={esActual ? "step" : undefined}>
                {i < linea.length - 1 && <span className="absolute left-[11px] top-6 bottom-0 w-px bg-border" aria-hidden />}
                <span aria-hidden className={cn("relative z-[1] flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 bg-background",
                  hecho ? "border-emerald-500 bg-emerald-500 text-white" : "border-muted-foreground/30",
                  esActual && "ring-2 ring-amber-300 ring-offset-2 ring-offset-background")}>
                  {hecho && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                </span>
                <div className="min-w-0 pt-0.5 text-sm">
                  <p className="flex flex-wrap items-center gap-2">
                    <span className={cn("font-medium", hecho || esActual ? "text-foreground" : "text-muted-foreground")}>{p.paso}</span>
                    {esActual && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">Paso actual</span>}
                  </p>
                  {(dato || fecha) && <p className="text-xs text-muted-foreground">{[dato, fecha].filter(Boolean).join(" · ")}</p>}
                </div>
              </li>
            );
          })}
          {linea.length === 0 && <li className="text-sm text-muted-foreground">Sin pasos registrados.</li>}
        </ol>
      </Seccion>

      <Seccion titulo="Datos del cliente">
        <Copiable etiqueta="Nombre" valor={c.cliente_nombre} />
        <Copiable etiqueta="Correo" valor={c.cliente_email} />
        <Copiable etiqueta="Documento" valor={c.cliente_documento} />
        <Copiable etiqueta="Teléfono" valor={c.cliente_telefono} />
        {c.factura_es_mostrador
          ? <p className="mt-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">Facturado a CLIENTE MOSTRADOR</p>
          : c.factura_ns_cliente && <p className="mt-2 text-xs text-muted-foreground">Facturado a: {c.factura_ns_cliente}</p>}
      </Seccion>

      <Seccion titulo="Documentos">
        <Fila etiqueta="Pedido original">
          {c.pedido_original ? <Enlace url={urlOriginal} texto={`#${c.pedido_original}`} /> : "—"}
        </Fila>
        <Fila etiqueta="Factura">{c.factura_ns_numero || "Sin factura"}</Fila>
        <Fila etiqueta="Nota crédito">
          {c.nc_ns_numero
            ? [c.nc_ns_numero, c.nc_ns_valor != null && fmtCOP(c.nc_ns_valor), c.nc_ns_ubicacion, c.nc_ns_aplicada ? "Aplicada" : "Sin aplicar"].filter(Boolean).join(" · ")
            : "Sin nota crédito"}
        </Fila>
        {c.pedido_nuevo && <Fila etiqueta="Pedido nuevo"><Enlace url={urlNuevo} texto={`#${c.pedido_nuevo}`} /></Fila>}
        {c.reembolso && (
          <Fila etiqueta="Reembolso">{[fmtCOP(c.reembolso.valor), fechaReembolso].filter(Boolean).join(" · ")}</Fila>
        )}
      </Seccion>

      <NotasCreditoGeneradas ticketId={c.ticket_id} />

      <Seccion titulo="Prendas">
        <div className="space-y-2">
          {(c.prendas ?? []).map((p, i) => (
            <div key={`${p.sku}-${i}`} className="rounded-md border border-border p-3 text-sm space-y-1">
              <div className="flex items-start justify-between gap-3">
                <p className="font-medium text-foreground">{p.nombre || "Sin nombre"}</p>
                {p.precio_pagado != null && <p className="tabular-nums whitespace-nowrap">{fmtCOP(p.precio_pagado)}</p>}
              </div>
              {p.motivo && <p className="text-xs text-muted-foreground">{p.motivo}</p>}
              {p.comentario && <p className="text-xs italic text-muted-foreground">“{p.comentario}”</p>}
              {p.nombre_nuevo && <p className="text-xs"><span className="text-muted-foreground">Pidió a cambio: </span>{p.nombre_nuevo}</p>}
            </div>
          ))}
          {(c.prendas ?? []).length === 0 && <p className="text-sm text-muted-foreground">Sin prendas registradas.</p>}
        </div>
      </Seccion>

      {c.url_reverso && (
        <Button asChild variant="secondary" className="w-full">
          <a href={c.url_reverso} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="h-4 w-4 mr-2" /> Ver en Reversso
          </a>
        </Button>
      )}
    </div>
  );
}

function Seccion({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{titulo}</h3>
      {children}
    </section>
  );
}

function Fila({ etiqueta, children }: { etiqueta: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-border py-2 text-sm last:border-b-0">
      <span className="shrink-0 text-muted-foreground">{etiqueta}</span>
      <span className="min-w-0 break-words text-right text-foreground">{children}</span>
    </div>
  );
}

function Enlace({ url, texto }: { url: string | null; texto: string }) {
  if (!url) return <>{texto}</>;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium underline underline-offset-2 hover:text-primary">
      {texto} <ExternalLink className="h-3 w-3" />
    </a>
  );
}

function Copiable({ etiqueta, valor }: { etiqueta: string; valor: string | null | undefined }) {
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(String(valor));
      toast.success(`${etiqueta} copiado`);
    } catch (e) {
      toast.error(`No se pudo copiar: ${errMsg(e)}`);
    }
  };
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border py-1.5 text-sm last:border-b-0">
      <span className="shrink-0 text-muted-foreground">{etiqueta}</span>
      <span className="flex min-w-0 items-center gap-1">
        <span className="min-w-0 break-all text-right text-foreground">{valor || "—"}</span>
        {valor && (
          <Button type="button" size="icon" variant="ghost" className="h-7 w-7 shrink-0" aria-label={`Copiar ${etiqueta.toLowerCase()}`} onClick={copiar}>
            <Copy className="h-3.5 w-3.5" />
          </Button>
        )}
      </span>
    </div>
  );
}
