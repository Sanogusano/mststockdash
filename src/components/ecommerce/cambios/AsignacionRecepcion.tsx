import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/hooks/useAuth";
import { agruparResponsables, type Responsable, type RespuestaRecibir } from "@/lib/recibir-paquetes";
import { errMsg } from "./useParamsUrl";

export const DESTINO_YO = "yo";

type PaqueteReasignar = { ticket_id: string; ticket: string | null; cliente: string | null };

/** Selector administrativo compartido por la recepción y la reasignación. */
export function SelectorPersonalShopper({ id, value, onChange, disabled = false }: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  const shoppers = useQuery({
    queryKey: ["responsables-cambios"],
    queryFn: async (): Promise<Responsable[]> => {
      const { data, error } = await (supabase.rpc as any)("listar_responsables_cambios");
      if (error) throw error;
      return (data ?? []) as Responsable[];
    },
    staleTime: 60_000,
  });

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-foreground">Asignar a</label>
      <Select value={value} onValueChange={onChange} disabled={disabled || shoppers.isLoading}>
        <SelectTrigger id={id} aria-label="Asignar a" className="h-12 w-full text-base">
          <SelectValue placeholder="Yo" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={DESTINO_YO}>Yo</SelectItem>
          {agruparResponsables(shoppers.data).map((g) => (
            <SelectGroup key={g.label}>
              <SelectLabel>{g.label}</SelectLabel>
              {g.personas.map((p) => (
                <SelectItem key={p.user_id} value={p.user_id}>
                  {p.nombre || p.email || "Sin nombre"}{p.email ? ` · ${p.email}` : ""}
                </SelectItem>
              ))}
            </SelectGroup>
          ))}
        </SelectContent>
      </Select>
      {shoppers.isLoading && <p className="text-xs text-muted-foreground">Cargando responsables…</p>}
      {shoppers.error && (
        <p role="alert" className="text-xs text-red-700">No se pudieron cargar los responsables: {errMsg(shoppers.error)}</p>
      )}
    </div>
  );
}

/** Reasigna una recepción ya creada y mantiene visible el mensaje devuelto por Supabase. */
export function DialogoReasignarRecepcion({ paquete, onClose, onReasignado }: {
  paquete: PaqueteReasignar | null;
  onClose: () => void;
  onReasignado: () => void;
}) {
  const uid = useAuth().session?.user?.id;
  const [destino, setDestino] = useState(DESTINO_YO);
  const reasignar = useMutation({
    mutationFn: async () => {
      if (!paquete || !uid) throw new Error("No se pudo identificar el caso o el usuario actual");
      const { data, error } = await (supabase.rpc as any)("reasignar_recepcion", {
        p_ticket_id: paquete.ticket_id,
        p_asignar_a: destino === DESTINO_YO ? uid : destino,
      });
      if (error) throw error;
      return (data ?? {}) as RespuestaRecibir;
    },
    onSuccess: (r) => {
      if (r.ok === true) onReasignado();
    },
  });
  const r = reasignar.data;
  const exito = r?.ok === true;

  return (
    <Dialog open={!!paquete} onOpenChange={(open) => { if (!open && !reasignar.isPending) onClose(); }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Reasignar caso</DialogTitle>
          <DialogDescription>
            {[paquete?.ticket || paquete?.ticket_id, paquete?.cliente].filter(Boolean).join(" · ")}
          </DialogDescription>
        </DialogHeader>
        <SelectorPersonalShopper id="reasignar-a" value={destino} onChange={setDestino} disabled={reasignar.isPending || exito} />
        {r?.ok === false && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{r.mensaje || "No se pudo reasignar el caso"}</p>}
        {reasignar.error && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">No se pudo reasignar el caso: {errMsg(reasignar.error)}</p>}
        {exito && <p role="status" className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{r.mensaje || "Caso reasignado"}</p>}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose} disabled={reasignar.isPending}>{exito ? "Cerrar" : "Cancelar"}</Button>
          {!exito && (
            <Button type="button" onClick={() => reasignar.mutate()} disabled={!uid || reasignar.isPending}>
              {reasignar.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Reasignar
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
