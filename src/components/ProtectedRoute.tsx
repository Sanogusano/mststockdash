import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { rutaForzada } from "@/lib/crm-tiendas";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuth();
  const { pathname } = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-muted-foreground">Cargando...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  // El rol crm_tienda solo puede estar en CRM Tiendas, sin importar la ruta que escriba.
  const destino = rutaForzada(session.user?.app_metadata?.role, pathname);
  if (destino) return <Navigate to={destino} replace />;

  return <>{children}</>;
}

/** Para rutas sin sesión obligatoria (página no encontrada): también devuelve a crm_tienda a su módulo. */
export function RedirigeCrmTienda({ children }: { children: React.ReactNode }) {
  const { session } = useAuth();
  const { pathname } = useLocation();
  const destino = rutaForzada(session?.user?.app_metadata?.role, pathname);
  return destino ? <Navigate to={destino} replace /> : <>{children}</>;
}
