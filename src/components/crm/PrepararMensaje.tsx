import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Copy, Download, Loader2, MessageCircle, RefreshCw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import {
  CLAVE_ASESORA, ENFOQUES, celularOculto, cuerpoMensaje, enlaceCatalogo, mensajeMotivo, mmss, montosEnvio, puedeEnviar,
  urlWhatsappWeb, fechaCorta, type ClienteCrm, type Enfoque, type Freno,
} from "@/lib/crm-tiendas";
import { Aviso, cargarBiblioteca, errMsg, rpc, urlPieza } from "./comun";

type Enlace = { slug: string; token: string; url: string };
type RespuestaEnvio = { ok?: boolean; motivo?: string; freno?: Freno };

/** Llama crm-mensaje y conserva el error que devuelva la función, también con respuesta HTTP de error. */
async function invocarMensaje(body: Record<string, unknown>): Promise<{ ok?: boolean; mensaje?: string; error?: string }> {
  const { data, error } = await supabase.functions.invoke("crm-mensaje", { body });
  if (error) {
    let cuerpo: Record<string, unknown> | null = null;
    try {
      const c = await (error as { context?: { json?: () => Promise<unknown> } }).context?.json?.();
      if (c && typeof c === "object") cuerpo = c as Record<string, unknown>;
    } catch { /* respuesta sin JSON */ }
    return { ok: false, error: String(cuerpo?.error ?? cuerpo?.message ?? errMsg(error)) };
  }
  return data && typeof data === "object" ? data : { ok: false, error: "La función respondió sin datos" };
}

/** Copia la imagen como PNG al portapapeles; convierte JPG y WebP con un canvas. */
async function copiarImagen(url: string) {
  const blob = await (await fetch(url)).blob();
  let png = blob;
  if (blob.type !== "image/png") {
    const bmp = await createImageBitmap(blob);
    const c = document.createElement("canvas");
    c.width = bmp.width;
    c.height = bmp.height;
    c.getContext("2d")!.drawImage(bmp, 0, 0);
    png = await new Promise<Blob>((ok, ko) => c.toBlob((b) => (b ? ok(b) : ko(new Error("No se pudo convertir la imagen"))), "image/png"));
  }
  await navigator.clipboard.write([new ClipboardItem({ "image/png": png })]);
}

const leerAsesora = () => { try { return localStorage.getItem(CLAVE_ASESORA) ?? ""; } catch { return ""; } };

