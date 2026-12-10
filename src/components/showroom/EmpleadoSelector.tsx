import { useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { EmpleadoShowroom } from "@/lib/reserva-showroom";

export function EmpleadoSelector({ empleados, value, onChange, disabled, obligatorio = true }: {
  empleados: EmpleadoShowroom[]; value: EmpleadoShowroom["id"] | null;
  onChange: (id: EmpleadoShowroom["id"]) => void; disabled?: boolean; obligatorio?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const seleccionado = empleados.find((e) => e.id === value);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" role="combobox" aria-label="Empleado" aria-required={obligatorio ? "true" : undefined} aria-expanded={open} disabled={disabled} className="h-auto min-h-8 w-64 max-w-full justify-between gap-2 text-left">
          <span className="min-w-0 whitespace-normal">{seleccionado ? `${seleccionado.nombre} · ${seleccionado.departamento || "Sin departamento"}` : obligatorio ? "Empleado (obligatorio)" : "Empleado (opcional)"}</span>
          <ChevronsUpDown className="h-4 w-4 shrink-0" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 max-w-[calc(100vw-2rem)] p-0" align="start">
        <Command>
          <CommandInput placeholder="Buscar empleado o departamento" />
          <CommandList>
            <CommandEmpty>No se encontraron empleados.</CommandEmpty>
            <CommandGroup>
              {empleados.map((e) => <CommandItem key={e.id} value={`${e.id} ${e.nombre} ${e.departamento || ""}`} onSelect={() => { onChange(e.id); setOpen(false); }}>
                <div className="min-w-0 flex-1"><div>{e.nombre}</div><div className="text-xs text-muted-foreground">{e.departamento || "Sin departamento"}</div></div>
                {value === e.id && <Check className="h-4 w-4 shrink-0" />}
              </CommandItem>)}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}