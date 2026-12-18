import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import {
  RESULTADOS, comentarioObligatorio, cuerpoRevision, difiereDelCliente, marcasIniciales, puedeGuardarRevision,
  type Marca, type RespuestaRevision, type ResumenTicket,
} from "@/lib/recibir-paquetes";
import { GenerarNotaCredito } from "./NotaCredito";
import { errMsg, useParamsUrl } from "./useParamsUrl";

const ACTIVO: Record<string, string> = {
  ok: "border-emerald-600 bg-emerald-600 text-white",
  defecto: "border-amber-500 bg-amber-500 text-white",
  no_llego: "border-red-600 bg-red-600 text-white",
};

/** Panel de revisión de contenido. Se abre con el parámetro "revisar" de la URL (id del ticket). */
export function RevisarContenidoSheet() {
  const [sp, cambiar] = useParamsUrl();
  const id = sp.get("revisar");
  const q = useQuery({
    queryKey: ["reverso-resumen-ticket", id],
    enabled: !!id,
    gcTime: 0,
    queryFn: async () => {
      const { data, error } = await (supabase.rpc as any)("reverso_resumen_ticket", { p_ticket_id: id });
      if (error) throw error;
      return (data ?? null) as ResumenTicket | null;
    },
  });
  const c = q.data;
  return (
    <Sheet open={!!id} onOpenChange={(o) => !o && cambiar({ revisar: null })}>
      <SheetContent side="right" className="w-full sm:max-w-xl overflow-y-auto">
        <SheetHeader className="text-left">
          <SheetTitle>Revisar contenido</SheetTitle>
          <SheetDescription>
            {c ? [c.ticket && `Ticket ${c.ticket}`, c.cliente, c.pedido && `Pedido #${c.pedido}`].filter(Boolean).join(" · ")
              : q.isLoading ? "Cargando el caso…" : "Marca cómo llegó cada prenda."}
          </SheetDescription>
        </SheetHeader>
        <div className="mt-4">
          {q.isLoading && <p className="text-sm text-muted-foreground">Cargando…</p>}
          {q.error && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">No se pudo cargar el caso: {errMsg(q.error)}</p>}
          {!q.isLoading && !q.error && id && !c && <p className="text-sm text-muted-foreground">No se encontró el ticket.</p>}
          {c && <FormularioRevision key={c.ticket_id} caso={c} />}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function FormularioRevision({ caso }: { caso: ResumenTicket }) {
  const qc = useQueryClient();
  const prendas = caso.prendas ?? [];
  const [marcas, setMarcas] = useState(() => marcasIniciales(prendas));
  const [notas, setNotas] = useState(caso.recepcion?.notas ?? "");
  const [estado, setEstado] = useState<string | null>(caso.recepcion?.estado ?? null);
  const [sucio, setSucio] = useState(false);
  const [fallo, setFallo] = useState<string | null>(null);

  const marcar = (id: string, cambio: Partial<Marca>) => {
    setSucio(true);
    setMarcas((m) => ({ ...m, [id]: { ...m[id], ...cambio } }));
  };

  const guardar = useMutation({
    mutationFn: async () => {
      const { data, error } = await (supabase.rpc as any)("revisar_contenido", cuerpoRevision(caso.ticket_id, prendas, marcas, notas));
      if (error) throw error;
      return (data ?? {}) as RespuestaRevision;
    },
    onMutate: () => setFallo(null),
    onSuccess: (r) => {
      if (r.ok !== true) { setFallo(r.mensaje || "No se pudo guardar la revisión"); return; }
      setEstado(r.estado ?? null);
      setSucio(false);
      qc.invalidateQueries({ queryKey: ["casos-cambios-garantias"] });
      qc.invalidateQueries({ queryKey: ["mis-paquetes"] });
    },
    onError: (e) => setFallo(errMsg(e)),
  });
  const listo = puedeGuardarRevision(prendas, marcas);

  return (
    <div className="space-y-4">
      {prendas.length === 0 && <p className="text-sm text-muted-foreground">Este ticket no tiene prendas registradas.</p>}
      {prendas.map((p) => {
        const m = marcas[p.producto_id] ?? { resultado: null, comentario: "" };
        const obligatorio = comentarioObligatorio(m.resultado);
        return (
          <div key={p.producto_id} data-testid="prenda-revision" className="rounded-lg border border-border p-3 space-y-3">
            <div className="space-y-0.5">
              <p className="text-base font-semibold text-foreground">{p.nombre || "Sin nombre"}</p>
              {p.motivo && <p className="text-sm text-muted-foreground">{p.motivo}</p>}
              {p.comentario && <p className="text-sm italic text-muted-foreground">“{p.comentario}”</p>}
            </div>
            <div role="group" aria-label={`Resultado de ${p.nombre || "la prenda"}`} className="grid grid-cols-3 gap-2">
              {RESULTADOS.map((r) => (
                <button key={r.key} type="button" aria-pressed={m.resultado === r.key} onClick={() => marcar(p.producto_id, { resultado: r.key })}
                  className={cn("min-h-12 rounded-md border-2 px-2 text-sm font-semibold transition",
                    m.resultado === r.key ? ACTIVO[r.key] : "border-border bg-background text-foreground hover:bg-muted/50")}>
                  {r.label}
                </button>
              ))}
            </div>
            {difiereDelCliente(p.grupo, m.resultado) && (
              <p className="rounded-md border border-amber-200 bg-amber-50 px-2 py-1 text-xs text-amber-800">Diferente a lo que reportó el cliente</p>
            )}
            <div>
              <Textarea aria-label={`Comentario de ${p.nombre || "la prenda"}`} rows={2} className="text-base"
                placeholder={obligatorio ? "Comentario (obligatorio)" : "Comentario (opcional)"}
                value={m.comentario} onChange={(e) => marcar(p.producto_id, { comentario: e.target.value })} />
              {obligatorio && m.comentario.trim() === "" && <p className="mt-1 text-xs text-red-600">Escribe qué pasó con esta prenda.</p>}
            </div>
          </div>
        );
      })}

      <Textarea aria-label="Nota general" rows={2} className="text-base" placeholder="Nota general (opcional)"
        value={notas} onChange={(e) => { setSucio(true); setNotas(e.target.value); }} />

      <Button type="button" size="lg" className="w-full h-12 text-base" disabled={!listo || guardar.isPending} onClick={() => guardar.mutate()}>
        {guardar.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
        {guardar.isPending ? "Guardando…" : "Guardar revisión"}
      </Button>

      {fallo && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{fallo}</p>}
      {!sucio && !fallo && estado === "contenido_ok" && (
        <div className="space-y-3">
          <p role="status" className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-800">Contenido OK. Ya se puede generar la nota crédito</p>
          <GenerarNotaCredito siempre caso={{ ticket_id: caso.ticket_id, ticket: caso.ticket, pedido_original: caso.pedido }} />
        </div>
      )}
      {!sucio && !fallo && estado === "novedad" && (
        <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">
          Caso con novedad: una o más prendas no llegaron. No se puede generar la nota crédito.
        </p>
      )}
    </div>
  );
}
