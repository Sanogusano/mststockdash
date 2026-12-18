import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { esSoloTienda, tiendaEnDescuentos } from "@/lib/crm-tiendas";

/**
 * Tienda fija del rol tienda (crm_tienda).
 *
 * - `fija`: la pantalla debe filtrar por `locationId`, ocultar el selector de tienda y las acciones.
 * - `listo`: ya se sabe el rol y la tienda; antes de eso no se debe consultar nada, para no pedir datos sin filtro.
 * - `bloqueo`: mensaje cuando la tienda no se puede identificar; con bloqueo no se muestran datos.
 */
export function useTiendaFija() {
  const { session, loading } = useAuth();
  const fija = esSoloTienda(session?.user?.app_metadata?.role as string | undefined);
  const crudo = session?.user?.app_metadata?.location_id;
  const locationId = fija && crudo != null && crudo !== "" ? String(crudo) : null;

  const datos = useQuery({
    queryKey: ["tienda-fija", locationId],
    enabled: !!locationId,
    staleTime: 30 * 60 * 1000,
    queryFn: async () => {
      const [tienda, netsuite] = await Promise.all([
        supabase.from("locations").select("name").eq("location_id", locationId!).maybeSingle(),
        (supabase as any).from("netsuite_location_mapping").select("netsuite_location_name").eq("internal_location_id", locationId!).limit(1),
      ]);
      if (tienda.error) throw tienda.error;
      return {
        nombre: (tienda.data?.name as string | null | undefined) ?? null,
        nombreDescuentos: netsuite.error ? null : tiendaEnDescuentos(netsuite.data?.[0]?.netsuite_location_name) || null,
        errorDescuentos: (netsuite.error?.message as string | undefined) ?? null,
      };
    },
  });

  const listo = !loading && (!locationId || !datos.isLoading);
  const bloqueo = !listo || !fija
    ? null
    : !locationId
      ? "Tu usuario no tiene una tienda asignada. Pide a un administrador que la configure."
      : datos.error
        ? `No se pudo cargar tu tienda: ${(datos.error as { message?: string })?.message ?? String(datos.error)}`
        : !datos.data?.nombre
          ? "No se encontró tu tienda en la lista de ubicaciones."
          : null;

  return {
    fija,
    locationId,
    nombre: datos.data?.nombre ?? null,
    nombreDescuentos: datos.data?.nombreDescuentos ?? null,
    errorDescuentos: datos.data?.errorDescuentos ?? null,
    listo,
    bloqueo,
  };
}
