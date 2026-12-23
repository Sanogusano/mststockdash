import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, ScanLine, Search, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { DESTINO_YO, DialogoReasignarRecepcion, SelectorPersonalShopper } from "@/components/ecommerce/cambios/AsignacionRecepcion";
import { cn } from "@/lib/utils";
import {
  AVISO_GARANTIA, claseRecepcion, esGarantia, esMiCaso, etiquetaRecepcion, horaEscaneo, nombreAsignado, parametrosRecibir,
  type PrendaResumen, type RespuestaRecibir, type ResumenTicket,
} from "@/lib/recibir-paquetes";
import { BuscarSinGuia } from "@/components/ecommerce/cambios/BuscarSinGuia";
import { Escaner } from "@/components/ecommerce/cambios/Escaner";
import { RevisarContenidoSheet } from "@/components/ecommerce/cambios/RevisarContenido";
import { errMsg, useParamsUrl } from "@/components/ecommerce/cambios/useParamsUrl";

type MiPaquete = {
  ticket_id: string;
  estado: string | null;
  escaneado_en: string | null;
  asignado_email: string | null;
  escaneado_por_email: string | null;
  ticket: string | null;
  cliente: string | null;
};
const grande = "w-full h-14 text-base";
const TARJETA = {
  verde: "border-emerald-300 bg-emerald-50 text-emerald-900",
  ambar: "border-amber-300 bg-amber-50 text-amber-900",
  rojo: "border-red-300 bg-red-50 text-red-800",
};

/** Sonido corto de éxito o de error; si el navegador no lo permite, no pasa nada. */
function sonar(exito: boolean) {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gan = ctx.createGain();
    osc.frequency.value = exito ? 880 : 220;
    gan.gain.value = 0.08;
    osc.connect(gan).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + (exito ? 0.12 : 0.3));
    osc.onended = () => void ctx.close();
  } catch { /* sin sonido */ }
}

