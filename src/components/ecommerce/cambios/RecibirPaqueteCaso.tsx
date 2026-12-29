import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, PackageCheck, ScanLine } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useUserRole } from "@/hooks/useUserRole";
import { type Caso } from "@/lib/casos-cambios";
import { AVISO_GARANTIA, esGarantia, parametrosRecibir, type RespuestaRecibir } from "@/lib/recibir-paquetes";
import { rolPuedeRecibirCaso } from "@/lib/rol-calidad";
import { Escaner } from "./Escaner";
import { errMsg } from "./useParamsUrl";

type CasoRecepcion = Pick<Caso, "ticket_id" | "ticket" | "cliente_nombre" | "proxima_accion" | "recepcion_estado">;

const ACCIONES_RECIBIR_PAQUETE = new Set([
  "Recibir paquete",
  "Esperando paquete",
  "Esperando que el cliente envíe",
  "Revisar novedad de la guía",
  "Falta nota crédito: el reemplazo ya se creó",
]);

/** Recibe desde el detalle un caso aún sin recepción, sin salir de Cambios y Garantías. */
export function RecibirPaqueteCaso({ caso }: { caso: CasoRecepcion }) {
  const { role } = useUserRole();
  const qc = useQueryClient();
  const [abierto, setAbierto] = useState(false);
  const [guia, setGuia] = useState("");
  const [escaneando, setEscaneando] = useState(false);
  const [errorGuia, setErrorGuia] = useState<string | null>(null);

  const recibir = useMutation({
    mutationFn: async ({ forzar = false }: { forzar?: boolean } = {}) => {
      const parametros = parametrosRecibir({
        codigo: caso.ticket || caso.ticket_id,
        forzar,
        esAdmin: false,
        guiaReal: guia.trim() || null,
      });
      const { data, error } = await (supabase.rpc as any)("recibir_paquete", parametros);
      if (error) throw error;
      return (data ?? {}) as RespuestaRecibir;
    },
    onSuccess: (r) => {
      if (r.ok !== true) return;
      void qc.invalidateQueries({ queryKey: ["casos-cambios-garantias"] });
      void qc.invalidateQueries({ queryKey: ["mis-paquetes"] });
    },
  });

  const sinRecepcion = !caso.recepcion_estado?.trim();
  if (!rolPuedeRecibirCaso(role) || !sinRecepcion || !ACCIONES_RECIBIR_PAQUETE.has(caso.proxima_accion ?? "")) return null;

  const abrir = () => {
    recibir.reset();
    setGuia("");
    setEscaneando(false);
    setErrorGuia(null);
    setAbierto(true);
  };
  const r = recibir.data;

  return (
    <>
      <Button type="button" className="w-full" onClick={abrir}>
        <PackageCheck className="mr-2 h-4 w-4" /> Recibir paquete
      </Button>
      <Dialog open={abierto} onOpenChange={(o) => { if (!o && !recibir.isPending) setAbierto(false); }}>
        <DialogContent className="max-h-[90vh] max-w-md overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Recibir paquete</DialogTitle>
            <DialogDescription>{[caso.ticket || caso.ticket_id, caso.cliente_nombre].filter(Boolean).join(" · ")}</DialogDescription>
          </DialogHeader>

          {r?.ok === true ? (
            <div className="space-y-3">
              <p role="status" className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-800">
                {r.mensaje || "Paquete recibido"}
              </p>
              {esGarantia(r) && <p role="status" className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm font-semibold text-amber-900">{AVISO_GARANTIA}</p>}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="space-y-2">
                <label htmlFor={`guia-real-${caso.ticket_id}`} className="block text-sm font-medium text-foreground">Guía con la que llegó (opcional)</label>
                <div className="flex gap-2">
                  <Input id={`guia-real-${caso.ticket_id}`} className="h-12 text-base" autoComplete="off" autoCapitalize="characters"
                    value={guia} onChange={(e) => setGuia(e.target.value)} />
                  <Button type="button" variant="outline" className="h-12" onClick={() => { setErrorGuia(null); setEscaneando((v) => !v); }}>
                    <ScanLine className="mr-2 h-4 w-4" /> {escaneando ? "Cerrar cámara" : "Escanear"}
                  </Button>
                </div>
              </div>
              {escaneando && (
                <Escaner
                  onCodigo={(c) => { setGuia(c); setEscaneando(false); }}
                  onError={(m) => { setEscaneando(false); setErrorGuia(m); }}
                  onFotoError={(m) => { setEscaneando(false); setErrorGuia(m); }}
                />
              )}
              {errorGuia && <p role="alert" className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">{errorGuia}</p>}
              {recibir.error && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{errMsg(recibir.error)}</p>}
              {r && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{r.mensaje || "No se pudo recibir el paquete"}</p>}
            </div>
          )}

          <DialogFooter className="gap-2">
            {r?.ok === true ? (
              <Button type="button" onClick={() => setAbierto(false)}>Cerrar</Button>
            ) : (
              <>
                <Button type="button" variant="outline" disabled={recibir.isPending} onClick={() => setAbierto(false)}>Cancelar</Button>
                {r?.motivo === "rechazado" && r.puede_forzar === true ? (
                  <Button type="button" variant="destructive" disabled={recibir.isPending} onClick={() => recibir.mutate({ forzar: true })}>
                    {recibir.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Recibir de todos modos
                  </Button>
                ) : (
                  <Button type="button" disabled={recibir.isPending} onClick={() => recibir.mutate({})}>
                    {recibir.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Recibir paquete
                  </Button>
                )}
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
