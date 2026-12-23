import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useUserRole } from "@/hooks/useUserRole";
import { fmtCOP } from "@/lib/finanzas-format";
import {
  aplicadoTallaPara, cambiosTallaDesdeAplicados, descuentoValido, excedenteCambio, invocarGestionCambio,
  resumenPedido, rolPuedeGestionarCambio, origenTallaAplicado, tallaCambioAplicado, textoConfirmarParcial, tipoGestion,
  type ArticuloCambio, type CambioTalla, type CambioTallaSugerido, type OpcionCambio, type PreparacionCambio, type WhatsappCambio,
} from "@/lib/gestionar-cambio";
import { errMsg } from "./useParamsUrl";

export function GestionarCambio({ ticketId, cliente }: { ticketId: string; cliente?: string | null }) {
  const { role } = useUserRole();
  return rolPuedeGestionarCambio(role) ? <ContenidoGestion key={ticketId} ticketId={ticketId} cliente={cliente} /> : null;
}

function ContenidoGestion({ ticketId, cliente }: { ticketId: string; cliente?: string | null }) {
  const qc = useQueryClient();
  const [dialogo, setDialogo] = useState<"draft" | "parcial" | "saldo" | null>(null);
  const [paso, setPaso] = useState<"opcion" | "confirmar">("confirmar");
  const [opcion, setOpcion] = useState<OpcionCambio>("cliente_paga");
  const [descuento, setDescuento] = useState("");
  const [resultado, setResultado] = useState<PreparacionCambio | null>(null);
  const [fallo, setFallo] = useState<string | null>(null);
  const [cambiosTalla, setCambiosTalla] = useState<CambioTalla[]>([]);
  const [seleccionesTalla, setSeleccionesTalla] = useState<Record<string, string>>({});
  const q = useQuery({ queryKey: ["gestionar-cambio", ticketId], staleTime: 0, refetchOnWindowFocus: false, retry: false,
    queryFn: async () => {
      const respuesta = await invocarGestionCambio({ modo: "preparar", ticket_id: ticketId,
        ...(cambiosTalla.length ? { cambios_talla: cambiosTalla } : {}) });
      if (respuesta.ok === false) toast.error(respuesta.error || respuesta.errores?.join(" · ") || respuesta.mensaje || "No se pudo preparar el cambio");
      return respuesta;
    } });
  const p = q.data;
  const sugeridosTalla = p?.cambios_talla_sugeridos ?? [];
  const aplicadosTalla = p?.cambios_talla_aplicados ?? [];
  const cambiosTallaActivos = cambiosTalla.length ? cambiosTalla : cambiosTallaDesdeAplicados(aplicadosTalla);
  useEffect(() => {
    const aplicados = cambiosTallaDesdeAplicados(q.data?.cambios_talla_aplicados);
    if (aplicados.length) setCambiosTalla(aplicados);
  }, [q.data?.cambios_talla_aplicados]);
  const diferencia = Number(p?.diferencia ?? 0);
  const valido = opcion !== "descuento" || descuentoValido(descuento, diferencia);
  const importeDescuento = opcion === "descuento" ? Number(descuento) : 0;
  const excedente = excedenteCambio(diferencia, opcion, Number.isFinite(importeDescuento) ? importeDescuento : 0);
  const gestiones = p?.gestiones ?? [];
  const hayDraft = gestiones.some((g) => tipoGestion(g) === "draft") || !!resultado?.draft;
  const haySaldo = gestiones.some((g) => tipoGestion(g) === "saldo") || !!resultado?.saldo;
  const validacionTalla = useMutation({
    mutationFn: (cambios: CambioTalla[]) => invocarGestionCambio({ modo: "preparar", ticket_id: ticketId, cambios_talla: cambios }),
    onSuccess: (r, cambios) => {
      if (r.ok === false) {
        toast.error(r.error || r.errores?.join(" · ") || r.mensaje || "No se pudo validar la talla");
        return;
      }
      setCambiosTalla(cambios);
      qc.setQueryData(["gestionar-cambio", ticketId], r);
    },
    onError: (e) => toast.error(errMsg(e)),
  });
  const payloadTalla = cambiosTallaActivos.length ? { cambios_talla: cambiosTallaActivos } : {};
  const accion = useMutation({
    mutationFn: () => invocarGestionCambio(dialogo === "saldo"
      ? { modo: "saldo_favor", ticket_id: ticketId }
      : dialogo === "parcial" ? { modo: "crear_draft", ticket_id: ticketId, parcial: true, ...payloadTalla }
      : { modo: "crear_draft", ticket_id: ticketId, opcion, descuento_valor: importeDescuento, ...payloadTalla }),
    onSuccess: (r) => {
      if (r.ok !== true) {
        const mensaje = r.error || r.errores?.join(" · ") || r.mensaje || "No se pudo gestionar el cambio";
        setFallo(mensaje); toast.error(mensaje); return;
      }
      setResultado(r); setDialogo(null); setFallo(null); toast.success(r.mensaje || "Cambio gestionado");
      void qc.invalidateQueries({ queryKey: ["casos-cambios-garantias"] });
      void qc.invalidateQueries({ queryKey: ["mis-paquetes"] });
    },
    onError: (e) => { setFallo(errMsg(e)); toast.error(errMsg(e)); },
    onSettled: () => { void q.refetch(); },
  });
  const reenvio = useMutation({
    mutationFn: () => invocarGestionCambio({ modo: "reenviar_whatsapp", ticket_id: ticketId }),
    onSuccess: (r) => {
      const mensaje = r.mensaje || (r.ok === false ? "No se pudo reenviar el WhatsApp" : "WhatsApp reenviado");
      if (r.ok === false) toast.error(mensaje); else toast.success(mensaje);
    },
    onError: (e) => toast.error(errMsg(e)),
    onSettled: () => { void qc.invalidateQueries({ queryKey: ["gestionar-cambio"] }); },
  });
  const abrir = (tipo: "draft" | "parcial" | "saldo") => {
    setFallo(null); setOpcion("cliente_paga"); setDescuento("");
    setPaso(tipo === "draft" && p?.requiere_opcion ? "opcion" : "confirmar"); setDialogo(tipo);
  };
  const seleccionTalla = (sugerido: CambioTallaSugerido) => {
    const sku = sugerido.devuelta.sku ?? "";
    return seleccionesTalla[sku] ?? sugerido.sugerida ?? "";
  };
  const validarTalla = (sugerido: CambioTallaSugerido) => {
    const skuDevuelta = sugerido.devuelta.sku;
    const skuNuevo = seleccionTalla(sugerido);
    if (!skuDevuelta || !skuNuevo) return;
    validacionTalla.mutate([
      ...cambiosTallaActivos.filter((c) => c.sku_devuelta !== skuDevuelta),
      { sku_devuelta: skuDevuelta, sku_nuevo: skuNuevo },
    ]);
  };
  const cambiarTalla = (skuDevuelta: string) => {
    setSeleccionesTalla((prev) => {
      const next = { ...prev };
      delete next[skuDevuelta];
      return next;
    });
    validacionTalla.mutate(cambiosTallaActivos.filter((c) => c.sku_devuelta !== skuDevuelta));
  };
  const nombreCliente = typeof p?.cliente === "string" ? p.cliente : p?.cliente?.nombre || cliente || "el cliente";
  const pago = p?.pago_original;
  const puedeAccion = p?.ok === true && !q.isFetching && !accion.isPending && !validacionTalla.isPending;
  const pagoDraft = Number(resultado?.total_a_pagar ?? resultado?.draft?.total_a_pagar ?? 0);
  const resumen = resumenPedido(resultado, fmtCOP);
  const saldoPendiente = Number(resultado?.saldo_pendiente ?? 0);
  const disponibles = Number(p?.prendas_disponibles ?? 0);
  return (
    <section aria-label="Gestionar cambio" className="min-w-0 space-y-3 rounded-lg border p-4">
      <h3 className="font-semibold">Gestionar cambio</h3>
      {q.isLoading && <p className="text-sm text-muted-foreground">Preparando cambio…</p>}
      {q.error && <div role="alert" className="text-sm text-red-700">{errMsg(q.error)} <Button variant="outline" size="sm" onClick={() => void q.refetch()}>Reintentar</Button></div>}
      {p && <>
        {p.ok !== true && <p role="alert" className="text-sm text-red-700">{p.error || p.mensaje || "No se pudo preparar el cambio"}</p>}
        {sugeridosTalla.filter((s) => !aplicadoTallaPara(s.devuelta.sku, aplicadosTalla)).map((sugerido, i) => (
          <TarjetaCambioTalla key={sugerido.devuelta.sku ?? i} sugerido={sugerido}
            seleccion={seleccionTalla(sugerido)} validando={validacionTalla.isPending}
            onSeleccion={(skuNuevo) => {
              const skuDevuelta = sugerido.devuelta.sku;
              if (skuDevuelta) setSeleccionesTalla((prev) => ({ ...prev, [skuDevuelta]: skuNuevo }));
            }}
            onValidar={() => validarTalla(sugerido)} />
        ))}
        <div className="space-y-2">{(p.prendas ?? []).map((prenda, i) => {
          const aplicado = aplicadoTallaPara(prenda.devuelta?.sku, aplicadosTalla);
          return <div key={prenda.devuelta?.sku ?? i} className="space-y-2">
            {aplicado && <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm">
              <span className="font-medium text-green-700">Talla validada: {tallaCambioAplicado(aplicado)} ({origenTallaAplicado(aplicado)})</span>
              <Button type="button" variant="link" size="sm" className="h-auto p-0 text-green-800" disabled={validacionTalla.isPending}
                onClick={() => cambiarTalla(aplicado.sku_devuelta)}>Cambiar</Button>
            </div>}
            <div className="grid gap-2 rounded-md border p-3 text-sm sm:grid-cols-[1fr_auto_1fr]">
              <Articulo articulo={prenda.devuelta} etiqueta="Devuelta" />
              <span aria-hidden className="text-muted-foreground">→</span>
              <Articulo articulo={prenda.nueva} etiqueta="Nueva" />
            </div>
          </div>;
        })}</div>
        <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-3">
          {[ ["Crédito del cliente", p.credito], ["Total de lo nuevo", p.total_nuevo], ["Diferencia", p.diferencia] ].map(([label, value]) => (
            <div key={String(label)} className="rounded-md bg-muted/40 p-2"><dt className="text-muted-foreground">{label}</dt><dd className="font-semibold">{value != null ? fmtCOP(Number(value)) : "—"}</dd></div>
          ))}
        </dl>
        <div className="space-y-1 break-words text-sm"><p className="font-medium">Pago original</p>{pago?.length ? pago.map((item, i) => <p key={i}>{[item.medio, item.autorizacion || item.id, item.valor != null ? fmtCOP(item.valor) : null].filter(Boolean).join(" · ") || "Sin información"}</p>) : <p>Sin información</p>}</div>
        {(p.errores ?? []).map((e, i) => <p role="alert" key={i} className="text-sm text-red-700">{e}</p>)}
        {(p.avisos ?? []).map((a, i) => <p key={i} className="text-sm text-amber-700">{a}</p>)}
        {gestiones.map((g, i) => {
          const esSaldo = tipoGestion(g) === "saldo";
          return <div key={i} className="space-y-2 rounded-md border p-3 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <p className="min-w-0 flex-1 break-words">{esSaldo ? `Saldo a favor: ${fmtCOP(g.saldo ?? g.valor ?? 0)}` : g.nombre || g.draft_nombre || "Pedido de cambio"}{g.shopify_url && <> · <Enlace url={g.shopify_url}>Ver en Shopify</Enlace></>}</p>
              {esSaldo && <Button type="button" size="sm" variant="outline" disabled={reenvio.isPending} onClick={() => reenvio.mutate()}>{reenvio.isPending ? "Reenviando…" : "Reenviar WhatsApp"}</Button>}
            </div>
            {esSaldo && <EstadoWhatsapp whatsapp={g.whatsapp} mensajeCliente={g.mensaje_cliente} />}
          </div>;
        })}
        <div className="flex flex-wrap gap-2">
          {!hayDraft && <Button disabled={!puedeAccion || !p.puede_crear_draft} onClick={() => abrir("draft")}>Crear pedido de cambio</Button>}
          {!hayDraft && !p.puede_crear_draft && p.puede_crear_parcial && <Button variant="secondary" disabled={!puedeAccion} onClick={() => abrir("parcial")}>Crear pedido con lo disponible</Button>}
          {!haySaldo && <Button variant="outline" disabled={!puedeAccion || !p.puede_dar_saldo} onClick={() => abrir("saldo")}>Dar saldo a favor</Button>}
        </div>
      </>}
      {resultado && <div role="status" className="space-y-2 rounded-md bg-muted/40 p-3 text-sm">
        <p>{resultado.mensaje || "Cambio gestionado"}</p>
        {resumen && <p className="font-medium">{resumen}</p>}
        {saldoPendiente > 0 && !haySaldo && <div className="flex flex-wrap items-center gap-2 rounded-md border border-amber-300 bg-amber-50 p-2 text-amber-900">
          <p className="min-w-0 flex-1">Falta dar el saldo a favor de {fmtCOP(saldoPendiente)} por las prendas sin stock</p>
          <Button type="button" size="sm" variant="outline" className="bg-background text-foreground" disabled={!puedeAccion} onClick={() => abrir("saldo")}>Dar saldo a favor</Button>
        </div>}
        <EstadoWhatsapp whatsapp={resultado.whatsapp} mensajeCliente={resultado.mensaje_cliente} />
        <div className="flex flex-wrap gap-3">
          {resultado.draft?.url && <Enlace url={resultado.draft.url}>Abrir en Shopify</Enlace>}
          {resultado.draft?.invoice_url && pagoDraft > 0 && <Button size="sm" variant="outline" onClick={async () => {
            try { await navigator.clipboard.writeText(resultado.draft!.invoice_url!); toast.success("Enlace de pago copiado"); } catch (e) { toast.error(`No se pudo copiar: ${errMsg(e)}`); }
          }}>Copiar enlace de pago</Button>}
          {resultado.saldo?.url && <Enlace url={resultado.saldo.url}>Ver cliente en Shopify</Enlace>}
        </div>
      </div>}
      <Dialog open={dialogo !== null} onOpenChange={(open) => { if (!open && !accion.isPending) setDialogo(null); }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{dialogo === "saldo" ? "Confirmar saldo a favor" : dialogo === "parcial" ? "Crear pedido con lo disponible" : paso === "opcion" ? "Elegir opción de cambio" : "Confirmar pedido de cambio"}</DialogTitle>
            <DialogDescription>{dialogo === "saldo"
              ? `Se le darán ${fmtCOP(p?.saldo_sugerido ?? 0)} como crédito en tienda a ${nombreCliente} y Shopify le enviará un correo. ¿Continuar?`
              : dialogo === "parcial" ? textoConfirmarParcial(disponibles)
              : paso === "opcion" ? `La prenda nueva cuesta ${fmtCOP(diferencia)} más. ¿Qué hacemos?` : `Se creará un pedido de cambio para ${nombreCliente}. No se crea hasta confirmar.`}</DialogDescription>
          </DialogHeader>
          {dialogo === "draft" && <>
            {paso === "opcion" ? <fieldset className="space-y-3 text-sm">
              <legend className="sr-only">Qué hacer con el excedente</legend>
              {([ ["cliente_paga", "El cliente paga el excedente"], ["igualar", "Igualar el precio por servicio"], ["descuento", "Aplicar descuento"] ] as const).map(([value, label]) => (
                <label key={value} className="flex cursor-pointer items-center gap-2 rounded-md border p-3"><input type="radio" name={`opcion-${ticketId}`} checked={opcion === value} onChange={() => setOpcion(value)} />{label}</label>
              ))}
              {opcion === "descuento" && <div className="space-y-1"><label htmlFor="descuento-cambio">Valor del descuento</label><Input id="descuento-cambio" type="number" min={0} max={Math.max(0, diferencia)} step="any" value={descuento} onChange={(e) => setDescuento(e.target.value)} /><p className="text-xs text-muted-foreground">Máximo {fmtCOP(Math.max(0, diferencia))}</p>{!valido && <p role="alert" className="text-red-700">Ingresa un descuento entre cero y la diferencia.</p>}</div>}
            </fieldset> : <div className="space-y-2 text-sm">
              {(p?.prendas ?? []).map((prenda, i) => <p key={i}>{prenda.devuelta?.nombre || "Prenda devuelta"} → {prenda.nueva?.nombre || "Prenda nueva"} {prenda.nueva?.sku && `(${prenda.nueva.sku})`}</p>)}
              <p>Total de lo nuevo: {fmtCOP(p?.total_nuevo ?? 0)} · Crédito: {fmtCOP(p?.credito ?? 0)}</p>
              <p>{opcion === "igualar" ? "Igualar el precio por servicio" : opcion === "descuento" ? `Descuento: ${fmtCOP(importeDescuento)}` : "El cliente paga el excedente"}</p>
            </div>}
            <p aria-live="polite" className="text-sm font-semibold">El cliente paga {fmtCOP(excedente)}</p>
          </>}
          {fallo && <p role="alert" className="text-sm text-red-700">{fallo}</p>}
          <DialogFooter className="gap-2">
            <Button variant="outline" disabled={accion.isPending} onClick={() => setDialogo(null)}>Cancelar</Button>
            {dialogo === "draft" && paso === "confirmar" && p?.requiere_opcion && <Button variant="outline" disabled={accion.isPending} onClick={() => setPaso("opcion")}>Volver</Button>}
            {dialogo === "draft" && paso === "opcion" ? <Button disabled={!valido} onClick={() => setPaso("confirmar")}>Continuar</Button>
              : <Button disabled={!puedeAccion || (dialogo === "draft" ? !valido || !p?.puede_crear_draft || hayDraft : dialogo === "parcial" ? !p?.puede_crear_parcial || hayDraft : !p?.puede_dar_saldo || haySaldo)} onClick={() => { setFallo(null); accion.mutate(); }}>{accion.isPending ? "Procesando…" : dialogo === "saldo" ? "Confirmar saldo a favor" : dialogo === "parcial" ? "Crear pedido con lo disponible" : "Confirmar pedido de cambio"}</Button>}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}

function TarjetaCambioTalla({ sugerido: s, seleccion, validando, onSeleccion, onValidar }: {
  sugerido: CambioTallaSugerido;
  seleccion: string;
  validando: boolean;
  onSeleccion: (sku: string) => void;
  onValidar: () => void;
}) {
  const devuelta = s.devuelta;
  const nombre = devuelta.nombre || "Prenda devuelta";
  const opcionSeleccionada = s.opciones.find((o) => o.sku === seleccion);
  const id = `nueva-talla-${devuelta.sku ?? "prenda"}`;
  return <div className="space-y-3 rounded-md border p-3 text-sm">
    <div className="space-y-1">
      <h4 className="font-semibold">El cliente indicó cambio de talla</h4>
      <p className="font-medium">{nombre}</p>
      {devuelta.motivo && <p className="text-muted-foreground">Motivo: {devuelta.motivo}</p>}
      {devuelta.comentario_cliente && <p className="break-words text-muted-foreground">“{devuelta.comentario_cliente}”</p>}
    </div>
    <div className="space-y-1.5">
      <label htmlFor={id}>Nueva talla</label>
      <Select value={seleccion} onValueChange={onSeleccion} disabled={validando}>
        <SelectTrigger id={id} aria-label={`Nueva talla para ${nombre}`}><SelectValue placeholder="Selecciona una talla" /></SelectTrigger>
        <SelectContent>{s.opciones.map((o) => {
          const agotada = Number(o.disponible) <= 0;
          return <SelectItem key={o.sku} value={o.sku} disabled={agotada}>
            {o.talla} · {agotada ? "agotada" : `${o.disponible} disp.`}
          </SelectItem>;
        })}</SelectContent>
      </Select>
    </div>
    <Button type="button" size="sm" disabled={validando || !opcionSeleccionada || Number(opcionSeleccionada.disponible) <= 0}
      onClick={onValidar}>{validando ? "Validando…" : "Validar talla"}</Button>
  </div>;
}

function Articulo({ articulo: a, etiqueta }: { articulo?: ArticuloCambio; etiqueta: string }) {
  const stock = a?.disponible ?? a?.stock_guayabal ?? a?.stock;
  const sinStock = etiqueta === "Nueva" && a != null && stock != null && Number(stock) <= 0;
  return <div className={sinStock ? "min-w-0 text-red-700" : "min-w-0"}><p className="text-xs">{etiqueta}</p><p className="break-words font-medium">{a?.nombre || "Sin prenda"}</p>{a?.sku && <p className="break-all text-xs">SKU: {a.sku}</p>}{a?.pagado != null && <p>Pagado: {fmtCOP(a.pagado)}</p>}{(a?.precio_actual ?? a?.precio) != null && <p>Precio actual: {fmtCOP(a!.precio_actual ?? a!.precio!)}</p>}{a && (etiqueta === "Nueva" || stock != null) && <p>Stock en Guayabal: {stock ?? "Sin información"}{sinStock && " · Sin stock"}</p>}
    {sinStock && !!a?.origenes?.length && <div className="mt-1 text-foreground"><p className="text-xs font-medium">Disponible en:</p><ul className="text-xs">{a.origenes.map((o, i) => <li key={i}>{[o.bodega || "Sin nombre", o.ciudad].filter(Boolean).join(" · ")}: {o.disponible ?? 0}</li>)}</ul></div>}</div>;
}
function EstadoWhatsapp({ whatsapp, mensajeCliente }: { whatsapp?: WhatsappCambio | null; mensajeCliente?: string }) {
  if (!whatsapp) return null;
  if (whatsapp.estado === "enviado") return <p className="text-sm font-medium text-green-700">WhatsApp enviado{whatsapp.a ? ` al ${whatsapp.a}` : ""}</p>;
  return <div className="space-y-2">
    <p role="alert" className="text-sm font-medium text-red-700">No se pudo enviar el WhatsApp{whatsapp.error ? `: ${whatsapp.error}` : ""}</p>
    <div className="space-y-2 rounded-md border bg-background p-3">
      <p className="text-sm font-medium">Comunícate con el cliente</p>
      <p className="whitespace-pre-wrap break-words text-sm">{mensajeCliente || "No hay un mensaje disponible."}</p>
      <Button type="button" size="sm" variant="outline" disabled={!mensajeCliente} onClick={async () => {
        if (!mensajeCliente) return;
        try { await navigator.clipboard.writeText(mensajeCliente); toast.success("Mensaje copiado"); } catch (e) { toast.error(`No se pudo copiar: ${errMsg(e)}`); }
      }}>Copiar mensaje</Button>
    </div>
  </div>;
}
function Enlace({ url, children }: { url: string; children: React.ReactNode }) {
  if (!/^https?:\/\//i.test(url)) return <span>{children}</span>;
  return <a className="font-medium underline underline-offset-2" href={url} target="_blank" rel="noopener noreferrer">{children}</a>;
}