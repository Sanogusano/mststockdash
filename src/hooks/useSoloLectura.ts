import { useUserRole } from "@/hooks/useUserRole";
import { esSoloLectura } from "@/lib/rol-producto";

/** true para el rol producto: sus pantallas ocultan exportar, descargar, cargar, editar, crear y configurar. */
export function useSoloLectura(): boolean {
  const { role } = useUserRole();
  return esSoloLectura(role);
}
