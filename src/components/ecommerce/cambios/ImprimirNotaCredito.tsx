import { useState, type FormEvent, type MouseEvent } from "react";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { imprimirNotaCredito, rolPuedeImprimirNotaCredito } from "@/lib/imprimir-nota-credito";
import { cn } from "@/lib/utils";

/** Imprime una nota existente; la lista usa la versión compacta y el detalle el botón de ancho completo. */
export function BotonImprimirNotaCredito({ numero, compacto = false }: { numero: string | null | undefined; compacto?: boolean }) {
  const { session } = useAuth();
  const role = session?.user?.app_metadata?.role as string | undefined;
  if (!numero?.trim() || !rolPuedeImprimirNotaCredito(role)) return null;

  const imprimir = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    void imprimirNotaCredito(numero, session?.access_token ?? "");
  };

  return (
    <Button type="button" variant="outline" size={compacto ? "sm" : "default"} aria-label="Imprimir nota crédito"
      title="Imprimir nota crédito" className={cn(compacto ? "h-8 shrink-0 px-2" : "w-full")} onClick={imprimir}>
      <Printer className="h-4 w-4 mr-1.5" />
      <span className={compacto ? "hidden sm:inline" : undefined}>Imprimir nota crédito</span>
    </Button>
  );
}

/** Impresión de notas creadas por fuera de Selliq a partir de su número en NetSuite. */
export function ImprimirNotaPorNumero() {
  const { session } = useAuth();
  const [numero, setNumero] = useState("");
  const role = session?.user?.app_metadata?.role as string | undefined;
  if (!rolPuedeImprimirNotaCredito(role)) return null;

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (numero.trim()) void imprimirNotaCredito(numero, session?.access_token ?? "");
  };

  return (
    <form className="flex shrink-0 items-end gap-2" onSubmit={enviar}>
      <div className="space-y-1">
        <label htmlFor="imprimir-nota-numero" className="block text-xs font-medium text-muted-foreground">Imprimir nota por número</label>
        <Input id="imprimir-nota-numero" value={numero} onChange={(e) => setNumero(e.target.value)}
          placeholder="Ej. CM15208" autoComplete="off" className="h-9 w-36 text-sm" />
      </div>
      <Button type="submit" variant="outline" size="sm" className="h-9" disabled={!numero.trim()}>
        <Printer className="h-4 w-4 mr-1.5" /> Imprimir
      </Button>
    </form>
  );
}
