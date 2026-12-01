import { Outlet, useLocation } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";

export function CatalogoGestionLayout() {
  const { pathname } = useLocation();
  const titulo = pathname === "/catalogo/carritos" ? "Carritos abandonados" : "Pedidos de catálogo";
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full min-w-0 overflow-x-hidden bg-background">
        <AppSidebar />
        <main className="flex min-w-0 flex-1 flex-col overflow-x-hidden">
          <header className="sticky top-0 z-20 flex items-center gap-2 border-b border-border bg-background/95 px-3 py-2.5 backdrop-blur-sm sm:px-6">
            <SidebarTrigger className="shrink-0 text-muted-foreground hover:text-foreground" />
            <h2 className="text-base font-semibold text-foreground sm:text-lg">{titulo}</h2>
          </header>
          <Outlet />
        </main>
      </div>
    </SidebarProvider>
  );
}