export default function RecibirPaquetesPage() {
  const { session } = useAuth();
  const uid = session?.user?.id;
  const qc = useQueryClient();
  const [, cambiar] = useParamsUrl();
  const [escaneando, setEscaneando] = useState(false);
  const [errorCamara, setErrorCamara] = useState<string | null>(null);
  const [errorFoto, setErrorFoto] = useState<string | null>(null);
  const [manual, setManual] = useState("");
  const [codigo, setCodigo] = useState("");
  const [destino, setDestino] = useState(DESTINO_YO);
  const [reasignando, setReasignando] = useState<MiPaquete | null>(null);
  const manualRef = useRef<HTMLInputElement>(null);
  const { isAdmin } = useUserRole();

  const recibir = useMutation({
    mutationFn: async (v: { codigo: string; forzar?: boolean; asignarA?: string | null; guiaReal?: string | null }) => {
      const parametros = parametrosRecibir({ ...v, esAdmin: isAdmin });
      const { data, error } = await (supabase.rpc as any)("recibir_paquete", parametros);
      if (error) throw error;
      return (data ?? {}) as RespuestaRecibir;
    },
    onSuccess: (r) => {
      sonar(r.ok === true);
      if (r.ok === true) qc.invalidateQueries({ queryKey: ["mis-paquetes"] });
    },
    onError: () => sonar(false),
  });
  // undefined = escaneo o digitación normal (sin p_guia_real); texto o null = recibido desde la búsqueda sin guía.
  const guiaReal = useRef<string | null | undefined>(undefined);
  const buscar = (c: string, forzar = false, guia?: string | null) => {
    const limpio = c.trim();
    if (!limpio || recibir.isPending) return;
    setCodigo(limpio);
    if (!forzar) guiaReal.current = guia;
    recibir.mutate({ codigo: limpio, forzar, asignarA: destino === DESTINO_YO ? null : destino, guiaReal: guiaReal.current });
  };
  const escanear = () => { recibir.reset(); setErrorCamara(null); setErrorFoto(null); setEscaneando(true); };
  const fotoFallida = (mensaje: string) => {
    setEscaneando(false);
    setErrorFoto(mensaje);
    window.requestAnimationFrame(() => manualRef.current?.focus());
  };
  const revisar = (id: string) => cambiar({ revisar: id });

  const mios = useQuery({
    queryKey: ["mis-paquetes", uid],
    enabled: !!uid,
    queryFn: async (): Promise<MiPaquete[]> => {
      const { data, error } = await (supabase as any).from("reverso_recepciones")
        .select("ticket_id, estado, escaneado_en, asignado_email, escaneado_por_email").eq("asignado_a", uid).order("escaneado_en", { ascending: false }).limit(100);
      if (error) throw error;
      const filas = (data ?? []) as Omit<MiPaquete, "ticket" | "cliente">[];
      if (filas.length === 0) return [];
      const t = await (supabase as any).from("reverso_tickets").select("ticket_id, referencia, cliente_nombre").in("ticket_id", filas.map((f) => f.ticket_id));
      if (t.error) throw t.error;
      const porId = new Map<string, { referencia: string | null; cliente_nombre: string | null }>((t.data ?? []).map((x: any) => [x.ticket_id, x]));
      return filas.map((f) => ({ ...f, ticket: porId.get(f.ticket_id)?.referencia ?? null, cliente: porId.get(f.ticket_id)?.cliente_nombre ?? null }));
    },
  });

  const r = recibir.data;
  const caso = r?.caso ?? null;

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full min-w-0 overflow-x-hidden bg-background">
        <AppSidebar />
        <main className="flex-1 min-w-0 flex flex-col overflow-x-hidden">
          <header className="flex items-center gap-3 px-4 sm:px-6 py-3 sm:py-4 border-b border-border sticky top-0 bg-background/90 backdrop-blur-sm z-10">
            <SidebarTrigger />
            <ScanLine className="h-5 w-5 text-muted-foreground" />
            <div className="min-w-0">
              <h1 className="text-lg font-semibold text-foreground">Recibir paquetes</h1>
              <p className="text-xs text-muted-foreground">Escanear guías de cambios</p>
            </div>
          </header>

          <div className="mx-auto w-full max-w-xl p-4 space-y-5 min-w-0">
            <section className="space-y-3">
              {isAdmin && <SelectorPersonalShopper id="asignar-a" value={destino} onChange={setDestino} disabled={recibir.isPending} />}
              {escaneando ? (
                <>
                  <Escaner
                    onCodigo={(c) => { setEscaneando(false); buscar(c); }}
                    onError={(m) => { setEscaneando(false); setErrorCamara(m); }}
                    onFotoError={fotoFallida}
                  />
                  <p className="text-center text-sm text-muted-foreground">Apunta la cámara al código de barras de la guía.</p>
                  <Button type="button" variant="outline" className={grande} onClick={() => setEscaneando(false)}>
                    <X className="h-5 w-5 mr-2" /> Cerrar cámara
                  </Button>
                </>
              ) : (
                <Button type="button" className={cn(grande, "h-16 text-lg")} onClick={escanear} disabled={recibir.isPending}>
                  <ScanLine className="h-6 w-6 mr-2" /> Escanear guía
                </Button>
              )}
              {errorCamara && (
                <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {errorCamara}
                </p>
              )}
              {errorFoto && (
                <p role="alert" className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                  {errorFoto}
                </p>
              )}

              <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); buscar(manual); }}>
                <label htmlFor="guia-manual" className="block text-sm font-medium text-foreground">¿No lee? Digita la guía o el #R del ticket</label>
                <div className="flex gap-2">
                  <Input ref={manualRef} id="guia-manual" className="h-12 text-base" autoComplete="off" autoCapitalize="characters" inputMode="text"
                    value={manual} onChange={(e) => setManual(e.target.value)} />
                  <Button type="submit" className="h-12 px-5 text-base" disabled={!manual.trim() || recibir.isPending}>
                    <Search className="h-4 w-4 mr-2" /> Buscar
                  </Button>
                </div>
              </form>

              <BuscarSinGuia ocupado={recibir.isPending} onRecibir={(c, guia) => { recibir.reset(); buscar(c.ticket || c.ticket_id, false, guia); }} />
            </section>

            {recibir.isPending && (
              <p className="flex items-center justify-center gap-2 py-4 text-base text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin" /> Buscando {codigo}…</p>
            )}
            {recibir.error && (
              <p role="alert" className={cn("rounded-lg border-2 p-4 text-base", TARJETA.rojo)}>No se pudo recibir el paquete: {errMsg(recibir.error)}</p>
            )}

            {r && !recibir.isPending && (
              <section aria-live="polite" data-testid="resultado-paquete" className="space-y-3">
                {esGarantia(r) && (
                  <p role="status" className={cn("rounded-lg border-2 p-3 text-base font-semibold", TARJETA.ambar)}>{AVISO_GARANTIA}</p>
                )}
                {r.ok === true ? (
                  <div className={cn("rounded-lg border-2 p-4 space-y-3", TARJETA.verde)}>
                    <p className="text-lg font-semibold">{r.mensaje || "Paquete recibido"}</p>
                    <DatosCaso caso={caso} />
                    <ListaPrendas prendas={caso?.prendas} />
                    {caso && <Button type="button" className={grande} onClick={() => revisar(caso.ticket_id)}>Revisar contenido ahora</Button>}
                    <Button type="button" variant="outline" className={cn(grande, "bg-background text-foreground")} onClick={escanear}>Escanear otro</Button>
                  </div>
                ) : r.motivo === "ya_recibido" ? (
                  <div className={cn("rounded-lg border-2 p-4 space-y-3", TARJETA.ambar)}>
                    <p className="text-base font-semibold">{r.mensaje}</p>
                    <DatosCaso caso={caso} />
                    {caso && (caso.recepcion?.estado === "revisar_contenido"
                      ? <Button type="button" className={grande} onClick={() => revisar(caso.ticket_id)}>Ver caso</Button>
                      : <Button asChild className={grande}><Link to={`/ecommerce/cambios-garantias?caso=${encodeURIComponent(caso.ticket_id)}`}>Ver caso</Link></Button>)}
                  </div>
                ) : r.motivo === "rechazado" && r.puede_forzar === true ? (
                  <div className={cn("rounded-lg border-2 p-4 space-y-3", TARJETA.rojo)}>
                    <p className="text-base font-semibold">{r.mensaje}</p>
                    <DatosCaso caso={caso} />
                    <div className="grid grid-cols-2 gap-2">
                      <Button type="button" variant="outline" className="h-14 text-base bg-background text-foreground" onClick={() => recibir.reset()}>Cancelar</Button>
                      <Button type="button" variant="destructive" className="h-14 text-base whitespace-normal leading-tight" onClick={() => buscar(codigo, true)}>Recibir de todos modos</Button>
                    </div>
                  </div>
                ) : (
                  <div role="alert" className={cn("rounded-lg border-2 p-4 space-y-3", TARJETA.rojo)}>
                    <p className="text-base font-semibold">{r.mensaje || "No se pudo recibir el paquete"}</p>
                    {r.motivo === "varios" && (
                      <ul className="space-y-2">
                        {(r.tickets ?? []).map((t) => (
                          <li key={t.ticket_id}>
                            <button type="button" onClick={() => buscar(t.ticket || t.ticket_id)}
                              className="w-full rounded-md border border-red-300 bg-background p-3 text-left text-foreground hover:bg-muted/50">
                              <span className="block text-base font-semibold">{t.ticket || t.ticket_id}</span>
                              <span className="block text-sm text-muted-foreground">{[t.cliente, t.pedido && `Pedido #${t.pedido}`].filter(Boolean).join(" · ") || "Sin datos"}</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </section>
            )}

            <section className="space-y-2 pt-2">
              <h2 className="text-base font-semibold text-foreground">Mis paquetes</h2>
              {mios.isLoading && <p className="text-sm text-muted-foreground">Cargando…</p>}
              {mios.error && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">No se pudieron cargar tus paquetes: {errMsg(mios.error)}</p>}
              {mios.data?.length === 0 && <p className="text-sm text-muted-foreground">Aún no has recibido paquetes.</p>}
              <ul className="space-y-2">
                {(mios.data ?? []).map((p) => (
                  <li key={p.ticket_id} className="overflow-hidden rounded-lg border border-border">
                    <button type="button" onClick={() => revisar(p.ticket_id)}
                      className="flex w-full items-center justify-between gap-3 p-3 text-left hover:bg-muted/40 focus-visible:bg-muted/40 focus-visible:outline-none">
                      <span className="min-w-0">
                        <span className="block truncate text-base font-medium text-foreground">{p.ticket || p.ticket_id} · {p.cliente || "Sin nombre"}</span>
                        <span className="block text-sm text-muted-foreground">{horaEscaneo(p.escaneado_en)}</span>
                        <NombresRecepcion asignado={p.asignado_email} escaneado={p.escaneado_por_email} />
                      </span>
                      <span className={cn("shrink-0 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap", claseRecepcion(p.estado))}>{etiquetaRecepcion(p.estado)}</span>
                    </button>
                    {isAdmin && (
                      <div className="flex justify-end border-t border-border/60 bg-muted/10 px-3 py-2">
                        <Button type="button" variant="outline" size="sm" onClick={() => setReasignando(p)}>Reasignar</Button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </main>
      </div>
      <RevisarContenidoSheet />
      {isAdmin && (
        <DialogoReasignarRecepcion
          key={reasignando?.ticket_id ?? "sin-caso"}
          paquete={reasignando}
          onClose={() => setReasignando(null)}
          onReasignado={() => { void qc.invalidateQueries({ queryKey: ["mis-paquetes"] }); }}
        />
      )}
    </SidebarProvider>
  );
}

function DatosCaso({ caso }: { caso: ResumenTicket | null }) {
  if (!caso) return null;
  return (
    <div className="text-base">
      <p className="font-semibold">{caso.ticket || caso.ticket_id}</p>
      <p>{caso.cliente || "Sin nombre"}</p>
      {caso.pedido && <p className="text-sm opacity-80">Pedido #{caso.pedido}</p>}
      <NombresRecepcion asignado={caso.recepcion?.asignado_email} escaneado={caso.recepcion?.escaneado_por_email} />
    </div>
  );
}

function NombresRecepcion({ asignado, escaneado }: { asignado: string | null | undefined; escaneado: string | null | undefined }) {
  const nombreAsignacion = nombreAsignado(asignado);
  const nombreEscaneo = nombreAsignado(escaneado);
  const distintoEscaneo = !!nombreEscaneo && !esMiCaso(asignado, escaneado);
  if (!nombreAsignacion && !distintoEscaneo) return null;
  return (
    <span className="mt-1 block space-y-0.5 text-sm opacity-80">
      {nombreAsignacion && <span className="block">Asignado a: {nombreAsignacion}</span>}
      {distintoEscaneo && <span className="block">Recibido por: {nombreEscaneo}</span>}
    </span>
  );
}

function ListaPrendas({ prendas }: { prendas: PrendaResumen[] | null | undefined }) {
  if (!prendas?.length) return null;
  return (
    <div>
      <p className="mb-1 text-sm font-medium">Prendas esperadas</p>
      <ul className="space-y-1.5">
        {prendas.map((p) => (
          <li key={p.producto_id} className="rounded-md border border-emerald-200 bg-background p-2 text-sm text-foreground">
            <span className="font-medium">{p.nombre || "Sin nombre"}</span>
            {p.grupo && <span className="text-muted-foreground"> · {p.grupo}</span>}
            {p.comentario && <span className="block italic text-muted-foreground">“{p.comentario}”</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
