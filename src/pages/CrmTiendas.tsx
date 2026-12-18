import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Clock, MousePointerClick, Send, Users } from "lucide-react";
import { CardRed } from "@/components/dashboard/TarjetasRed";
import { supabase } from "@/integrations/supabase/client";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { ROLES_ACTIVACION, ROLES_SUBIDA_PIEZA, ROL_CRM_TIENDA, TIENDA_SHOWROOM, aperturas7d, mmss, tiendaElegida, tituloCatalogoTienda, type ClienteCrm, type Freno } from "@/lib/crm-tiendas";
import { useParamsUrl } from "@/components/ecommerce/cambios/useParamsUrl";
import { Aviso, Barra, cargarEnviados, cargarTiendasCrm, errMsg, rpc, useEspera, useToastError } from "@/components/crm/comun";
import { ClientesTab } from "@/components/crm/ClientesTab";
import { PrepararMensajeSheet } from "@/components/crm/PrepararMensaje";
import { EnviadosTab } from "@/components/crm/EnviadosTab";
import { BibliotecaTab } from "@/components/crm/BibliotecaTab";
import { CatalogoShowroomContenido } from "@/pages/CatalogoShowroom";

type Segmento = { clientes: ClienteCrm[]; total: number; whatsapp: string | null };
const TABS = ["clientes", "enviados", "biblioteca", "catalogo"];

