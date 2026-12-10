import { Fragment, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2, RefreshCw, Search, Truck } from "lucide-react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ESTADO_LOTE, descargarTraslado } from "@/lib/reserva-showroom";

type Variante = {
  sku: string; producto: string; talla: string | null; imagen: string | null;
  disponible: number; motivo: string | null;
};

async function llamar(body: Record<string, unknown>) {
  const { data, error } = await supabase.functions.invoke("reserva-showroom", { body });
  if (error) {
    let msg = error.message;
    try { const j = await (error as any).context?.json?.(); if (j?.error) msg = j.error; } catch { /* keep */ }
    throw new Error(msg);
  }
  if (data && data.ok === false) throw new Error(data.error || data.mensaje || "No se pudo completar");
  return data;
}

const fmtFecha = (s?: string | null) =>
  s ? new Date(s).toLocaleString("es-CO", { timeZone: "America/Bogota", dateStyle: "short", timeStyle: "short" }) : "—";

function FilaTalla({ v, onDone }: { v: Variante; onDone: () => void }) {
  const [cant, setCant] = useState("1");
  const [nota, setNota] = useState("");
  const [busy, setBusy] = useState(false);
  const reservar = async () => {
    const n = Number(cant);
    if (!Number.isInteger(n) || n < 1 || n > v.disponible) { toast.error(`La cantidad debe estar entre 1 y ${v.disponible}`); return; }
    setBusy(true);
    try { await llamar({ accion: "reservar", sku: v.sku, cantidad: n, nota: nota.trim() || null }); toast.success("Reservado"); setNota(""); setCant("1"); onDone(); }
    catch (e: any) { toast.error(e.message); }
    finally { setBusy(false); }
  };
  return (
    <TableRow>
      <TableCell>{v.talla || "—"}</TableCell>
      <TableCell className="font-mono text-xs">{v.sku}</TableCell>
      <TableCell>
        <span className="font-medium">{v.disponible}</span>
        {v.disponible <= 0 && v.motivo && <div className="text-xs text-muted-foreground">{v.motivo}</div>}
      </TableCell>
      <TableCell>
        {v.disponible > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <Input type="number" min={1} max={v.disponible} value={cant} onChange={(e) => setCant(e.target.value)} className="w-20 h-8" />
            <Input placeholder="Nota (opcional)" value={nota} onChange={(e) => setNota(e.target.value)} className="w-44 h-8" />
            <Button size="sm" onClick={reservar} disabled={busy}>{busy && <Loader2 className="h-3 w-3 animate-spin mr-1" />}Reservar</Button>
          </div>
        )}
      </TableCell>
    </TableRow>
  );
}

