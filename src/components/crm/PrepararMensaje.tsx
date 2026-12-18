import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, Download, Gift, Loader2, Pencil, Play, RefreshCw, ShoppingBag, Sparkles, Star, Ban } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { useUserRole } from "@/hooks/useUserRole";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import {
  CLAVE_ASESORA, CLAVE_NUMERO_PRUEBA, ENFOQUES, MAX_INSTRUCCION, ROLES_PRUEBA, numeroPruebaValido, celularOculto, cuerpoMensaje, enlaceCatalogo, esPiezaDelMes, mensajeMotivo, mmss, montosEnvio, puedeEnviar,
  urlWhatsapp, type ClienteCrm, type Enfoque, type Freno,
} from "@/lib/crm-tiendas";
import { formatCOP } from "@/lib/catalogo";
import { Aviso, WhatsappIcon, cargarBiblioteca, errMsg, rpc, urlPieza, useToastError } from "./comun";

type Enlace = { slug: string; token: string; url: string };
type RespuestaEnvio = { ok?: boolean; motivo?: string; freno?: Freno; enviar_a?: string | null };

/** Llama crm-mensaje y conserva el error que devuelva la función, también con respuesta HTTP de error. */
type RespuestaMensaje = { ok?: boolean; mensaje?: string; error?: string; motivo?: string; bloqueado?: boolean };
const TEXTO_BLOQUEADO = "Esta descripción no se puede usar. Corrígela e inténtalo de nuevo.";
async function invocarMensaje(body: Record<string, unknown>): Promise<RespuestaMensaje> {
  const { data, error } = await supabase.functions.invoke("crm-mensaje", { body });
  if (error) {
    let cuerpo: Record<string, unknown> | null = null;
    try {
      const c = await (error as { context?: { json?: () => Promise<unknown> } }).context?.json?.();
      if (c && typeof c === "object") cuerpo = c as Record<string, unknown>;
    } catch { /* respuesta sin JSON */ }
    return {
      ok: false, bloqueado: cuerpo?.bloqueado === true,
      error: String(cuerpo?.error ?? cuerpo?.motivo ?? cuerpo?.mensaje ?? cuerpo?.message ?? errMsg(error)),
    };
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

const leer = (clave: string) => { try { return localStorage.getItem(clave) ?? ""; } catch { return ""; } };
const guardar = (clave: string, v: string) => { try { localStorage.setItem(clave, v); } catch { /* sin almacenamiento */ } };

const ICONO_ENFOQUE: Record<Enfoque, typeof Gift> = { bono: Gift, prepedido: ShoppingBag, novedades: Sparkles, especial: Star };

export function PrepararMensajeSheet(p: {
  cliente: ClienteCrm | null; location: string; freno?: Freno; restante: number;
  onCerrar: () => void; onEnviado: (celular: string, freno?: Freno) => void; onFreno: (f: Freno) => void;
}) {
  return (
    <Sheet open={!!p.cliente} onOpenChange={(o) => !o && p.onCerrar()}>
      <SheetContent className="w-full overflow-y-auto bg-slate-50 sm:max-w-[520px]">
        {p.cliente && <Panel key={p.cliente.celular} {...p} cliente={p.cliente} />}
      </SheetContent>
    </Sheet>
  );
}

function Paso({ n, titulo, children }: { n: number; titulo: string; children: React.ReactNode }) {
  return (
    <section aria-label={`Paso ${n}: ${titulo}`} className="rounded-xl border border-slate-200 bg-white p-4">
      <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-foreground">
        <span aria-hidden className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold tabular-nums text-white">{n}</span>
        {titulo}
      </h3>
      {children}
    </section>
  );
}

function Panel({ cliente, location, freno, restante, onEnviado, onFreno }: {
  cliente: ClienteCrm; location: string; freno?: Freno; restante: number;
  onEnviado: (celular: string, freno?: Freno) => void; onFreno: (f: Freno) => void;
}) {
  const [asesora, setAsesora] = useState(() => leer(CLAVE_ASESORA));
  const [enfoque, setEnfoque] = useState<Enfoque>("bono");
  const [bonoEscrito, setBono] = useState("");
  const [minimaEscrita, setCompraMinima] = useState("");
  const [instruccion, setInstruccion] = useState("");
  // Rechazo de la descripción (bloqueado): se muestra junto al campo, no en toast.
  const [errorInstruccion, setErrorInstruccion] = useState<string | null>(null);
  const [piezaId, setPiezaId] = useState("ninguna");
  const [mensaje, setMensaje] = useState("");
  const [editando, setEditando] = useState(false);
  const [enlace, setEnlace] = useState<Enlace | null>(null);
  const [motivo, setMotivo] = useState<string | null>(null);
  // Enlace del chat; solo existe cuando el envío quedó registrado.
  const [chat, setChat] = useState<string | null>(null);
  const { role } = useUserRole();
  const qc = useQueryClient();
  const puedeProbar = !!role && ROLES_PRUEBA.includes(role);
  const [modoPrueba, setModoPrueba] = useState(false);
  const [numeroPrueba, setNumeroPrueba] = useState(() => leer(CLAVE_NUMERO_PRUEBA));
  const prueba = puedeProbar && modoPrueba;
  useEffect(() => { guardar(CLAVE_NUMERO_PRUEBA, numeroPrueba); }, [numeroPrueba]);

  useEffect(() => { guardar(CLAVE_ASESORA, asesora); }, [asesora]);

  // La sugerencia se muestra como placeholder y es el valor que viaja si el campo queda vacío.
  const bono = bonoEscrito || String(Number(cliente.bono_sugerido) || "");
  const compraMinima = minimaEscrita || String(Number(cliente.compra_minima) || "");

  const biblioteca = useQuery({ queryKey: ["crm-biblioteca", null, null], queryFn: () => cargarBiblioteca(null, null) });
  useToastError(biblioteca.error);
  const piezasMes = (biblioteca.data?.piezas ?? []).filter((x) => esPiezaDelMes(x.mes, new Date()));
  const pieza = piezasMes.find((x) => x.id === piezaId) ?? null;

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
      const r = await invocarMensaje(cuerpoMensaje({ location, celular: cliente.celular, enfoque, bono, compraMinima, enlace: e.url, asesora, pieza, instruccion }));
      if (r.ok === false && r.bloqueado === true) throw Object.assign(new Error(r.error || r.motivo || r.mensaje || TEXTO_BLOQUEADO), { bloqueado: true });
      if (r.ok === false || !r.mensaje) throw new Error(r.error || "La función no devolvió un mensaje");
      return r.mensaje;
    },
    onMutate: () => setErrorInstruccion(null),
    onSuccess: (m) => { setMensaje(m); setMotivo(null); setEditando(false); },
    onError: (e) => {
      if ((e as { bloqueado?: boolean }).bloqueado) setErrorInstruccion(errMsg(e));
      else toast.error(errMsg(e));
    },
  });

  const enviar = useMutation({
    mutationFn: async (): Promise<RespuestaEnvio> => {
      const { data, error } = await rpc("crm_registrar_envio", {
        p_location: location, p_celular: cliente.celular, p_enfoque: enfoque,
        p_bono: montosEnvio(enfoque, bono, compraMinima).bono, p_compra_minima: montosEnvio(enfoque, bono, compraMinima).compra_minima,
        p_mensaje: mensaje, p_slug: enlace?.slug ?? null, p_token: enlace?.token ?? null, p_pieza_id: pieza?.id ?? null,
        p_asesora_nombre: asesora.trim(),
        ...(enfoque === "especial" ? { p_instruccion: instruccion.trim() } : {}),
        ...(prueba ? { p_prueba: true, p_celular_prueba: numeroPrueba } : {}),
      });
      if (error) throw error;
      return (data ?? {}) as RespuestaEnvio;
    },
  });

  const registrar = () => {
    if (enviar.isPending || chat) return;
    setMotivo(null);
    enviar.mutate(undefined, {
      onSuccess: (r) => {
        if (r.ok === true) {
          // El chat se abre siempre al número que devuelve el servidor.
          setChat(urlWhatsapp(r.enviar_a || (prueba ? `57${numeroPrueba}` : cliente.celular), mensaje));
          setEditando(false);
          if (prueba) {
            // La prueba no quita al cliente de la lista ni mueve el freno; solo aparece en Enviados.
            toast.success("Prueba registrada · el mensaje irá a tu número");
            qc.invalidateQueries({ queryKey: ["crm-enviados", location] });
            return;
          }
          toast.success(`Mensaje registrado · ${cliente.nombre || "Sin nombre"}`);
          onEnviado(cliente.celular, r.freno);
          return;
        }
        const texto = mensajeMotivo(r.motivo);
        setMotivo(texto);
        toast.error(texto);
        if (r.freno) onFreno(r.freno);
      },
      onError: (e) => toast.error(errMsg(e)),
    });
  };

  const copiar = useMutation({
    mutationFn: () => copiarImagen(urlPieza(pieza!.storage_path)),
    onSuccess: () => toast.success("Imagen copiada"),
    onError: (e) => toast.error(`No se pudo copiar la imagen: ${errMsg(e)}`),
  });

  const sinNombre = !asesora.trim();
  const faltaInstruccion = enfoque === "especial" && !instruccion.trim();
  const listo = !!mensaje.trim() && !!enlace;
  // La prueba no pasa por el freno, pero necesita un número válido.
  const frenoOk = prueba ? numeroPruebaValido(numeroPrueba) : puedeEnviar(freno, restante);
  const topeDia = !prueba && !!freno?.tope_dia;
  const enEspera = !prueba && !freno?.tope_dia && restante > 0;
  const grande = "h-12 text-base";
  const marco = (activo: boolean) => cn("rounded-lg border bg-white text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
    activo ? "border-slate-900 bg-slate-50 ring-1 ring-slate-900" : "border-slate-200 hover:bg-slate-50");

  return (
    <div className="space-y-4 text-base">
      <SheetHeader className="space-y-3 text-left">
        <div>
          <SheetTitle className="text-xl">Preparar mensaje</SheetTitle>
          <SheetDescription className="text-base">
            <span className="font-semibold text-foreground">{cliente.nombre || "Sin nombre"}</span> · <span className="tabular-nums">{celularOculto(cliente.celular)} · {Number(cliente.dias_sin_compra) || 0} días sin comprar</span>
          </SheetDescription>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="crm-asesora" className="text-sm text-muted-foreground">Tu nombre</Label>
          <Input id="crm-asesora" value={asesora} onChange={(e) => setAsesora(e.target.value)} placeholder="Como quieres firmar el mensaje" className="h-11 bg-white text-base" />
        </div>
      </SheetHeader>

      <Paso n={1} titulo="Enfoque">
        <div role="radiogroup" aria-label="Enfoque" className="space-y-2">
          {ENFOQUES.map((e) => {
            const Icono = ICONO_ENFOQUE[e.id];
            return (
              <button key={e.id} type="button" role="radio" aria-checked={enfoque === e.id} aria-label={e.label} onClick={() => setEnfoque(e.id)} className={cn(marco(enfoque === e.id), "flex w-full items-center gap-3 p-3")}>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-700"><Icono className="h-5 w-5" /></span>
                <span className="min-w-0">
                  <span className="block font-medium text-foreground">{e.label}</span>
                  <span className="block text-sm text-muted-foreground">{e.descripcion}</span>
                </span>
              </button>
            );
          })}
        </div>
        {enfoque === "bono" && (
          <div className="mt-3 space-y-1.5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="crm-bono" className="text-sm">Valor del bono</Label>
                <Input id="crm-bono" inputMode="numeric" value={bonoEscrito} placeholder={formatCOP(cliente.bono_sugerido)} onChange={(e) => setBono(e.target.value.replace(/\D/g, ""))} className="h-11 text-base tabular-nums" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="crm-minima" className="text-sm">Compra mínima</Label>
                <Input id="crm-minima" inputMode="numeric" value={minimaEscrita} placeholder={formatCOP(cliente.compra_minima)} onChange={(e) => setCompraMinima(e.target.value.replace(/\D/g, ""))} className="h-11 text-base tabular-nums" />
              </div>
            </div>
            <p className="text-sm text-muted-foreground">Si los dejas vacíos se usan los valores sugeridos.</p>
          </div>
        )}
        {enfoque === "especial" && (
          <div className="mt-3 space-y-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <Label htmlFor="crm-instruccion" className="text-sm">Describe la activación</Label>
              <span className="text-sm tabular-nums text-muted-foreground">{instruccion.length}/{MAX_INSTRUCCION}</span>
            </div>
            <Textarea
              id="crm-instruccion" required rows={4} maxLength={MAX_INSTRUCCION} value={instruccion} disabled={!!chat}
              aria-invalid={!!errorInstruccion} aria-describedby="crm-instruccion-ayuda"
              placeholder="Ej.: Noche de compras privada el jueves 8 pm, con asesoría de estilo para clientes invitados."
              onChange={(e) => { setInstruccion(e.target.value.slice(0, MAX_INSTRUCCION)); setErrorInstruccion(null); }}
              className={cn("text-base leading-relaxed", errorInstruccion && "border-red-500 focus-visible:ring-red-500")}
            />
            {errorInstruccion && <p role="alert" className="text-sm font-medium text-red-700">{errorInstruccion}</p>}
            <p id="crm-instruccion-ayuda" className="text-sm text-muted-foreground">
              Describe qué pasa, cuándo y dónde. No escribas descuentos, valores, regalos ni códigos: los beneficios económicos van por el enfoque Bono.
            </p>
          </div>
        )}
      </Paso>

      <Paso n={2} titulo="Pieza (opcional)">
        <div role="radiogroup" aria-label="Pieza" className="grid grid-cols-4 gap-2">
          <button type="button" role="radio" aria-checked={piezaId === "ninguna"} onClick={() => setPiezaId("ninguna")} className={cn(marco(piezaId === "ninguna"), "flex aspect-square flex-col items-center justify-center gap-1 text-sm text-muted-foreground")}>
            <Ban aria-hidden className="h-5 w-5" />Sin pieza
          </button>
          {biblioteca.isLoading && Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="aspect-square rounded-lg" />)}
          {piezasMes.map((x) => (
            <button
              key={x.id} type="button" role="radio" aria-checked={piezaId === x.id} onClick={() => setPiezaId(x.id)}
              aria-label={`${x.activacion} · ${x.descripcion || (x.tipo === "video" ? "Video" : "Imagen")}`} title={x.activacion}
              className={cn(marco(piezaId === x.id), "relative aspect-square overflow-hidden")}
            >
              {x.tipo === "video"
                ? <><video src={urlPieza(x.storage_path)} muted preload="metadata" className="h-full w-full bg-slate-900 object-cover" /><Play aria-hidden className="absolute inset-0 m-auto h-6 w-6 fill-white text-white" /></>
                : <img src={urlPieza(x.storage_path)} alt="" loading="lazy" className="h-full w-full object-cover" />}
            </button>
          ))}
        </div>
        {!biblioteca.isLoading && !biblioteca.error && piezasMes.length === 0 && <p className="mt-2 text-sm text-muted-foreground">No hay piezas subidas este mes.</p>}
        {pieza && <p className="mt-2 truncate text-sm text-muted-foreground"><span className="font-medium text-foreground">{pieza.activacion}</span>{pieza.descripcion ? ` · ${pieza.descripcion}` : ""}</p>}
      </Paso>

      <Paso n={3} titulo="Mensaje">
        {generar.isPending ? (
          <div aria-busy aria-label="Generando mensaje" className="space-y-2 rounded-lg bg-emerald-50 p-3">
            <Skeleton className="h-4 w-11/12 bg-emerald-200/70" /><Skeleton className="h-4 w-full bg-emerald-200/70" />
            <Skeleton className="h-4 w-10/12 bg-emerald-200/70" /><Skeleton className="h-4 w-7/12 bg-emerald-200/70" />
          </div>
        ) : !mensaje ? (
          <>
            <Button type="button" className={cn(grande, "w-full bg-slate-900 text-white hover:bg-slate-800")} disabled={sinNombre || faltaInstruccion} onClick={() => generar.mutate()}>
              <Sparkles className="mr-2 h-5 w-5" />Generar con IA
            </Button>
            {sinNombre && <p className="mt-2 text-sm text-muted-foreground">Escribe tu nombre para generar el mensaje.</p>}
            {!sinNombre && faltaInstruccion && <p className="mt-2 text-sm text-muted-foreground">Describe la activación para generar el mensaje.</p>}
          </>
        ) : (
          <div className="space-y-3">
            {editando ? (
              <Textarea aria-label="Mensaje" value={mensaje} onChange={(e) => setMensaje(e.target.value)} rows={9} className="text-base leading-relaxed" />
            ) : (
              <div className="rounded-lg bg-slate-100 p-3">
                <div data-testid="burbuja-whatsapp" className="ml-auto max-w-[92%] rounded-lg rounded-tr-none bg-emerald-100 p-2.5 text-slate-900 shadow-sm">
                  {pieza && (pieza.tipo === "video"
                    ? <video src={urlPieza(pieza.storage_path)} muted preload="metadata" className="mb-2 max-h-48 w-full rounded-md bg-slate-900 object-cover" />
                    : <img src={urlPieza(pieza.storage_path)} alt="" className="mb-2 max-h-48 w-full rounded-md object-cover" />)}
                  <p className="whitespace-pre-wrap break-words text-[15px] leading-relaxed">{mensaje}</p>
                </div>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <Button type="button" variant="outline" className="h-11 text-base" disabled={sinNombre || faltaInstruccion || !!chat} onClick={() => generar.mutate()}><RefreshCw className="mr-2 h-4 w-4" />Regenerar</Button>
              <Button type="button" variant="outline" className="h-11 text-base" disabled={!!chat} onClick={() => setEditando((v) => !v)}><Pencil className="mr-2 h-4 w-4" />{editando ? "Ver vista previa" : "Editar"}</Button>
            </div>
          </div>
        )}
      </Paso>

      {puedeProbar && (
        <section aria-label="Modo prueba" className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="crm-modo-prueba" className="text-base font-medium">Modo prueba</Label>
            <Switch id="crm-modo-prueba" checked={modoPrueba} disabled={!!chat || enviar.isPending} onCheckedChange={setModoPrueba} />
          </div>
          {modoPrueba && (
            <>
              <div className="space-y-1.5">
                <Label htmlFor="crm-numero-prueba" className="text-sm">Número de prueba</Label>
                <Input
                  id="crm-numero-prueba" inputMode="numeric" maxLength={10} value={numeroPrueba} placeholder="3001234567" disabled={!!chat}
                  onChange={(e) => setNumeroPrueba(e.target.value.replace(/\D/g, "").slice(0, 10))} className="h-11 text-base tabular-nums"
                />
                {!!numeroPrueba && !numeroPruebaValido(numeroPrueba) && <p className="text-sm text-red-700">Escribe un celular de 10 dígitos que empiece por 3.</p>}
              </div>
              <Aviso tono="ambar">Modo prueba: el mensaje irá a tu número, no al cliente</Aviso>
            </>
          )}
        </section>
      )}

      <Paso n={4} titulo="Enviar">
        <div className="space-y-3">
          {pieza && (pieza.tipo === "video" ? (
            <div className="space-y-1">
              <Button asChild variant="outline" className={cn(grande, "w-full")}><a href={urlPieza(pieza.storage_path, true)} download><Download className="mr-2 h-5 w-5" />Descargar video</a></Button>
              <p className="text-sm text-muted-foreground">Arrástralo al chat</p>
            </div>
          ) : (
            <div className="space-y-1">
              <Button type="button" variant="outline" className={cn(grande, "w-full")} disabled={copiar.isPending} onClick={() => copiar.mutate()}><Copy className="mr-2 h-5 w-5" />Copiar imagen</Button>
              <p className="text-sm text-muted-foreground">Pégala con Ctrl+V en el chat antes de enviar el texto</p>
            </div>
          ))}
          {motivo && <Aviso tono="ambar">{motivo}</Aviso>}
          {chat ? (
            <>
              <p role="status" className="text-sm font-medium text-emerald-700">Envío registrado. Abre el chat para enviar el mensaje.</p>
              <a
                href={chat} target="_blank" rel="noopener noreferrer"
                className="flex h-14 w-full items-center justify-center rounded-md bg-[#25D366] text-lg font-medium text-white transition-colors hover:bg-[#1ebe5a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <WhatsappIcon className="mr-2 h-5 w-5" />Abrir chat en WhatsApp
              </a>
            </>
          ) : (
            <Button type="button" className="h-14 w-full bg-slate-900 text-lg tabular-nums text-white hover:bg-slate-800" disabled={!listo || !frenoOk || faltaInstruccion || enviar.isPending} onClick={registrar}>
              {enviar.isPending && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
              {topeDia ? "Se alcanzó el máximo de hoy" : enEspera ? `Registrar envío en ${mmss(restante)}` : "Registrar envío"}
            </Button>
          )}
          <p className="text-sm text-muted-foreground">Envía desde el WhatsApp Web de la tienda; así las respuestas llegan a la línea de la tienda</p>
        </div>
      </Paso>
    </div>
  );
}
