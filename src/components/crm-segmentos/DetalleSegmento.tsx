import { useQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import * as XLSX from "xlsx";
import { toast } from "sonner";
import { Metrica } from "@/components/dashboard/TarjetasRed";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useParamsUrl, errMsg } from "@/components/ecommerce/cambios/useParamsUrl";
import { CICLOS, etiquetaCiclo, fechaCrm, filasExcelSegmentos, numeroCrm, parametrosClientesSegmento, type SegmentoCrm } from "@/lib/crm-segmentos";
import { fmtVentaNeta } from "@/lib/venta-neta-format";
import { cargarClientesSegmento } from "./datos";
import { EtiquetaSegmento } from "./Tablero";

export function DetalleSegmento({ segmento, revisar, kpi, cerrar }: { segmento: string | null; revisar: boolean; kpi?: SegmentoCrm; cerrar: () => void }) {
  const [sp, cambiar] = useParamsUrl();
  const ciclo = CICLOS.includes(sp.get("ciclo") as typeof CICLOS[number]) ? sp.get("ciclo") : null;
  const buscar = sp.get("buscar") ?? "";
  const pagina = Math.max(1, Math.floor(Number(sp.get("pagina")) || 1));
  const args = parametrosClientesSegmento(segmento, revisar, ciclo, buscar, pagina);
  const q = useQuery({ queryKey: ["crm-clientes-segmento", args], queryFn: () => cargarClientesSegmento(args) });
  const clientes = q.data?.clientes ?? [];
  const total = Number(q.data?.total ?? 0);
  const paginas = Math.max(1, Math.ceil(total / 100));
  const titulo = revisar ? "Clientes para revisar" : segmento ?? "Clientes";
  const exportar = () => {
    try {
      const ws = XLSX.utils.json_to_sheet(filasExcelSegmentos(clientes));
      ws["!cols"] = Array.from({ length: 17 }, () => ({ wch: 23 }));
      const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, "Clientes");
      // Generación síncrona desde el clic: conserva la activación del usuario para la descarga.
      XLSX.writeFile(wb, `CRM-${titulo.replace(/[^\p{L}\p{N}]+/gu, "-")}-pagina-${pagina}.xlsx`);
    } catch (e) { toast.error(errMsg(e)); }
  };
  return <Sheet open onOpenChange={(open) => { if (!open) cerrar(); }}><SheetContent className="flex w-full flex-col gap-4 overflow-y-auto sm:max-w-[1100px]">
    <SheetHeader><SheetTitle>{titulo}</SheetTitle><SheetDescription>{revisar ? "Compras ≥ $10 M · cuentas marcadas para revisión" : "Consulta los clientes y su comportamiento de compra."}</SheetDescription></SheetHeader>
    {kpi && <div className="grid grid-cols-2 gap-2 sm:grid-cols-4"><Metrica label="Clientes del segmento" value={numeroCrm(kpi.clientes)} /><Metrica label="Venta 12 meses" value={fmtVentaNeta(Number(kpi.valor_12m))} /><Metrica label="Suscritos" value={numeroCrm(kpi.suscritos)} /><Metrica label="En Shopify" value={numeroCrm(kpi.en_shopify)} /><Metrica label="Omnicanal" value={numeroCrm(kpi.omnicanal)} /><Metrica label="Nuevos" value={numeroCrm(kpi.nuevos)} /><Metrica label="Para revisar" value={numeroCrm(kpi.para_revisar)} /></div>}
    <div className="flex flex-wrap gap-2"><Select value={ciclo ?? "todos"} onValueChange={(v) => cambiar({ ciclo: v === "todos" ? null : v, pagina: null })}><SelectTrigger aria-label="Ciclo" className="w-48"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="todos">Todos los ciclos</SelectItem>{CICLOS.map((c) => <SelectItem key={c} value={c}>{etiquetaCiclo(c)}</SelectItem>)}</SelectContent></Select>
      <Input aria-label="Buscar cliente" placeholder="Nombre, email o celular" className="min-w-48 flex-1" value={buscar} onChange={(e) => cambiar({ buscar: e.target.value, pagina: null })} />
      <Button variant="outline" onClick={exportar} disabled={q.isFetching || q.isError || !clientes.length}><Download className="mr-2 h-4 w-4" />Exportar página a Excel</Button>
    </div>
    {q.isPending ? <p className="text-sm text-muted-foreground">Cargando clientes…</p> : q.isError ? <div role="alert" className="text-sm text-destructive">{errMsg(q.error)} <Button variant="outline" size="sm" onClick={() => q.refetch()}>Reintentar</Button></div> : <>
      <p className="text-xs text-muted-foreground">{numeroCrm(total)} clientes · {clientes.length ? `${numeroCrm((pagina - 1) * 100 + 1)}–${numeroCrm((pagina - 1) * 100 + clientes.length)}` : "0"} de {numeroCrm(total)}</p>
      {!clientes.length ? <p className="py-8 text-center text-sm text-muted-foreground">No hay clientes con estos filtros.</p> : <div className="min-h-0 shrink-0 overflow-x-auto rounded-md border"><Table className="min-w-[1300px]"><TableHeader><TableRow>{["Nombre", "Email", "Celular", "Canal", "Ciclo", "Venta 12 m", "Compras", "Última compra", "Días sin compra", "Suscrito", "Revisar", "Segmento anterior"].map((t) => <TableHead key={t}>{t}</TableHead>)}</TableRow></TableHeader><TableBody>{clientes.map((c, i) => <TableRow key={c.cliente_key ?? `${c.shopify_customer_id}-${i}`}>
        <TableCell className="min-w-44"><span className="font-medium">{c.nombre || "Sin nombre"}</span>{revisar && <div className="mt-1"><EtiquetaSegmento segmento={c.segmento} /></div>}</TableCell><TableCell>{c.email || "—"}</TableCell><TableCell className="whitespace-nowrap">{c.celular || "—"}</TableCell><TableCell>{c.canal || "—"}</TableCell><TableCell className="whitespace-nowrap">{etiquetaCiclo(c.ciclo)}</TableCell><TableCell className="whitespace-nowrap tabular-nums">{fmtVentaNeta(Number(c.valor_12m))}</TableCell><TableCell className="tabular-nums">{numeroCrm(c.compras_total)}</TableCell><TableCell className="whitespace-nowrap">{fechaCrm(c.ultima_compra)}</TableCell><TableCell className="tabular-nums">{c.dias_sin_compra ?? "—"}</TableCell><TableCell>{c.acepta_email ? "Sí" : "No"}</TableCell><TableCell>{c.revisar ? <Badge variant="outline" className="border-amber-300 bg-amber-50 text-amber-800">Revisar</Badge> : "—"}</TableCell><TableCell>{c.segmento_anterior && c.segmento_anterior !== c.segmento ? <div><EtiquetaSegmento segmento={c.segmento_anterior} /><p className="mt-1 text-xs text-muted-foreground">{fechaCrm(c.cambio_en)}</p></div> : "—"}</TableCell>
      </TableRow>)}</TableBody></Table></div>}
      <div className="flex flex-wrap items-center justify-between gap-2"><Button variant="outline" disabled={pagina <= 1 || q.isFetching} onClick={() => cambiar({ pagina: String(pagina - 1) })}>Anterior</Button><p className="text-xs text-muted-foreground">Página {pagina} de {paginas}</p><Button variant="outline" disabled={pagina >= paginas || q.isFetching} onClick={() => cambiar({ pagina: String(pagina + 1) })}>Siguiente</Button></div>
    </>}
  </SheetContent></Sheet>;
}
