import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, Upload } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { BUCKET_PIEZAS, etiquetaMes, fechaCorta, rutaPieza, validarArchivoPieza, type Activacion } from "@/lib/crm-tiendas";
import { useParamsUrl } from "@/components/ecommerce/cambios/useParamsUrl";
import { Aviso, EstadoVacio, cargarBiblioteca, errMsg, rpc, urlPieza, useToastError } from "./comun";

const grande = "h-12 text-base";

export function BibliotecaTab({ puedeCrearActivacion, puedeSubirPieza }: { puedeCrearActivacion: boolean; puedeSubirPieza: boolean }) {
  const [sp, cambiar] = useParamsUrl();
  const mes = sp.get("mes");
  const act = sp.get("act") ? Number(sp.get("act")) : null;
  const [subir, setSubir] = useState(false);
  const [nueva, setNueva] = useState(false);
  const q = useQuery({ queryKey: ["crm-biblioteca", mes, act], queryFn: () => cargarBiblioteca(mes, act) });
  const d = q.data;
  useToastError(q.error);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div>
          <p className="mb-1 text-sm text-muted-foreground">Mes</p>
          <Select value={mes ?? "todos"} onValueChange={(v) => cambiar({ mes: v === "todos" ? null : v })}>
            <SelectTrigger aria-label="Mes" className={`${grande} w-52`}><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos los meses</SelectItem>
              {(d?.meses ?? []).map((m) => <SelectItem key={m} value={m}>{etiquetaMes(m)}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <p className="mb-1 text-sm text-muted-foreground">Activación</p>
          <Select value={act ? String(act) : "todas"} onValueChange={(v) => cambiar({ act: v === "todas" ? null : v })}>
            <SelectTrigger aria-label="Activación" className={`${grande} w-60`}><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas las activaciones</SelectItem>
              {(d?.activaciones ?? []).map((a) => <SelectItem key={a.id} value={String(a.id)}>{a.nombre}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="ml-auto flex flex-wrap gap-2">
          {puedeCrearActivacion && <Button variant="outline" className={grande} onClick={() => setNueva(true)}><Plus className="mr-2 h-5 w-5" />Nueva activación</Button>}
          {puedeSubirPieza && <Button className={`${grande} bg-slate-900 text-white hover:bg-slate-800`} onClick={() => setSubir(true)}><Upload className="mr-2 h-5 w-5" />Subir pieza</Button>}
        </div>
      </div>

      {q.error && <Aviso>{errMsg(q.error)}</Aviso>}
      {q.isLoading && (
        <div aria-busy className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="aspect-square rounded-xl" />)}
        </div>
      )}
      {d && d.piezas.length === 0 && <EstadoVacio texto="Aún no hay piezas con estos filtros" />}
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
        {(d?.piezas ?? []).map((p) => (
          <li key={p.id} tabIndex={0} className="group overflow-hidden rounded-xl border border-slate-200 bg-white transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <div className="relative">
              {p.tipo === "video"
                ? <video src={urlPieza(p.storage_path)} controls preload="metadata" className="aspect-square w-full bg-slate-900 object-contain" />
                : <img src={urlPieza(p.storage_path)} alt={p.descripcion || p.activacion} loading="lazy" className="aspect-square w-full object-cover" />}
              <div className="pointer-events-none absolute inset-x-0 top-0 bg-slate-900/80 px-3 py-2 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus:opacity-100 [@media(hover:none)]:opacity-100">
                <p className="truncate text-sm font-semibold">{p.activacion}</p>
                <p className="text-xs tabular-nums text-slate-200">{Number(p.usos) || 0} {Number(p.usos) === 1 ? "uso" : "usos"}</p>
              </div>
            </div>
            <div className="space-y-0.5 p-3">
              <p className="truncate text-sm font-medium text-foreground">{p.descripcion || (p.tipo === "video" ? "Video" : "Imagen")}</p>
              <p className="truncate text-xs text-muted-foreground">{p.creado_por || "Sin autor"} · {fechaCorta(p.creado_en)}</p>
            </div>
          </li>
        ))}
      </ul>

      {puedeSubirPieza && subir && <SubirPieza activaciones={(d?.activaciones ?? []).filter((a) => a.activa)} onCerrar={() => setSubir(false)} />}
      {nueva && <NuevaActivacion onCerrar={() => setNueva(false)} />}
    </div>
  );
}

function SubirPieza({ activaciones, onCerrar }: { activaciones: Activacion[]; onCerrar: () => void }) {
  const qc = useQueryClient();
  const [activacion, setActivacion] = useState("");
  const [archivo, setArchivo] = useState<File | null>(null);
  const [descripcion, setDescripcion] = useState("");
  const errorArchivo = archivo ? validarArchivoPieza(archivo) : null;

  const guardar = useMutation({
    mutationFn: async () => {
      const f = archivo!;
      const ruta = rutaPieza(new Date(), crypto.randomUUID(), f.type);
      const up = await supabase.storage.from(BUCKET_PIEZAS).upload(ruta, f, { contentType: f.type });
      if (up.error) throw up.error;
      const { error } = await rpc("crm_pieza_registrar", {
        p_activacion_id: Number(activacion), p_storage_path: ruta, p_mime: f.type, p_bytes: f.size, p_descripcion: descripcion.trim() || null,
      });
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Pieza subida"); qc.invalidateQueries({ queryKey: ["crm-biblioteca"] }); onCerrar(); },
  });

  return (
    <Dialog open onOpenChange={(o) => !o && !guardar.isPending && onCerrar()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-xl">Subir pieza</DialogTitle>
          <DialogDescription className="text-base">Imagen JPG, PNG o WebP de hasta 5 MB, o video MP4 de hasta 16 MB.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <p className="text-base font-medium">Activación comercial</p>
            <Select value={activacion} onValueChange={setActivacion}>
              <SelectTrigger aria-label="Activación comercial" className={grande}><SelectValue placeholder="Escoge una activación" /></SelectTrigger>
              <SelectContent>{activaciones.map((a) => <SelectItem key={a.id} value={String(a.id)}>{a.nombre}</SelectItem>)}</SelectContent>
            </Select>
            {activaciones.length === 0 && <p className="text-sm text-muted-foreground">Aún no hay activaciones. Un administrador o gerencia debe crear la primera.</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="crm-archivo" className="text-base">Archivo</Label>
            <Input id="crm-archivo" type="file" accept="image/jpeg,image/png,image/webp,video/mp4" onChange={(e) => setArchivo(e.target.files?.[0] ?? null)} className="h-12 text-base file:mr-3" />
            {errorArchivo && <p role="alert" className="text-sm font-medium text-destructive">{errorArchivo}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="crm-descripcion" className="text-base">Descripción (opcional)</Label>
            <Input id="crm-descripcion" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} className={grande} />
          </div>
          {guardar.error && <Aviso>{errMsg(guardar.error)}</Aviso>}
        </div>
        <DialogFooter>
          <Button variant="outline" className={grande} disabled={guardar.isPending} onClick={onCerrar}>Cancelar</Button>
          <Button className={grande} disabled={!activacion || !archivo || !!errorArchivo || guardar.isPending} onClick={() => guardar.mutate()}>
            {guardar.isPending && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}Subir
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function NuevaActivacion({ onCerrar }: { onCerrar: () => void }) {
  const qc = useQueryClient();
  const [nombre, setNombre] = useState("");
  const crear = useMutation({
    mutationFn: async () => {
      const { error } = await rpc("crm_activacion_crear", { p_nombre: nombre.trim() });
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Activación creada"); qc.invalidateQueries({ queryKey: ["crm-biblioteca"] }); onCerrar(); },
  });
  return (
    <Dialog open onOpenChange={(o) => !o && !crear.isPending && onCerrar()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-xl">Nueva activación</DialogTitle>
          <DialogDescription className="text-base">Nombre de la activación comercial a la que pertenecerán las piezas.</DialogDescription>
        </DialogHeader>
        <div className="space-y-1.5">
          <Label htmlFor="crm-activacion" className="text-base">Nombre</Label>
          <Input id="crm-activacion" value={nombre} onChange={(e) => setNombre(e.target.value)} className={grande} />
          {crear.error && <Aviso>{errMsg(crear.error)}</Aviso>}
        </div>
        <DialogFooter>
          <Button variant="outline" className={grande} disabled={crear.isPending} onClick={onCerrar}>Cancelar</Button>
          <Button className={grande} disabled={!nombre.trim() || crear.isPending} onClick={() => crear.mutate()}>Crear</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
