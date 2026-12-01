import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Pencil, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { bogotaInputToIso, isoToBogotaInput } from "@/lib/bf-live";

type Evento = { id: number; nombre: string; inicio: string; fin: string; meta: number | null; hito_celebracion: number; sonido: boolean; activo: boolean };
type Form = { id: number | null; nombre: string; inicio: string; fin: string; meta: string; hito: string; sonido: boolean };

const emptyForm: Form = { id: null, nombre: "", inicio: "", fin: "", meta: "", hito: "100000000", sonido: true };
const fmtDate = (v: string) => new Date(v).toLocaleString("es-CO", { timeZone: "America/Bogota", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true });
const money = (v: number | null) => v === null || v === undefined ? "—" : `$ ${Number(v).toLocaleString("es-CO")}`;

export function EventosDialog({ open, onOpenChange, onChanged }: { open: boolean; onOpenChange: (v: boolean) => void; onChanged: () => void }) {
  const qc = useQueryClient();
  const [form, setForm] = useState<Form | null>(null);
  const [saving, setSaving] = useState(false);
  const { data: eventos = [], isLoading, error } = useQuery({
    queryKey: ["eventos-venta"],
    enabled: open,
    queryFn: async () => {
      const { data, error } = await supabase.from("eventos_venta").select("*").order("inicio", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Evento[];
    },
  });
  const reload = () => qc.invalidateQueries({ queryKey: ["eventos-venta"] });

  async function toggle(ev: Evento, activo: boolean) {
    const { error } = await supabase.rpc("evento_venta_activar", { p_id: ev.id, p_activo: activo });
    if (error) { toast.error(`No se pudo cambiar el evento: ${error.message}`); return; }
    await reload();
    onChanged();
  }

  async function save() {
    if (!form) return;
    if (!form.nombre.trim() || !form.inicio || !form.fin) { toast.error("Completa nombre, inicio y fin"); return; }
    setSaving(true);
    const { error } = await supabase.rpc("evento_venta_guardar", {
      p_id: form.id as unknown as number,
      p_nombre: form.nombre.trim(),
      p_inicio: bogotaInputToIso(form.inicio),
      p_fin: bogotaInputToIso(form.fin),
      p_meta: (form.meta.trim() ? Number(form.meta) : null) as unknown as number,
      p_hito: Number(form.hito) || 100_000_000,
      p_sonido: form.sonido,
    });
    setSaving(false);
    if (error) { toast.error(`No se pudo guardar: ${error.message}`); return; }
    toast.success("Evento guardado");
    setForm(null);
    await reload();
    onChanged();
  }

  return <Dialog open={open} onOpenChange={v => { if (!v) setForm(null); onOpenChange(v); }}>
    <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
      <DialogHeader>
        <DialogTitle>Eventos de venta</DialogTitle>
        <DialogDescription>Solo un evento puede estar activo. Fechas en hora de Bogotá.</DialogDescription>
      </DialogHeader>
      {form ? <div className="space-y-4">
        <div className="space-y-1"><Label htmlFor="ev-nombre">Nombre</Label><Input id="ev-nombre" value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} placeholder="BLACK FRIDAY 2026 · MONASTERY" /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1"><Label htmlFor="ev-inicio">Inicio</Label><Input id="ev-inicio" type="datetime-local" value={form.inicio} onChange={e => setForm({ ...form, inicio: e.target.value })} /></div>
          <div className="space-y-1"><Label htmlFor="ev-fin">Fin</Label><Input id="ev-fin" type="datetime-local" value={form.fin} onChange={e => setForm({ ...form, fin: e.target.value })} /></div>
          <div className="space-y-1"><Label htmlFor="ev-meta">Meta (COP, opcional)</Label><Input id="ev-meta" type="number" min={0} value={form.meta} onChange={e => setForm({ ...form, meta: e.target.value })} /></div>
          <div className="space-y-1"><Label htmlFor="ev-hito">Hito de celebración (COP)</Label><Input id="ev-hito" type="number" min={1} value={form.hito} onChange={e => setForm({ ...form, hito: e.target.value })} /></div>
        </div>
        <div className="flex items-center gap-2"><Switch id="ev-sonido" checked={form.sonido} onCheckedChange={v => setForm({ ...form, sonido: v })} /><Label htmlFor="ev-sonido">Sonido</Label></div>
        <DialogFooter><Button variant="outline" onClick={() => setForm(null)}>Cancelar</Button><Button onClick={save} disabled={saving}>{saving ? "Guardando…" : "Guardar"}</Button></DialogFooter>
      </div> : <div className="space-y-3">
        <Button size="sm" onClick={() => setForm(emptyForm)}><Plus />Nuevo evento</Button>
        {error && <p role="alert" className="text-sm text-destructive">{(error as Error).message}</p>}
        {isLoading && <p className="text-sm text-muted-foreground">Cargando…</p>}
        {!isLoading && !eventos.length && <p className="text-sm text-muted-foreground">Aún no hay eventos.</p>}
        {eventos.map(ev => <div key={ev.id} className="flex flex-wrap items-center justify-between gap-3 rounded-md border p-3">
          <div className="min-w-0 text-sm">
            <p className="font-semibold">{ev.nombre}</p>
            <p className="text-muted-foreground">{fmtDate(ev.inicio)} → {fmtDate(ev.fin)}</p>
            <p className="text-muted-foreground">Meta {money(ev.meta)} · Hito {money(ev.hito_celebracion)}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2"><Switch id={`ev-activo-${ev.id}`} checked={ev.activo} onCheckedChange={v => void toggle(ev, v)} /><Label htmlFor={`ev-activo-${ev.id}`}>Activo</Label></div>
            <Button variant="outline" size="icon" aria-label={`Editar ${ev.nombre}`} onClick={() => setForm({ id: ev.id, nombre: ev.nombre, inicio: isoToBogotaInput(ev.inicio), fin: isoToBogotaInput(ev.fin), meta: ev.meta === null ? "" : String(ev.meta), hito: String(ev.hito_celebracion), sonido: ev.sonido })}><Pencil /></Button>
          </div>
        </div>)}
      </div>}
    </DialogContent>
  </Dialog>;
}
