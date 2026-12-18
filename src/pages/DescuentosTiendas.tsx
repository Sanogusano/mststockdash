import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { DescuentosTiendasReport } from "@/components/dashboard/DescuentosTiendasReport";
import { AvisoTiendaFija } from "@/components/dashboard/AvisoTiendaFija";
import { LoadingState } from "@/components/dashboard/LoadingState";
import { useTiendaFija } from "@/hooks/useTiendaFija";

export default function DescuentosTiendasPage() {
  // Rol tienda: el reporte queda fijo a su tienda (con el nombre que usa NetSuite) y sin exportar.
  const tienda = useTiendaFija();
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar />
        <main className="flex-1 min-w-0 flex flex-col">
          <header className="flex items-center gap-3 px-4 sm:px-6 py-3 sm:py-4 border-b border-border sticky top-0 bg-background/95 backdrop-blur-sm z-10">
            <SidebarTrigger className="text-muted-foreground hover:text-foreground" />
            <h2 className="text-base sm:text-lg font-semibold text-foreground">{tienda.fija ? "Descuentos de mi tienda" : "Descuentos en Tiendas"}</h2>
          </header>
          <div className="p-4 sm:p-6 min-w-0">
            {!tienda.listo ? (
              <LoadingState />
            ) : !tienda.fija ? (
              <DescuentosTiendasReport />
            ) : tienda.bloqueo ? (
              <AvisoTiendaFija mensaje={tienda.bloqueo} />
            ) : tienda.nombreDescuentos ? (
              <DescuentosTiendasReport tiendaFija={tienda.nombreDescuentos} soloLectura />
            ) : (
              <AvisoTiendaFija mensaje={`No se pudo identificar tu tienda en el reporte de descuentos${tienda.errorDescuentos ? `: ${tienda.errorDescuentos}` : "."}`} />
            )}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
