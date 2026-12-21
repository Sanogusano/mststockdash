import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { toast } from "sonner";
import { useUserRole } from "@/hooks/useUserRole";
import { useUserPermissions } from "@/hooks/useUserPermissions";
import { useUserScope } from "@/hooks/useUserScope";
import { EmptyScopeState } from "@/components/EmptyScopeState";

interface Props {
  module: string;
  /** Módulos alternativos: basta con tener el permiso en `module` o en cualquiera de estos. */
  anyOf?: string[];
  action: string;
  /** Si true, exige que el usuario (no-admin) tenga al menos 1 ubicación en su scope.
   *  Si scope === [] o null para no-admin, muestra EmptyScopeState en vez del contenido. */
  requireScope?: boolean;
  children: ReactNode;
}

/**
 * Guard de ruta basado en permisos.
 *
 * - Failsafe: admin (app_metadata.role === 'admin') siempre pasa.
 * - Mientras carga permisos → spinner; sin esto se producen "flashes".
 * - Si el rol del usuario requiere scope (rol "tienda"), valida que sea no-vacío.
 */
export function RequirePermission({ module, anyOf, action, requireScope, children }: Props) {
  const { isAdmin, role, loading: roleLoading } = useUserRole();
  // isPending (no isLoading): mientras la sesión aún no llega a esta consulta no hay permisos que evaluar,
  // y negar el acceso en ese instante devolvía al usuario al inicio aunque sí tuviera permiso.
  const { data: permissions, isPending: permsLoading } = useUserPermissions();
  const { scope, loading: scopeLoading } = useUserScope();

  // Loading global — evitamos flashes
  if (roleLoading || permsLoading || scopeLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-muted-foreground">Verificando permisos...</p>
        </div>
      </div>
    );
  }

  // Failsafe admin — siempre pasa
  if (isAdmin) return <>{children}</>;

  // Check de permiso normal
  const hasPermission = (permissions ?? []).some(
    (p) => [module, ...(anyOf ?? [])].includes(p.module_key) && p.action_key === action && p.granted === true,
  );

  if (!hasPermission) {
    // Usuarios con acceso al Catálogo aterrizan allí (p. ej. solo "comercial.catalogo").
    const canCatalogo = (permissions ?? []).some(
      (p) => p.module_key === "comercial.catalogo" && p.action_key === "view" && p.granted === true,
    );
    if (canCatalogo && module !== "comercial.catalogo") return <Navigate to="/catalogo" replace />;
    toast.error("No tienes permiso para acceder a esta sección");
    return <Navigate to="/" replace />;
  }

  // Check de scope si la ruta lo exige Y el rol requiere scope (tienda)
  // Para roles globales (gerencia, finanzas, etc.) scope=null es válido.
  const roleRequiresScope = role === "tienda";
  if (requireScope && roleRequiresScope) {
    if (scope === null || scope.length === 0) {
      return <EmptyScopeState />;
    }
  }

  return <>{children}</>;
}