export default function ReservaShowroomPage() {
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [buscado, setBuscado] = useState("");
  const [generando, setGenerando] = useState(false);
  const [actualizando, setActualizando] = useState(false);

  const busqueda = useQuery({
    queryKey: ["reserva-showroom-buscar", buscado],
    enabled: buscado.length >= 3,
    queryFn: async () => ((await llamar({ accion: "buscar", q: buscado })).variantes ?? []) as Variante[],
  });
  const reservas = useQuery({
    queryKey: ["reserva-showroom-reservadas"],
    queryFn: async () => {
      const { data, error } = await (supabase as any).from("reserva_showroom").select("*").eq("estado", "reservada").order("id");
      if (error) throw error;
      return (data ?? []) as any[];
    },
  });
  const lotes = useQuery({
    queryKey: ["reserva-showroom-lotes"],
    queryFn: async () => {
      const { data, error } = await (supabase as any).from("reserva_showroom_lote").select("*").order("id", { ascending: false });
      if (error) throw error;
      return (data ?? []) as any[];
    },
  });

  const refrescar = () => {
    qc.invalidateQueries({ queryKey: ["reserva-showroom-buscar"] });
    qc.invalidateQueries({ queryKey: ["reserva-showroom-reservadas"] });
    qc.invalidateQueries({ queryKey: ["reserva-showroom-lotes"] });
  };

  const buscar = () => {
    const t = q.trim();
    if (t.length < 3) { toast.error("Escribe al menos 3 caracteres"); return; }
    if (t === buscado) busqueda.refetch(); else setBuscado(t);
  };

  const grupos = (busqueda.data ?? []).reduce<Record<string, { imagen: string | null; items: Variante[] }>>((acc, v) => {
    (acc[v.producto] ??= { imagen: v.imagen, items: [] }).items.push(v);
    if (!acc[v.producto].imagen && v.imagen) acc[v.producto].imagen = v.imagen;
    return acc;
  }, {});

  const filas = reservas.data ?? [];
  const totalUds = filas.reduce((s, r) => s + (Number(r.cantidad) || 0), 0);
  const refs = new Set(filas.map((r) => r.sku)).size;

  const liberar = async (id: number) => {
    try { await llamar({ accion: "liberar", id }); toast.success("Reserva liberada"); refrescar(); }
    catch (e: any) { toast.error(e.message); }
  };
  const generar = async () => {
    setGenerando(true);
    try {
      const r = await llamar({ accion: "generar" });
      if (r.filas?.length) descargarTraslado(r.filas, r.external_id);
      toast.success(`Traslado generado: ${r.unidades ?? totalUds} unidades`);
      refrescar();
    } catch (e: any) { toast.error(e.message); }
    finally { setGenerando(false); }
  };
  const descargar = async (loteId: number) => {
    try { const r = await llamar({ accion: "archivo", lote_id: loteId }); if (r.filas?.length) descargarTraslado(r.filas, r.external_id); else toast.error("El traslado no tiene líneas"); }
    catch (e: any) { toast.error(e.message); }
  };
  const seguimiento = async () => {
    setActualizando(true);
    try { await llamar({ accion: "seguimiento" }); toast.success("Estados actualizados"); refrescar(); }
    catch (e: any) { toast.error(e.message); }
    finally { setActualizando(false); }
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar />
        <main className="flex-1 min-w-0 flex flex-col">
          <header className="flex items-center gap-3 px-4 sm:px-6 py-3 sm:py-4 border-b border-border sticky top-0 bg-background/90 backdrop-blur-sm z-10">
            <SidebarTrigger className="text-muted-foreground hover:text-foreground" />
            <div>
              <h1 className="text-lg font-semibold">Reserva Showroom</h1>
              <p className="text-xs text-muted-foreground">Aparta unidades de Guayabal y genera el traslado a Showroom</p>
            </div>
          </header>
          <div className="p-4 sm:p-6 space-y-6">
            <Card>
              <CardHeader><CardTitle className="text-base">Buscar producto</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <form className="flex gap-2 max-w-xl" onSubmit={(e) => { e.preventDefault(); buscar(); }}>
                  <Input placeholder="Nombre, referencia o SKU (mínimo 3 caracteres)" value={q} onChange={(e) => setQ(e.target.value)} />
                  <Button type="submit" disabled={busqueda.isFetching}>
                    {busqueda.isFetching ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Search className="h-4 w-4 mr-1" />}Buscar
                  </Button>
                </form>
                {busqueda.error && <p className="text-sm text-destructive">{(busqueda.error as Error).message}</p>}
                {busqueda.isSuccess && busqueda.data.length === 0 && <p className="text-sm text-muted-foreground">No se encontraron productos.</p>}
                {Object.entries(grupos).map(([producto, g]) => (
                  <div key={producto} className="border rounded-md">
                    <div className="flex items-center gap-3 p-3 border-b bg-muted/30">
                      {g.imagen ? <img src={g.imagen} alt={producto} className="h-14 w-14 object-cover rounded" /> : <div className="h-14 w-14 rounded bg-muted" />}
                      <span className="font-medium">{producto}</span>
                    </div>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader><TableRow><TableHead>Talla</TableHead><TableHead>SKU</TableHead><TableHead>Disponible para reservar</TableHead><TableHead /></TableRow></TableHeader>
                        <TableBody>{g.items.map((v) => <FilaTalla key={v.sku} v={v} onDone={refrescar} />)}</TableBody>
                      </Table>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 space-y-0">
                <CardTitle className="text-base">Pendiente de traslado</CardTitle>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button disabled={!filas.length || generando}>
                      {generando ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Truck className="h-4 w-4 mr-1" />}Generar traslado
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Generar traslado</AlertDialogTitle>
                      <AlertDialogDescription>Se crearán {totalUds} unidades en un solo traslado Guayabal → Showroom.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={generar}>Generar</AlertDialogAction></AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3 max-w-md">
                  <div className="border rounded-md p-3"><div className="text-xs text-muted-foreground">Unidades reservadas</div><div className="text-2xl font-semibold">{totalUds}</div></div>
                  <div className="border rounded-md p-3"><div className="text-xs text-muted-foreground">Referencias</div><div className="text-2xl font-semibold">{refs}</div></div>
                </div>
                {reservas.error && <p className="text-sm text-destructive">{(reservas.error as Error).message}</p>}
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader><TableRow>
                      <TableHead>Producto</TableHead><TableHead>Talla</TableHead><TableHead>SKU</TableHead><TableHead>Cantidad</TableHead>
                      <TableHead>Nota</TableHead><TableHead>Reservado por</TableHead><TableHead>Fecha</TableHead><TableHead />
                    </TableRow></TableHeader>
                    <TableBody>
                      {filas.length === 0 && <TableRow><TableCell colSpan={8} className="text-center text-muted-foreground">No hay reservas pendientes.</TableCell></TableRow>}
                      {filas.map((r) => (
                        <TableRow key={r.id}>
                          <TableCell>{r.producto ?? "—"}</TableCell><TableCell>{r.talla ?? "—"}</TableCell>
                          <TableCell className="font-mono text-xs">{r.sku}</TableCell><TableCell>{r.cantidad}</TableCell>
                          <TableCell>{r.nota || "—"}</TableCell><TableCell>{r.creado_por_email ?? "—"}</TableCell>
                          <TableCell className="whitespace-nowrap">{fmtFecha(r.creado_en ?? r.created_at)}</TableCell>
                          <TableCell>
                            <AlertDialog>
                              <AlertDialogTrigger asChild><Button size="sm" variant="outline">Liberar</Button></AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader><AlertDialogTitle>Liberar reserva</AlertDialogTitle>
                                  <AlertDialogDescription>Se liberarán {r.cantidad} unidades de {r.sku}.</AlertDialogDescription></AlertDialogHeader>
                                <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={() => liberar(r.id)}>Liberar</AlertDialogAction></AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 space-y-0">
                <CardTitle className="text-base">Traslados generados</CardTitle>
                <Button variant="outline" onClick={seguimiento} disabled={actualizando}>
                  <RefreshCw className={`h-4 w-4 mr-1 ${actualizando ? "animate-spin" : ""}`} />Actualizar estado
                </Button>
              </CardHeader>
              <CardContent>
                {lotes.error && <p className="text-sm text-destructive">{(lotes.error as Error).message}</p>}
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader><TableRow>
                      <TableHead>ID externo</TableHead><TableHead>Unidades</TableHead><TableHead>Estado</TableHead>
                      <TableHead>TO</TableHead><TableHead>Generado por</TableHead><TableHead>Fecha</TableHead><TableHead />
                    </TableRow></TableHeader>
                    <TableBody>
                      {(lotes.data ?? []).length === 0 && <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground">Aún no hay traslados.</TableCell></TableRow>}
                      {(lotes.data ?? []).map((l) => (
                        <Fragment key={l.id}>
                          <TableRow>
                            <TableCell className="font-mono text-xs">{l.external_id}</TableCell><TableCell>{l.unidades}</TableCell>
                            <TableCell>{ESTADO_LOTE[l.estado] ?? l.estado}</TableCell><TableCell>{l.tranid || "—"}</TableCell>
                            <TableCell>{l.creado_por_email ?? l.generado_por ?? "—"}</TableCell>
                            <TableCell className="whitespace-nowrap">{fmtFecha(l.creado_en ?? l.created_at)}</TableCell>
                            <TableCell><Button size="sm" variant="outline" onClick={() => descargar(l.id)}>Descargar archivo</Button></TableCell>
                          </TableRow>
                        </Fragment>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
