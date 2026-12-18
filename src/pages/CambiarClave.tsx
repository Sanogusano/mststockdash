import { useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { rutaInicial } from "@/lib/crm-tiendas";
import { MIN_CLAVE, debeCambiarClave, errorClaveEs, validarClaveNueva, type PasoClave } from "@/lib/cambiar-clave";
import monasteryLogo from "@/assets/monastery-logo-white.jpg";

/** Pantalla obligatoria: mientras el usuario tenga la marca debe_cambiar_clave no puede usar el resto de la app. */
export default function CambiarClavePage() {
  const { session, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const [clave, setClave] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);
  // Si la clave ya quedó guardada y falló un paso posterior, el reintento no la vuelve a cambiar.
  const claveGuardada = useRef<string | null>(null);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  if (!session) return <Navigate to="/login" replace />;
  const role = session.user?.app_metadata?.role as string | undefined;
  if (!debeCambiarClave(session)) return <Navigate to={rutaInicial(role)} replace />;

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    const invalida = validarClaveNueva(clave, confirmacion);
    if (invalida) { setError(invalida); return; }
    setError("");
    setGuardando(true);
    let paso: PasoClave = "guardar";
    try {
      if (claveGuardada.current !== clave) {
        const { error } = await supabase.auth.updateUser({ password: clave });
        if (error) throw error;
        claveGuardada.current = clave;
      }
      paso = "marcar";
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const marca = await (supabase.rpc as any)("marcar_clave_cambiada");
      if (marca.error) throw marca.error;
      paso = "refrescar";
      const sesion = await supabase.auth.refreshSession();
      if (sesion.error) throw sesion.error;
      if (!sesion.data.session || debeCambiarClave(sesion.data.session)) throw new Error("el sistema aún no registra el cambio");
      navigate(rutaInicial(sesion.data.session.user?.app_metadata?.role), { replace: true });
    } catch (err) {
      setError(errorClaveEs(paso, err));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-4">
          <img src={monasteryLogo} alt="Monastery logo" className="h-10 mx-auto" />
          <h1 className="text-lg font-semibold text-foreground">Cambia tu contraseña</h1>
          <p className="text-sm text-muted-foreground">Por seguridad, crea una contraseña nueva antes de continuar.</p>
        </div>

        <form onSubmit={guardar} className="glass-card rounded-xl p-6 space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="clave-nueva">Nueva contraseña</Label>
            <Input id="clave-nueva" type="password" value={clave} onChange={(e) => setClave(e.target.value)}
              placeholder={`Mínimo ${MIN_CLAVE} caracteres`} autoComplete="new-password" maxLength={128} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="clave-confirmacion">Confirmar contraseña</Label>
            <Input id="clave-confirmacion" type="password" value={confirmacion} onChange={(e) => setConfirmacion(e.target.value)}
              placeholder="Escríbela otra vez" autoComplete="new-password" maxLength={128} />
          </div>
          <p className="text-xs text-muted-foreground">Mínimo {MIN_CLAVE} caracteres, con letras y números.</p>

          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

          <Button type="submit" className="w-full" disabled={guardando}>
            {guardando ? "Guardando..." : "Guardar y continuar"}
          </Button>
          <div className="text-center">
            <button type="button" onClick={() => signOut()} className="text-xs text-muted-foreground hover:text-foreground transition-colors">
              Cerrar sesión
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
