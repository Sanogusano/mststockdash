import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, Users } from "lucide-react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { CardRed } from "@/components/dashboard/TarjetasRed";
import { Button } from "@/components/ui/button";
import { useParamsUrl, errMsg } from "@/components/ecommerce/cambios/useParamsUrl";
import { cargarTableroSegmentos } from "@/components/crm-segmentos/datos";
import { MapaSegmentos, EvolucionSegmentos, MovimientosSegmentos } from "@/components/crm-segmentos/Tablero";
import { DetalleSegmento } from "@/components/crm-segmentos/DetalleSegmento";
import { fechaCrm, numeroCrm } from "@/lib/crm-segmentos";

export default function CrmSegmentosPage() {
  const [sp, cambiar] = useParamsUrl();
  const segmento = sp.get("segmento"); const revisar = sp.get("revisar") === "true";
  const q = useQuery({ queryKey: ["crm-tablero-segmentos"], queryFn: cargarTableroSegmentos });
  const data = q.data;
  const abrir = (s: string) => cambiar({ segmento: s, revisar: null, pagina: null, ciclo: null, buscar: null });
  const generica = data?.segmentos.find((s) => s.segmento === "Cuenta genérica");
  const paraRevisar = data?.segmentos.reduce((n, s) => n + Number(s.para_revisar || 0), 0) ?? 0;
  return <SidebarProvider><div className="flex min-h-screen w-full min-w-0 overflow-x-hidden bg-slate-50"><AppSidebar /><main className="flex min-w-0 flex-1 flex-col overflow-x-hidden">
    <header className="sticky top-0 z-10 flex flex-wrap items-center gap-3 border-b bg-white/90 px-4 py-3 backdrop-blur-sm sm:px-6 sm:py-4"><SidebarTrigger /><div><p className="text-xs text-muted-foreground">CRM</p><h1 className="text-xl font-semibold">Segmentos</h1></div><p className="ml-auto text-xs text-muted-foreground">Actualizado: {fechaCrm(data?.calculado_en, true)}</p></header>
    <div className="w-full min-w-0 space-y-4 p-4 sm:p-6">
      {q.isPending ? <p className="text-sm text-muted-foreground">Cargando segmentos…</p> : q.isError ? <div role="alert" className="rounded-lg border border-destructive/30 bg-white p-4 text-sm text-destructive">{errMsg(q.error)} <Button variant="outline" size="sm" onClick={() => q.refetch()}>Reintentar</Button></div> : data && <>
        <MapaSegmentos data={data} abrir={abrir} />
        <div className="grid gap-4 sm:grid-cols-2"><button type="button" aria-label="Ver Cuenta genérica" onClick={() => abrir("Cuenta genérica")} className="rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><CardRed titulo="Cuenta genérica" valor={numeroCrm(generica?.clientes ?? 0)} tono="neutral" icon={Users} detalle="Cuentas de mostrador · excluidas de envíos" /></button>
          <button type="button" aria-label="Ver Clientes para revisar" onClick={() => cambiar({ revisar: "true", segmento: null, pagina: null, ciclo: null, buscar: null })} className="rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><CardRed titulo="Clientes para revisar (compras ≥ $10 M)" valor={numeroCrm(paraRevisar)} tono="amber" icon={AlertTriangle} detalle="Consulta las cuentas marcadas para revisión" /></button>
        </div>
        <EvolucionSegmentos data={data} /><MovimientosSegmentos data={data} />
      </>}
    </div>
    {(segmento || revisar) && <DetalleSegmento segmento={segmento} revisar={revisar} kpi={!revisar ? data?.segmentos.find((s) => s.segmento === segmento) : undefined} cerrar={() => cambiar({ segmento: null, revisar: null, pagina: null, ciclo: null, buscar: null })} />}
  </main></div></SidebarProvider>;
}
