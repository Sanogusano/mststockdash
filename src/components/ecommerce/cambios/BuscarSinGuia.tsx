import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, ScanLine, Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { fechaCorta } from "@/lib/casos-cambios";
import { TEXTO_BUSCAR_SIN_GUIA, etiquetaRecepcion, type CasoBusqueda, type RespuestaBusqueda } from "@/lib/recibir-paquetes";
import { Escaner } from "./Escaner";
import { errMsg, useParamsUrl } from "./useParamsUrl";

/** Búsqueda de casos cuando el paquete llega sin la guía de Reversso; recibir pide (opcional) la guía real. */
export function BuscarSinGuia({ onRecibir, ocupado = false }: { onRecibir: (caso: CasoBusqueda, guiaReal: string | null) => void; ocupado?: boolean }) {
  const [sp, cambiar] = useParamsUrl();
  const termino = (sp.get("sin_guia") ?? "").trim();
  const [texto, setTexto] = useState(termino);
  const [elegido, setElegido] = useState<CasoBusqueda | null>(null);
  const [guia, setGuia] = useState("");
  const [escaneando, setEscaneando] = useState(false);
  const [errorGuia, setErrorGuia] = useState<string | null>(null);

  const q = useQuery({
    queryKey: ["buscar-tickets-recepcion", termino],
    enabled: termino.length >= 3,
    staleTime: 0,
    queryFn: async (): Promise<RespuestaBusqueda> => {
      const { data, error } = await (supabase.rpc as any)("buscar_tickets_recepcion", { p_texto: termino });
      if (error) throw error;
      return (data ?? {}) as RespuestaBusqueda;
    },
  });
  const casos = q.data?.ok === true ? q.data.casos ?? [] : [];
  const elegir = (c: CasoBusqueda) => { setGuia(""); setEscaneando(false); setErrorGuia(null); setElegido(c); };
  const cerrar = () => { setEscaneando(false); setElegido(null); };
  const confirmar = () => {
    if (!elegido) return;
    const caso = elegido;
    cerrar();
    setTexto("");
    cambiar({ sin_guia: null });
    onRecibir(caso, guia.trim() || null);
  };

  return (
    <div className="space-y-3 border-t border-border pt-4">
      <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); cambiar({ sin_guia: texto.trim() || null }); }}>
        <label htmlFor="buscar-sin-guia" className="block text-sm font-medium text-foreground">{TEXTO_BUSCAR_SIN_GUIA}</label>
        <div className="flex gap-2">
          <Input id="buscar-sin-guia" className="h-12 text-base" autoComplete="off" value={texto} onChange={(e) => setTexto(e.target.value)} />
          <Button type="submit" variant="outline" className="h-12 px-5 text-base" disabled={texto.trim().length < 3}>
            <Search className="h-4 w-4 mr-2" /> Buscar caso
          </Button>
        </div>
      </form>

      {q.isFetching && <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Buscando casos…</p>}
      {q.error && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">No se pudo buscar: {errMsg(q.error)}</p>}
      {q.data && q.data.ok !== true && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{q.data.mensaje || "No se pudo buscar"}</p>}
      {q.data?.ok === true && !q.isFetching && casos.length === 0 && <p className="text-sm text-muted-foreground">No encontramos casos con “{termino}”.</p>}

      {casos.length > 0 && (
        <ul aria-label="Casos encontrados" className="space-y-2">
          {casos.map((c) => (
            <li key={c.ticket_id} className="space-y-2 rounded-lg border border-border p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-base font-semibold text-foreground">{c.ticket || c.ticket_id}</p>
                  <p className="break-words text-sm text-foreground">{c.cliente || "Sin nombre"}</p>
                  <p className="text-sm text-muted-foreground">
                    {[c.pedido && `Pedido #${c.pedido}`, fechaCorta(c.creado_en), c.tipo].filter(Boolean).join(" · ") || "Sin datos"}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1">
                  {c.es_garantia && <span className="rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-900">Garantía</span>}
                  {c.rechazado && <span className="rounded-full border border-red-200 bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800">Rechazado</span>}
                  {c.recepcion
                    ? <span className="rounded-full border border-emerald-200 bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">Ya recibido · {etiquetaRecepcion(c.recepcion.estado)}</span>
                    : <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">Sin recibir</span>}
                </div>
              </div>
              {!!c.prendas?.length && (
                <ul className="list-disc space-y-0.5 pl-5 text-sm text-muted-foreground">
                  {c.prendas.map((p) => <li key={p.producto_id}>{p.nombre || "Sin nombre"}{p.grupo ? ` · ${p.grupo}` : ""}</li>)}
                </ul>
              )}
              <Button type="button" className="h-12 w-full text-base" disabled={ocupado} onClick={() => elegir(c)}>Recibir este paquete</Button>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={!!elegido} onOpenChange={(o) => { if (!o) cerrar(); }}>
        <DialogContent className="max-h-[90vh] max-w-md overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Recibir este paquete</DialogTitle>
            <DialogDescription>{[elegido?.ticket || elegido?.ticket_id, elegido?.cliente].filter(Boolean).join(" · ")}</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <label htmlFor="guia-real" className="block text-sm font-medium text-foreground">Guía con la que llegó (opcional)</label>
            <div className="flex gap-2">
              <Input id="guia-real" className="h-12 text-base" autoComplete="off" autoCapitalize="characters" value={guia} onChange={(e) => setGuia(e.target.value)} />
              <Button type="button" variant="outline" className="h-12" onClick={() => { setErrorGuia(null); setEscaneando((v) => !v); }}>
                <ScanLine className="h-4 w-4 mr-2" /> {escaneando ? "Cerrar cámara" : "Escanear"}
              </Button>
            </div>
            {escaneando && (
              <Escaner
                onCodigo={(c) => { setGuia(c); setEscaneando(false); }}
                onError={(m) => { setEscaneando(false); setErrorGuia(m); }}
                onFotoError={(m) => { setEscaneando(false); setErrorGuia(m); }}
              />
            )}
            {errorGuia && <p role="alert" className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">{errorGuia}</p>}
          </div>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={cerrar}>Cancelar</Button>
            <Button type="button" onClick={confirmar} disabled={ocupado}>Recibir paquete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
