import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  calcularEstadoSincronizacionReverso,
  mensajeSincronizacionReversoAtrasada,
  REFRESCO_SINCRONIZACION_REVERSO_MS,
  textoReverssoActualizado,
} from "@/lib/reverso-sincronizacion";

function useSincronizacionReverso() {
  const [ahora, setAhora] = useState(() => Date.now());
  const consulta = useQuery({
    queryKey: ["reverso-tickets", "ultima-sincronizacion"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("reverso_tickets")
        .select("max:sincronizado_en.max()");
      if (error) throw error;
      const fila = data?.[0] as unknown as { max?: unknown } | undefined;
      return typeof fila?.max === "string" ? fila.max : null;
    },
    refetchInterval: REFRESCO_SINCRONIZACION_REVERSO_MS,
    staleTime: REFRESCO_SINCRONIZACION_REVERSO_MS,
  });

  useEffect(() => {
    const intervalo = window.setInterval(() => setAhora(Date.now()), REFRESCO_SINCRONIZACION_REVERSO_MS);
    return () => window.clearInterval(intervalo);
  }, []);

  return { sincronizadoEn: consulta.data, ahora };
}

export function EstadoSincronizacionReverso({ variante }: { variante: "texto" | "banner" }) {
  const { sincronizadoEn, ahora } = useSincronizacionReverso();
  const estado = calcularEstadoSincronizacionReverso(sincronizadoEn, ahora);
  if (!sincronizadoEn || !estado) return null;

  if (estado.atrasada) {
    return variante === "banner" ? (
      <div role="alert" className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
        {mensajeSincronizacionReversoAtrasada(sincronizadoEn)}
      </div>
    ) : null;
  }

  return variante === "texto" ? (
    <span className="text-[11px] font-normal text-muted-foreground whitespace-nowrap">
      {textoReverssoActualizado(estado.minutos)}
    </span>
  ) : null;
}
