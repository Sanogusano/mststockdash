import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { rutaForzada } from "@/lib/crm-tiendas";
import { RUTA_CAMBIAR_CLAVE, debeCambiarClave } from "@/lib/cambiar-clave";
import { rutaForzadaCalidad } from "@/lib/rol-calidad";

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

  // Con clave temporal no se entra a ninguna pantalla hasta cambiarla.
  if (debeCambiarClave(session)) return <Navigate to={RUTA_CAMBIAR_CLAVE} replace />;

  // El rol crm_tienda solo entra a su CRM y a las pantallas de consulta de su tienda, sin importar la ruta que escriba.
  const destino = rutaForzada(session.user?.app_metadata?.role, pathname, session.user?.app_metadata?.location_id);
  if (destino) return <Navigate to={destino} replace />;

  const destinoCalidad = rutaForzadaCalidad(session.user?.app_metadata?.role, pathname);
  if (destinoCalidad) return <Navigate to={destinoCalidad} replace />;

  return <>{children}</>;
}

/** Para rutas sin sesión obligatoria (página no encontrada): también devuelve a crm_tienda a su módulo. */
export function RedirigeCrmTienda({ children }: { children: React.ReactNode }) {
  const { session } = useAuth();
  const { pathname } = useLocation();
  if (debeCambiarClave(session)) return <Navigate to={RUTA_CAMBIAR_CLAVE} replace />;
  const destino = rutaForzada(session?.user?.app_metadata?.role, pathname, session?.user?.app_metadata?.location_id);
  if (destino) return <Navigate to={destino} replace />;
  const destinoCalidad = rutaForzadaCalidad(session?.user?.app_metadata?.role, pathname);
  return destinoCalidad ? <Navigate to={destinoCalidad} replace /> : <>{children}</>;
}
