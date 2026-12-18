import { Aviso } from "./comun";

/** La lista de envíos necesita una función en Supabase que todavía no existe. */
export function EnviadosTab() {
  return (
    <div className="max-w-2xl space-y-3">
      <Aviso tono="ambar">Esta vista todavía no está disponible: falta la función en Supabase que entrega los envíos de la tienda.</Aviso>
      <p className="text-base text-muted-foreground">
        Cuando exista, aquí se verán los últimos envíos con fecha, cliente, enfoque, bono, asesora y si el cliente abrió el catálogo.
      </p>
    </div>
  );
}
