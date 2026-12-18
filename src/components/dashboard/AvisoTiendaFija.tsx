/** Aviso cuando una pantalla del rol tienda no puede mostrar datos (sin tienda asignada o tienda no identificada). */
export function AvisoTiendaFija({ mensaje }: { mensaje: string }) {
  return (
    <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
      {mensaje}
    </p>
  );
}
