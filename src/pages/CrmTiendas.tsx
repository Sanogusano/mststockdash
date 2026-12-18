import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MessagesSquare } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { ROLES_ACTIVACION, ROL_CRM_TIENDA, TIENDAS_CRM, type ClienteCrm, type Freno } from "@/lib/crm-tiendas";
import { useParamsUrl } from "@/components/ecommerce/cambios/useParamsUrl";
import { Aviso, FrenoIndicador, errMsg, rpc, useEspera } from "@/components/crm/comun";
import { ClientesTab } from "@/components/crm/ClientesTab";
import { PrepararMensajeSheet } from "@/components/crm/PrepararMensaje";
import { EnviadosTab } from "@/components/crm/EnviadosTab";
import { BibliotecaTab } from "@/components/crm/BibliotecaTab";

type Segmento = { clientes: ClienteCrm[]; total: number };
const TABS = ["clientes", "enviados", "biblioteca"];

export default function CrmTiendasPage() {
  const { session } = useAuth();
  const { role } = useUserRole();
  const qc = useQueryClient();
  const [sp, cambiar] = useParamsUrl();
  const [cliente, setCliente] = useState<ClienteCrm | null>(null);

  const soloTienda = role === ROL_CRM_TIENDA;
  const locUsuario = session?.user?.app_metadata?.location_id;
  const location = soloTienda
    ? (locUsuario ? String(locUsuario) : "")
    : (TIENDAS_CRM.find((t) => t.id === sp.get("tienda")) ?? TIENDAS_CRM[0]).id;
  const tab = TABS.includes(sp.get("tab") ?? "") ? sp.get("tab")! : "clientes";

  const nombreTienda = useQuery({
    queryKey: ["crm-tienda-nombre", location],
    enabled: soloTienda && !!location,
    queryFn: async () => {
      const { data, error } = await supabase.from("locations").select("name").eq("location_id", location).limit(1);
      if (error) throw error;
      return (data?.[0]?.name as string | undefined) ?? null;
    },
  });
  const tienda = nombreTienda.data ?? TIENDAS_CRM.find((t) => t.id === location)?.nombre ?? "Tienda";

  const segmento = useQuery({
    queryKey: ["crm-segmento", location],
    enabled: !!location,
    queryFn: async (): Promise<Segmento> => {
      const { data, error } = await rpc("crm_segmento", { p_location: location, p_limite: 500 });
      if (error) throw error;
      return { clientes: data?.clientes ?? [], total: Number(data?.total) || 0 };
    },
  });
  const freno = useQuery({
    queryKey: ["crm-freno", location],
    enabled: !!location,
    refetchInterval: 15_000,
    queryFn: async (): Promise<Freno> => {
      const { data, error } = await rpc("crm_freno", { p_location: location });
      if (error) throw error;
      return data as Freno;
    },
  });
  const restante = useEspera(freno.data, freno.dataUpdatedAt);

  const ponerFreno = (f?: Freno) => {
    if (f) qc.setQueryData(["crm-freno", location], f);
    else qc.invalidateQueries({ queryKey: ["crm-freno", location] });
  };
  const enviado = (celular: string, f?: Freno) => {
    qc.setQueryData<Segmento>(["crm-segmento", location], (s) =>
      s ? { clientes: s.clientes.filter((c) => c.celular !== celular), total: Math.max(0, s.total - 1) } : s);
    ponerFreno(f);
    qc.invalidateQueries({ queryKey: ["crm-biblioteca"] });
    qc.invalidateQueries({ queryKey: ["crm-enviados", location] });
    setCliente(null);
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full min-w-0 overflow-x-hidden bg-background">
        <AppSidebar />
        <main className="flex min-w-0 flex-1 flex-col overflow-x-hidden">
          <header className="sticky top-0 z-10 flex flex-wrap items-center gap-3 border-b border-border bg-background/90 px-4 py-3 backdrop-blur-sm sm:px-6 sm:py-4">
            <SidebarTrigger />
            <MessagesSquare className="h-6 w-6 text-muted-foreground" />
            <h1 className="text-xl font-semibold text-foreground">CRM Tiendas</h1>
            <div className="ml-auto">
              {soloTienda ? (
                <p className="text-xl font-semibold text-foreground">{tienda}</p>
              ) : (
                <Select value={location} onValueChange={(v) => cambiar({ tienda: v })}>
                  <SelectTrigger aria-label="Tienda" className="h-12 w-48 text-base"><SelectValue /></SelectTrigger>
                  <SelectContent>{TIENDAS_CRM.map((t) => <SelectItem key={t.id} value={t.id}>{t.nombre}</SelectItem>)}</SelectContent>
                </Select>
              )}
            </div>
          </header>

          <div className="w-full min-w-0 space-y-4 p-4 sm:p-6">
            {!location ? (
              <Aviso>Este usuario no tiene una tienda asignada. Pide a un administrador que la configure.</Aviso>
            ) : (
              <Tabs value={tab} onValueChange={(v) => cambiar({ tab: v === "clientes" ? null : v })}>
                <TabsList className="h-auto flex-wrap justify-start">
                  <TabsTrigger value="clientes" className="px-4 py-2.5 text-base">Clientes para contactar</TabsTrigger>
                  <TabsTrigger value="enviados" className="px-4 py-2.5 text-base">Enviados</TabsTrigger>
                  <TabsTrigger value="biblioteca" className="px-4 py-2.5 text-base">Biblioteca de piezas</TabsTrigger>
                </TabsList>
                <TabsContent value="clientes" className="space-y-4 pt-2">
                  <div className="rounded-lg border border-border bg-muted/40 px-4 py-3">
                    <FrenoIndicador freno={freno.data} restante={restante} error={freno.error ? errMsg(freno.error) : null} />
                  </div>
                  <ClientesTab
                    clientes={segmento.data?.clientes ?? []} total={segmento.data?.total ?? 0}
                    cargando={segmento.isLoading} error={segmento.error ? errMsg(segmento.error) : null} onElegir={setCliente}
                  />
                </TabsContent>
                <TabsContent value="enviados" className="pt-2"><EnviadosTab location={location} /></TabsContent>
                <TabsContent value="biblioteca" className="pt-2"><BibliotecaTab puedeCrearActivacion={!!role && ROLES_ACTIVACION.includes(role)} /></TabsContent>
              </Tabs>
            )}
          </div>
        </main>
      </div>
      <PrepararMensajeSheet
        cliente={cliente} location={location} freno={freno.data} restante={restante}
        onCerrar={() => setCliente(null)} onEnviado={enviado} onFreno={ponerFreno}
      />
    </SidebarProvider>
  );
}
