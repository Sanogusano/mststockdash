import { supabase } from "@/integrations/supabase/client";
import type { ListaClientesSegmento, TableroSegmentos } from "@/lib/crm-segmentos";

// Estas RPC existentes todavía no están en los tipos generados.
const rpc = (fn: string, args: Record<string, unknown>) => (supabase.rpc as unknown as (fn: string, args: Record<string, unknown>) => Promise<{ data: unknown; error: { message: string } | null }>)(fn, args);
async function consultar<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await rpc(fn, args);
  if (error) throw error;
  const respuesta = data as T & { error?: string };
  if (respuesta?.error) throw new Error(respuesta.error);
  if (!respuesta) throw new Error("La consulta no devolvió datos.");
  return respuesta;
}
export const cargarTableroSegmentos = () => consultar<TableroSegmentos>("crm_tablero_segmentos", {});
export const cargarClientesSegmento = (args: Record<string, unknown>) => consultar<ListaClientesSegmento>("crm_clientes_segmento", args);
