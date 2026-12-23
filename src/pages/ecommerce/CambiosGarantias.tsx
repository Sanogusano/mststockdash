import { RefreshCw } from "lucide-react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { cn } from "@/lib/utils";
import { CasosTab } from "@/components/ecommerce/cambios/CasosTab";
import { AnalisisTab } from "@/components/ecommerce/cambios/AnalisisTab";
import { EntregasTab } from "@/components/ecommerce/cambios/EntregasTab";
import { RegistroGarantiasTab } from "@/components/ecommerce/cambios/RegistroGarantiasTab";
import { ImprimirNotaPorNumero } from "@/components/ecommerce/cambios/ImprimirNotaCredito";
import { EstadoSincronizacionReverso } from "@/components/ecommerce/cambios/EstadoSincronizacionReverso";
import { useParamsUrl } from "@/components/ecommerce/cambios/useParamsUrl";

const PESTANAS = [
  { key: "casos", label: "Casos" },
  { key: "analisis", label: "Análisis" },
  { key: "entregas", label: "Entregas a bodega" },
  { key: "garantias", label: "Registro de garantías" },
] as const;

export default function CambiosGarantiasPage() {
  const [sp, cambiar] = useParamsUrl();
  const pestana = PESTANAS.find((p) => p.key === sp.get("tab"))?.key ?? "casos";

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full min-w-0 overflow-x-hidden bg-background">
        <AppSidebar />
        <main className="flex-1 min-w-0 flex flex-col overflow-x-hidden">
          <header className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 sm:py-4 border-b border-border sticky top-0 bg-background/90 backdrop-blur-sm z-10">
            <div className="flex items-center gap-3 min-w-0">
              <SidebarTrigger />
              <RefreshCw className="h-5 w-5 text-muted-foreground" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <h1 className="text-lg font-semibold text-foreground">Cambios y Garantías</h1>
                  <EstadoSincronizacionReverso variante="texto" />
                </div>
                <p className="text-xs text-muted-foreground">Monitor de cambios, tallas y garantías</p>
              </div>
            </div>
            <ImprimirNotaPorNumero />
          </header>

          <div className="p-4 sm:p-6 space-y-4 min-w-0">
            <div role="tablist" aria-label="Secciones" className="flex min-w-0 max-w-full overflow-x-auto gap-1 border-b-2 border-border">
              {PESTANAS.map((p) => (
                <button key={p.key} type="button" role="tab" aria-selected={pestana === p.key}
                  onClick={() => cambiar({ tab: p.key === "casos" ? null : p.key })}
                  className={cn("px-5 py-2 text-sm font-medium rounded-t-md border-2 border-b-0 transition whitespace-nowrap",
                    pestana === p.key ? "relative top-[2px] bg-background border-border text-foreground" : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/40")}>
                  {p.label}
                </button>
              ))}
            </div>
            {pestana === "casos" ? <CasosTab /> : pestana === "analisis" ? <AnalisisTab /> : pestana === "entregas" ? <EntregasTab /> : <RegistroGarantiasTab />}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
