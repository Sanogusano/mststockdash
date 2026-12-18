import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { BUCKET_PIEZAS, segundosRestantes, tiendasConNombre, type TiendaCrm, type Biblioteca, type EnvioCrm, type Freno, type Nivel } from "@/lib/crm-tiendas";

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

export async function cargarEnviados(location: string): Promise<EnvioCrm[]> {
  const { data, error } = await rpc("crm_enviados", { p_location: location, p_limite: 200 });
  if (error) throw error;
  return (data?.envios ?? []) as EnvioCrm[];
}

/** Tiendas con el CRM activo (crm_config_tienda) y su nombre (locations), en dos consultas. */
export async function cargarTiendasCrm(): Promise<TiendaCrm[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any;
  const cfg = await db.from("crm_config_tienda").select("location_id").eq("activo", true);
  if (cfg.error) throw cfg.error;
  const ids = ((cfg.data ?? []) as { location_id: string }[]).map((r) => String(r.location_id));
  if (!ids.length) return [];
  const loc = await db.from("locations").select("location_id,name").in("location_id", ids);
  if (loc.error) throw loc.error;
  return tiendasConNombre(ids, loc.data ?? []);
}

/** Muestra el error en un toast, con el mensaje tal cual, una vez por mensaje. */
export function useToastError(error: unknown) {
  const msg = error ? errMsg(error) : null;
  useEffect(() => { if (msg) toast.error(msg); }, [msg]);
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

export const Aviso = ({ children, tono = "rojo" }: { children: React.ReactNode; tono?: "rojo" | "ambar" }) => (
  <p role="alert" className={`rounded-md border px-3 py-2 text-base ${tono === "rojo" ? "border-red-300 bg-red-50 text-red-800" : "border-amber-300 bg-amber-50 text-amber-900"}`}>{children}</p>
);

/** Colores sobrios por nivel de bono: bajo slate, medio ámbar, alto rosa. */
export const ESTILO_NIVEL: Record<Nivel, { top: string; chip: string; activo: string }> = {
  bajo: { top: "border-t-slate-400", chip: "border-slate-200 bg-slate-100 text-slate-700", activo: "border-slate-500 bg-slate-200 text-slate-900" },
  medio: { top: "border-t-amber-500", chip: "border-amber-200 bg-amber-50 text-amber-800", activo: "border-amber-500 bg-amber-100 text-amber-900" },
  alto: { top: "border-t-rose-500", chip: "border-rose-200 bg-rose-50 text-rose-700", activo: "border-rose-500 bg-rose-100 text-rose-800" },
};

/** Chip de selección única; va dentro de un role="radiogroup". */
export function ChipFiltro({ activo, onClick, children, claseActivo = "border-slate-900 bg-slate-900 text-white", clase = "border-slate-200 bg-white text-slate-700 hover:bg-slate-100" }: {
  activo: boolean; onClick: () => void; children: React.ReactNode; claseActivo?: string; clase?: string;
}) {
  return (
    <button
      type="button" role="radio" aria-checked={activo} onClick={onClick}
      className={cn("min-h-10 rounded-full border px-3.5 py-1.5 text-sm font-medium tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", activo ? claseActivo : clase)}
    >{children}</button>
  );
}

export function Barra({ valor, max, tono = "slate" }: { valor: number; max: number; tono?: "slate" | "amber" | "rose" }) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (valor / max) * 100)) : 0;
  const color = tono === "amber" ? "bg-amber-500" : tono === "rose" ? "bg-rose-500" : "bg-slate-500";
  return (
    <div role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={valor} className="mb-1 mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200">
      <div className={cn("h-full rounded-full", color)} style={{ width: `${pct}%` }} />
    </div>
  );
}

/** Estado vacío con una ilustración simple de tarjetas apiladas. */
export function EstadoVacio({ texto }: { texto: string }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <svg aria-hidden viewBox="0 0 120 80" className="h-20 w-28 text-slate-300" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <rect x="22" y="8" width="76" height="46" rx="8" className="fill-slate-50" />
        <rect x="12" y="20" width="76" height="46" rx="8" className="fill-white" />
        <circle cx="30" cy="38" r="7" />
        <path d="M44 34h30M44 43h20M24 56h52" />
        <circle cx="96" cy="60" r="10" className="fill-white" />
        <path d="M103 67l8 8" />
      </svg>
      <p className="text-base text-muted-foreground">{texto}</p>
    </div>
  );
}

/** Ícono de WhatsApp: burbuja con auricular, en el color del texto. */
export const WhatsappIcon = ({ className }: { className?: string }) => (
  <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
    <path
      transform="translate(7.3 6.6) scale(0.4)" fill="currentColor" stroke="none"
      d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"
    />
  </svg>
);