export default function CrmTiendasPage() {
  const { session } = useAuth();
  const { role } = useUserRole();
  const qc = useQueryClient();
  const [sp, cambiar] = useParamsUrl();
  const [cliente, setCliente] = useState<ClienteCrm | null>(null);
  const [saliendo, setSaliendo] = useState<string | null>(null);
  const salida = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(salida.current), []);

  const soloTienda = role === ROL_CRM_TIENDA;
  const locUsuario = session?.user?.app_metadata?.location_id;
  // Quien elige tienda ve las que tienen el CRM activo; la tienda siempre usa la suya.
  const tiendasQ = useQuery({ queryKey: ["crm-tiendas-activas"], enabled: !soloTienda, staleTime: 10 * 60 * 1000, queryFn: cargarTiendasCrm });
  const tiendas = tiendasQ.data ?? (tiendasQ.isError ? [TIENDA_SHOWROOM] : []);
  const cargandoTiendas = !soloTienda && tiendasQ.isLoading;
  const location = soloTienda ? (locUsuario ? String(locUsuario) : "") : tiendaElegida(tiendas, sp.get("tienda"));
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
  const tienda = nombreTienda.data ?? tiendas.find((t) => t.id === location)?.nombre ?? "Tienda";
  const tituloCatalogo = tituloCatalogoTienda(soloTienda, tienda);

  const segmento = useQuery({
    queryKey: ["crm-segmento", location],
    enabled: !!location,
    queryFn: async (): Promise<Segmento> => {
      const { data, error } = await rpc("crm_segmento", { p_location: location, p_limite: 500 });
      if (error) throw error;
      return { clientes: data?.clientes ?? [], total: Number(data?.total) || 0, whatsapp: (data?.whatsapp as string | null | undefined) ?? null };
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
  // Misma consulta de la pestaña Enviados; aquí alimenta la tarjeta de aperturas.
  const enviados = useQuery({ queryKey: ["crm-enviados", location], enabled: !!location, queryFn: () => cargarEnviados(location) });
  useToastError(segmento.error);
  useToastError(freno.error);

  const ponerFreno = (f?: Freno) => {
    if (f) qc.setQueryData(["crm-freno", location], f);
    else qc.invalidateQueries({ queryKey: ["crm-freno", location] });
  };
  const enviado = (celular: string, f?: Freno) => {
    // La tarjeta se desvanece antes de salir de la lista.
    setSaliendo(celular);
    clearTimeout(salida.current);
    salida.current = setTimeout(() => {
      qc.setQueryData<Segmento>(["crm-segmento", location], (s) =>
        s ? { ...s, clientes: s.clientes.filter((c) => c.celular !== celular), total: Math.max(0, s.total - 1) } : s);
      setSaliendo(null);
    }, 300);
    ponerFreno(f);
    qc.invalidateQueries({ queryKey: ["crm-biblioteca"] });
    qc.invalidateQueries({ queryKey: ["crm-enviados", location] });
    // El panel sigue abierto: ahí queda el enlace para abrir el chat.
  };

  const f = freno.data;
  const ap = aperturas7d(enviados.data ?? [], Date.now());
  const enEspera = !!f && !f.tope_dia && restante > 0;

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full min-w-0 overflow-x-hidden bg-slate-50">
        <AppSidebar />
        <main className="flex min-w-0 flex-1 flex-col overflow-x-hidden">
          <header className="sticky top-0 z-10 flex flex-wrap items-center gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur-sm sm:px-6 sm:py-4">
            <SidebarTrigger />
            <div className="min-w-0">
              <h1 className="truncate text-xl font-semibold text-foreground">CRM Tiendas · {tienda}</h1>
              <p className="text-sm text-muted-foreground">Reactiva clientes de la tienda por WhatsApp</p>
            </div>
            {!soloTienda && tiendas.length > 0 && (
              <div className="ml-auto">
                <Select value={location} onValueChange={(v) => { setCliente(null); cambiar({ tienda: v === TIENDA_SHOWROOM.id ? null : v }); }}>
                  <SelectTrigger aria-label="Tienda" className="h-11 w-64 max-w-full text-base"><SelectValue /></SelectTrigger>
                  <SelectContent>{tiendas.map((t) => <SelectItem key={t.id} value={t.id}>{t.nombre}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            )}
          </header>

          <div className="w-full min-w-0 space-y-4 p-4 sm:p-6">
            {tiendasQ.isError && (
              <Aviso>No se pudo leer la lista de tiendas del CRM: {errMsg(tiendasQ.error)}. Por ahora solo se muestra Showroom.</Aviso>
            )}
            {cargandoTiendas ? (
              <p className="text-base text-muted-foreground">Cargando tiendas…</p>
            ) : !location ? (
              <Aviso>{soloTienda ? "Este usuario no tiene una tienda asignada. Pide a un administrador que la configure." : "No hay tiendas con el CRM activo."}</Aviso>
            ) : (
              <>
                <section aria-label="Resumen de la tienda" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                  <CardRed
                    titulo="Por contactar" icon={Users} tono="neutral"
                    valor={segmento.data ? new Intl.NumberFormat("es-CO").format(segmento.data.total) : "—"}
                    detalle="clientes del segmento"
                  />
                  <CardRed
                    titulo="Enviados hoy" icon={Send} tono={f?.tope_dia ? "rose" : "neutral"}
                    valor={f ? `${f.enviados_dia}/${f.max_dia}` : "—"}
                    detalle={f ? (
                      <>
                        <Barra valor={f.enviados_dia} max={f.max_dia} tono={f.tope_dia ? "rose" : "slate"} />
                        {f.tope_dia ? <span className="font-medium text-rose-600">Se alcanzó el máximo de hoy</span> : "envíos del día"}
                      </>
                    ) : "Consultando envíos…"}
                  />
                  <CardRed
                    titulo="Esta hora" icon={Clock} tono={enEspera ? "amber" : "neutral"}
                    valor={f ? `${f.enviados_hora}/${f.max_hora}` : "—"}
                    detalle={f ? (
                      <>
                        <Barra valor={f.enviados_hora} max={f.max_hora} tono={enEspera ? "amber" : "slate"} />
                        {enEspera ? <span className="font-semibold tabular-nums text-amber-700">Siguiente envío en {mmss(restante)}</span> : "envíos de la hora"}
                      </>
                    ) : "Consultando envíos…"}
                  />
                  <CardRed
                    titulo="Abrieron el catálogo" icon={MousePointerClick} tono="neutral"
                    valor={ap.pct === null ? "—" : `${ap.pct}%`}
                    detalle={ap.total ? `${ap.abrieron} de ${ap.total} envíos · últimos 7 días` : "Sin envíos en los últimos 7 días"}
                  />
                </section>

                <Tabs value={tab} onValueChange={(v) => cambiar({ tab: v === "clientes" ? null : v })}>
                  <TabsList className="h-auto flex-wrap justify-start border border-slate-200 bg-white">
                    <TabsTrigger value="clientes" className="px-4 py-2 text-base data-[state=active]:bg-slate-900 data-[state=active]:text-white">Clientes para contactar</TabsTrigger>
                    <TabsTrigger value="enviados" className="px-4 py-2 text-base data-[state=active]:bg-slate-900 data-[state=active]:text-white">Enviados</TabsTrigger>
                    <TabsTrigger value="biblioteca" className="px-4 py-2 text-base data-[state=active]:bg-slate-900 data-[state=active]:text-white">Biblioteca de piezas</TabsTrigger>
                    <TabsTrigger value="catalogo" className="px-4 py-2 text-base data-[state=active]:bg-slate-900 data-[state=active]:text-white">{tituloCatalogo}</TabsTrigger>
                  </TabsList>
                  <TabsContent value="clientes" className="pt-2">
                    <ClientesTab
                      clientes={segmento.data?.clientes ?? []} total={segmento.data?.total ?? 0} saliendo={saliendo}
                      cargando={segmento.isLoading} error={segmento.error ? errMsg(segmento.error) : null} onElegir={setCliente}
                    />
                  </TabsContent>
                  <TabsContent value="enviados" className="pt-2"><EnviadosTab location={location} /></TabsContent>
                  <TabsContent value="biblioteca" className="pt-2">
                    <BibliotecaTab
                      puedeCrearActivacion={!!role && ROLES_ACTIVACION.includes(role)}
                      puedeSubirPieza={!!role && ROLES_SUBIDA_PIEZA.includes(role)}
                    />
                  </TabsContent>
                  {/* Catálogo con el inventario de la tienda visible; comparte con su surtido y su WhatsApp. */}
                  <TabsContent value="catalogo" className="pt-2">
                    <CatalogoShowroomContenido key={location}
                      compartir={{ whatsapp: segmento.data?.whatsapp ?? null, listo: !!segmento.data, location, titulo: tituloCatalogo, nombre: tienda }} />
                  </TabsContent>
                </Tabs>
              </>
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
