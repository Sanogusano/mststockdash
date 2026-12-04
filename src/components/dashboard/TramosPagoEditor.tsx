import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { nuevoTramo, validarTramos, type TramoPago } from "@/lib/incentivo-tramos";

interface Props { tramos: TramoPago[]; onChange: (t: TramoPago[]) => void }

const num = (v: string) => (v === "" ? NaN : Number(v));

export function TramosPagoEditor({ tramos, onChange }: Props) {
  const set = (i: number, patch: Partial<TramoPago>) => onChange(tramos.map((t, k) => (k === i ? { ...t, ...patch } : t)));
  const error = tramos.length ? validarTramos(tramos) : null;
  return (
    <div className="space-y-2 rounded-md border p-3">
      <Label className="text-xs">Tramos de pago por unidad</Label>
      <div className="grid grid-cols-[1fr_1fr_1.4fr_auto] gap-2 text-[11px] text-muted-foreground">
        <span>Desde (uds)</span><span>Hasta (uds)</span><span>Valor por unidad ($)</span><span className="w-8" />
      </div>
      {tramos.map((t, i) => (
        <div key={i} className="grid grid-cols-[1fr_1fr_1.4fr_auto] gap-2">
          <Input type="number" min={1} className="h-9" aria-label={`Desde tramo ${i + 1}`}
            value={Number.isNaN(t.desde) ? "" : t.desde} onChange={(e) => set(i, { desde: num(e.target.value) })} />
          <Input type="number" min={1} className="h-9" placeholder="En adelante" aria-label={`Hasta tramo ${i + 1}`}
            value={t.hasta ?? ""} onChange={(e) => set(i, { hasta: e.target.value === "" ? null : Number(e.target.value) })} />
          <Input type="number" min={0} className="h-9" placeholder="Ej: 10000" aria-label={`Valor tramo ${i + 1}`}
            value={Number.isNaN(t.valor) || t.valor === 0 ? "" : t.valor} onChange={(e) => set(i, { valor: e.target.value === "" ? 0 : Number(e.target.value) })} />
          <Button type="button" variant="ghost" size="icon" className="h-9 w-8" aria-label="Quitar tramo"
            onClick={() => onChange(tramos.filter((_, k) => k !== i))} disabled={tramos.length === 1}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={() => onChange([...tramos, nuevoTramo(tramos)])}>
        <Plus className="h-3.5 w-3.5 mr-1" /> Agregar tramo
      </Button>
      {error ? <p className="text-[11px] text-destructive">{error}</p>
        : <p className="text-[11px] text-muted-foreground">Deja "Hasta" vacío en el último tramo para que aplique en adelante.</p>}
    </div>
  );
}
