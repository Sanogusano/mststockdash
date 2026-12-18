import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { BUCKET_PIEZAS, mmss, segundosRestantes, textoFreno, type Biblioteca, type Freno } from "@/lib/crm-tiendas";

// Las funciones del CRM no están en los tipos generados.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const rpc = (fn: string, args?: Record<string, unknown>) => (supabase.rpc as any)(fn, args) as Promise<{ data: any; error: { message: string } | null }>;
export const errMsg = (e: unknown) => (e as { message?: string })?.message ?? String(e);

export const urlPieza = (path: string, descargar = false) =>
  supabase.storage.from(BUCKET_PIEZAS).getPublicUrl(path, descargar ? { download: true } : undefined).data.publicUrl;

export async function cargarBiblioteca(mes: string | null, activacion: number | null): Promise<Biblioteca> {
  const { data, error } = await rpc("crm_biblioteca", { p_mes: mes, p_activacion_id: activacion });
  if (error) throw error;
  return { activaciones: data?.activaciones ?? [], meses: data?.meses ?? [], piezas: data?.piezas ?? [] };
}

/** Cuenta regresiva local a partir del último dato del freno. */
export function useEspera(freno: Freno | undefined, recibidoMs: number) {
  const [ahora, setAhora] = useState(() => Date.now());
  const activo = !!freno && freno.espera_seg > 0;
  useEffect(() => {
    if (!activo) return;
    setAhora(Date.now());
    const t = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(t);
  }, [activo, recibidoMs]);
  return freno ? segundosRestantes(freno.espera_seg, recibidoMs, ahora) : 0;
}

export function FrenoIndicador({ freno, restante, error }: { freno?: Freno; restante: number; error?: string | null }) {
  if (error) return <p className="text-base text-destructive">{error}</p>;
  if (!freno) return <p className="text-base text-muted-foreground">Consultando envíos…</p>;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-base">
      <span className="font-medium text-foreground">{textoFreno(freno)}</span>
      {freno.tope_dia
        ? <span className="font-semibold text-destructive">Se alcanzó el máximo de hoy</span>
        : restante > 0 && <span className="font-semibold text-amber-700">Puedes enviar el siguiente en {mmss(restante)}</span>}
    </div>
  );
}

export const Aviso = ({ children, tono = "rojo" }: { children: React.ReactNode; tono?: "rojo" | "ambar" }) => (
  <p role="alert" className={`rounded-md border px-3 py-2 text-base ${tono === "rojo" ? "border-red-300 bg-red-50 text-red-800" : "border-amber-300 bg-amber-50 text-amber-900"}`}>{children}</p>
);