export function PrepararMensajeSheet(p: {
  cliente: ClienteCrm | null; location: string; freno?: Freno; restante: number;
  onCerrar: () => void; onEnviado: (celular: string, freno?: Freno) => void; onFreno: (f: Freno) => void;
}) {
  return (
    <Sheet open={!!p.cliente} onOpenChange={(o) => !o && p.onCerrar()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-2xl">
        {p.cliente && <Panel key={p.cliente.celular} {...p} cliente={p.cliente} />}
      </SheetContent>
    </Sheet>
  );
}

function Panel({ cliente, location, freno, restante, onEnviado, onFreno }: {
  cliente: ClienteCrm; location: string; freno?: Freno; restante: number;
  onEnviado: (celular: string, freno?: Freno) => void; onFreno: (f: Freno) => void;
}) {
  const [asesora, setAsesora] = useState(leerAsesora);
  const [enfoque, setEnfoque] = useState<Enfoque>("bono");
  const [bono, setBono] = useState(String(Number(cliente.bono_sugerido) || ""));
  const [compraMinima, setCompraMinima] = useState(String(Number(cliente.compra_minima) || ""));
  const [piezaId, setPiezaId] = useState("ninguna");
  const [mensaje, setMensaje] = useState("");
  const [enlace, setEnlace] = useState<Enlace | null>(null);
  const [motivo, setMotivo] = useState<string | null>(null);

  useEffect(() => { try { localStorage.setItem(CLAVE_ASESORA, asesora); } catch { /* sin almacenamiento */ } }, [asesora]);

  const biblioteca = useQuery({ queryKey: ["crm-biblioteca", null, null], queryFn: () => cargarBiblioteca(null, null) });
  const pieza = biblioteca.data?.piezas.find((x) => x.id === piezaId) ?? null;

  const generar = useMutation({
    mutationFn: async () => {
      let e = enlace;
      if (!e) {
        const cat = await rpc("crm_catalogo_tienda", { p_location: location });
        if (cat.error) throw cat.error;
        const slug = cat.data?.slug as string | undefined;
        if (!slug) throw new Error("La tienda no devolvió un catálogo");
        const dest = await rpc("catalogo_destinatario_crear", { p_slug: slug, p_celular: cliente.celular, p_nombre: cliente.nombre ?? undefined });
        if (dest.error) throw dest.error;
        const token = dest.data?.token as string | undefined;
        if (!token) throw new Error("No se pudo generar el enlace del cliente");
        e = { slug, token, url: enlaceCatalogo(slug, token) };
        setEnlace(e);
      }
      const r = await invocarMensaje(cuerpoMensaje({ location, celular: cliente.celular, enfoque, bono, compraMinima, enlace: e.url, asesora, pieza }));
      if (r.ok === false || !r.mensaje) throw new Error(r.error || "La función no devolvió un mensaje");
      return r.mensaje;
    },
    onSuccess: (m) => { setMensaje(m); setMotivo(null); },
  });

  const enviar = useMutation({
    mutationFn: async (): Promise<RespuestaEnvio> => {
      const { data, error } = await rpc("crm_registrar_envio", {
        p_location: location, p_celular: cliente.celular, p_enfoque: enfoque,
        p_bono: montosEnvio(enfoque, bono, compraMinima).bono, p_compra_minima: montosEnvio(enfoque, bono, compraMinima).compra_minima,
        p_mensaje: mensaje, p_slug: enlace?.slug ?? null, p_token: enlace?.token ?? null, p_pieza_id: pieza?.id ?? null,
        p_asesora_nombre: asesora.trim(),
      });
      if (error) throw error;
      return (data ?? {}) as RespuestaEnvio;
    },
  });

  const abrirWhatsapp = () => {
    if (enviar.isPending) return;
    setMotivo(null);
    // La pestaña se abre con el clic para que el navegador no la bloquee; solo se usa si el envío queda registrado.
    const pestana = window.open("", "_blank");
    enviar.mutate(undefined, {
      onSuccess: (r) => {
        if (r.ok === true) {
          const url = urlWhatsappWeb(cliente.celular, mensaje);
          if (pestana) pestana.location.href = url; else window.open(url, "_blank");
          onEnviado(cliente.celular, r.freno);
          return;
        }
        pestana?.close();
        setMotivo(mensajeMotivo(r.motivo));
        if (r.freno) onFreno(r.freno);
      },
      onError: () => pestana?.close(),
    });
  };

  const copiar = useMutation({
    mutationFn: () => copiarImagen(urlPieza(pieza!.storage_path)),
    onSuccess: () => toast.success("Imagen copiada"),
    onError: (e) => toast.error(`No se pudo copiar la imagen: ${errMsg(e)}`),
  });

  const sinNombre = !asesora.trim();
  const listo = !!mensaje.trim() && !!enlace;
  const frenoOk = puedeEnviar(freno, restante);
  const grande = "h-12 text-base";

  return (
    <div className="space-y-5 text-base">
      <SheetHeader className="text-left">
        <SheetTitle className="text-2xl">Preparar mensaje</SheetTitle>
        <SheetDescription className="text-base">
          <span className="font-semibold text-foreground">{cliente.nombre || "Sin nombre"}</span> · {celularOculto(cliente.celular)} · {Number(cliente.dias_sin_compra) || 0} días sin comprar
        </SheetDescription>
      </SheetHeader>

      <div className="space-y-1.5">
        <Label htmlFor="crm-asesora" className="text-base">Tu nombre</Label>
        <Input id="crm-asesora" value={asesora} onChange={(e) => setAsesora(e.target.value)} placeholder="Como quieres firmar el mensaje" className={grande} />
      </div>

      <div className="space-y-1.5">
        <p className="text-base font-medium">Enfoque</p>
        <div role="radiogroup" aria-label="Enfoque" className="grid gap-2 sm:grid-cols-3">
          {ENFOQUES.map((e) => (
            <button
              key={e.id} type="button" role="radio" aria-checked={enfoque === e.id} onClick={() => setEnfoque(e.id)}
              className={cn("min-h-12 rounded-lg border px-3 py-2 text-base font-medium transition-colors",
                enfoque === e.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:bg-muted")}
            >{e.label}</button>
          ))}
        </div>
      </div>

      {enfoque === "bono" && (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="crm-bono" className="text-base">Valor del bono</Label>
            <Input id="crm-bono" inputMode="numeric" value={bono} onChange={(e) => setBono(e.target.value.replace(/\D/g, ""))} className={grande} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="crm-minima" className="text-base">Compra mínima</Label>
            <Input id="crm-minima" inputMode="numeric" value={compraMinima} onChange={(e) => setCompraMinima(e.target.value.replace(/\D/g, ""))} className={grande} />
          </div>
        </div>
      )}

      <div className="space-y-1.5">
        <p className="text-base font-medium">Pieza (opcional)</p>
        <Select value={piezaId} onValueChange={setPiezaId}>
          <SelectTrigger aria-label="Pieza" className={grande}><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ninguna">Sin pieza</SelectItem>
            {(biblioteca.data?.piezas ?? []).map((x) => (
              <SelectItem key={x.id} value={x.id}>{x.activacion} · {x.descripcion || (x.tipo === "video" ? "Video" : "Imagen")} · {fechaCorta(x.creado_en)}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {biblioteca.error && <p className="text-sm text-destructive">{errMsg(biblioteca.error)}</p>}
        {pieza && (
          <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border p-3">
            {pieza.tipo === "video"
              ? <video src={urlPieza(pieza.storage_path)} controls preload="metadata" className="h-28 w-28 rounded-md bg-black object-cover" />
              : <img src={urlPieza(pieza.storage_path)} alt={pieza.descripcion || pieza.activacion} className="h-28 w-28 rounded-md object-cover" />}
            <div className="min-w-0 flex-1 space-y-1.5">
              {pieza.tipo === "video" ? (
                <>
                  <Button asChild variant="outline" className={grande}><a href={urlPieza(pieza.storage_path, true)} download><Download className="mr-2 h-5 w-5" />Descargar video</a></Button>
                  <p className="text-sm text-muted-foreground">Arrástralo al chat</p>
                </>
              ) : (
                <>
                  <Button type="button" variant="outline" className={grande} disabled={copiar.isPending} onClick={() => copiar.mutate()}><Copy className="mr-2 h-5 w-5" />Copiar imagen</Button>
                  <p className="text-sm text-muted-foreground">Pégala con Ctrl+V en el chat antes de enviar el texto</p>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Button type="button" variant={mensaje ? "outline" : "default"} className={cn(grande, "w-full")} disabled={generar.isPending || sinNombre} onClick={() => generar.mutate()}>
          {generar.isPending ? <><Loader2 className="mr-2 h-5 w-5 animate-spin" />Generando…</>
            : mensaje ? <><RefreshCw className="mr-2 h-5 w-5" />Regenerar</>
            : <><Sparkles className="mr-2 h-5 w-5" />Generar mensaje</>}
        </Button>
        {sinNombre && <p className="text-sm text-muted-foreground">Escribe tu nombre para generar el mensaje.</p>}
        {generar.error && <Aviso>{errMsg(generar.error)}</Aviso>}
        {mensaje && <Textarea aria-label="Mensaje" value={mensaje} onChange={(e) => setMensaje(e.target.value)} rows={9} className="text-base leading-relaxed" />}
      </div>

      <div className="space-y-2 border-t border-border pt-4">
        {motivo && <Aviso>{motivo}</Aviso>}
        {enviar.error && <Aviso>{errMsg(enviar.error)}</Aviso>}
        {freno?.tope_dia && <Aviso tono="ambar">Se alcanzó el máximo de hoy</Aviso>}
        {!freno?.tope_dia && restante > 0 && <Aviso tono="ambar">Puedes enviar el siguiente en {mmss(restante)}</Aviso>}
        <Button type="button" className="h-14 w-full bg-emerald-600 text-lg text-white hover:bg-emerald-700" disabled={!listo || !frenoOk || enviar.isPending} onClick={abrirWhatsapp}>
          {enviar.isPending ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <MessageCircle className="mr-2 h-5 w-5" />}Abrir en WhatsApp
        </Button>
        <p className="text-sm text-muted-foreground">Envía desde el WhatsApp Web de la tienda; así las respuestas llegan a la línea de la tienda</p>
      </div>
    </div>
  );
}
