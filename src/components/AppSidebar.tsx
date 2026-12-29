import { useState, useMemo, useEffect } from "react";
import { MessagesSquare, Radio, ScanLine, ShoppingBag, ShoppingCart } from "lucide-react";
import { ROL_CRM_TIENDA, RUTA_CRM, menuTienda } from "@/lib/crm-tiendas";
import { MODULOS_RESUMEN } from "@/lib/rol-producto";
import { RUTA_SEGMENTOS } from "@/lib/crm-segmentos";
import { RUTA_CALIDAD } from "@/lib/rol-calidad";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { canViewVentasVivo } from "@/lib/bf-live";
import { LineChart, BarChart3, TrendingUp, ArrowLeftRight, Package, Tag, Layers, Target, Zap, Trophy, Archive, Users, Calculator, UserCog, Briefcase, ChevronDown, Settings, MapPin, Upload, LogOut, Truck, Shield, Store, Banknote, LayoutDashboard, CreditCard, MessageCircle, AlertTriangle, RefreshCw, Sparkles, Search, LayoutGrid, TrendingDown, Globe, Gauge, ScatterChart, Siren, Database, Split, Activity, Scale, HeartPulse, FileText, Tags, Handshake, Percent } from "lucide-react";
import { useUserRole } from "@/hooks/useUserRole";
import { useAuth } from "@/hooks/useAuth";
import { useUserPermissions } from "@/hooks/useUserPermissions";
import { useHasPermission } from "@/hooks/useHasPermission";
import { useLocation, Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import monasteryLogoWhite from "@/assets/monastery-logo-white.jpg";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";

type NavItem = {
  title: string;
  url: string;
  icon: any;
  description: string;
  module: string;
  action: string;
  adminOnly?: boolean;
};

// Items principales en orden solicitado
const mayoristasItem: NavItem = { title: "Mayoristas", url: "/mayoristas", icon: Handshake, description: "Órdenes, clientes y cartera", module: "dashboards.resumen_ejecutivo", action: "view" };
const crmSegmentosItem: NavItem = { title: "Segmentos", url: RUTA_SEGMENTOS, icon: Users, description: "Segmentos y evolución de clientes", module: "role:admin", action: "view" };
const crmTiendasItem: NavItem = { title: "CRM Tiendas", url: RUTA_CRM, icon: MessagesSquare, description: "Clientes para contactar por WhatsApp", module: "role:gerencia,personal_shopper,crm_tienda", action: "view" };
const resumenItem: NavItem = { title: "Resumen Ejecutivo", url: "/", icon: TrendingUp, description: "Desempeño comercial", module: "dashboards.resumen_ejecutivo", action: "view" };
const bfLiveItem: NavItem = { title: "Ventas en Vivo", url: "/ventas-vivo", icon: Radio, description: "Ventas en vivo", module: "dashboards.ventas_vivo", action: "view" };
const presupuestoItem: NavItem = { title: "Presupuesto", url: "/presupuestos", icon: Target, description: "Metas de venta", module: "dashboards.presupuestos", action: "view" };
const rendimientoTiendasItem: NavItem = { title: "Rendimiento Tiendas", url: "/rendimiento-red", icon: Store, description: "Same-store, maduración y eficiencia", module: "dashboards.rendimiento_red", action: "view" };
const saludProductoItem: NavItem = { title: "Salud de Producto", url: "/producto", icon: Tag, description: "Sell-through & WOS", module: "dashboards.salud_producto", action: "view" };
const desempenoLineaItem: NavItem = { title: "Salud por Línea", url: "/lineas", icon: Activity, description: "Categorías & canales", module: "dashboards.desempeno_linea", action: "view" };
const cierreColeccionItem: NavItem = { title: "Comportamiento de Colecciones", url: "/cierre-coleccion", icon: Archive, description: "Desempeño por colección & remanentes", module: "producto.cierre_coleccion", action: "view" };


// Items adicionales (no listados explícitamente, se mantienen visibles al final del bloque de análisis)
const inventariosItem: NavItem = { title: "Inventarios & Salud", url: "/inventarios", icon: BarChart3, description: "WOS por tienda", module: "dashboards.inventario_salud", action: "view" };
const bajaRotacionItem: NavItem = { title: "Baja Rotación", url: "/baja-rotacion", icon: TrendingDown, description: "Sell-through bajo & antigüedad", module: "baja_rotacion", action: "view" };
const insumosItem: NavItem = { title: "Gestión de Insumos", url: "/insumos", icon: Package, description: "CEDI & reorden", module: "dashboards.gestion_insumos", action: "view" };
const bundleConstructionItem: NavItem = { title: "Bundle Construction", url: "/bundle-construction", icon: Sparkles, description: "Combos de baja rotación", module: "dashboards.inventario_salud", action: "view" };
const desempenoCategoriaItem: NavItem = { title: "Desempeño por categoría", url: "/desempeno-categoria", icon: BarChart3, description: "Medianas de ROS y cobertura por categoría", module: "producto.desempeno_categoria", action: "view" };

const producto360Item: NavItem = { title: "Análisis de producto", url: "/analisis-producto", icon: LayoutGrid, description: "Vista consolidada: meta, pares, calidad de venta y cobertura", module: "dashboards.salud_producto", action: "view" };

const mapaProductoItem: NavItem = { title: "Mapa de producto", url: "/mapa-producto", icon: ScatterChart, description: "Evacuación contra calidad de venta", module: "dashboards.salud_producto", action: "view" };

const linea360Item: NavItem = { title: "Análisis por línea", url: "/analisis-linea", icon: LineChart, description: "Evacuación, calidad de venta y stock agregados por línea", module: "dashboards.salud_producto", action: "view" };

const saludPublicacionItem: NavItem = { title: "Salud de publicación", url: "/salud-publicacion", icon: Globe, description: "Diagnóstico del canal online", module: "dashboards.salud_producto", action: "view" };

const topProductosItem: NavItem = { title: "Top de productos", url: "/top-productos", icon: Trophy, description: "Top ganadores y perdedores por índice", module: "producto.top_productos", action: "view" };

const zoomProductoItems: NavItem[] = [
  producto360Item,
  mapaProductoItem,
  linea360Item,
  topProductosItem,
  bajaRotacionItem,
  saludPublicacionItem,
];


const analisisLinea360Item: NavItem = { title: "Análisis de Rotación por Línea", url: "/analisis-linea-360", icon: Layers, description: "Precio, descuento, stock y salud por colección y línea", module: "dashboards.desempeno_linea", action: "view" };


const distribucionItem: NavItem = { title: "Distribución", url: "/distribucion", icon: Split, description: "¿Qué tiendas se quedan cortas y cuáles acumulan?", module: "dashboards.salud_producto", action: "view" };

const asignacionItem: NavItem = { title: "Asignación por Tienda", url: "/asignacion", icon: Scale, description: "Qué surtido recibió cada tienda y qué hizo con él", module: "producto.asignacion", action: "view" };

const productoItems: NavItem[] = [
  saludProductoItem,
  desempenoLineaItem,
  analisisLinea360Item,
  distribucionItem,
  asignacionItem,
];

const productoBottomItems: NavItem[] = [cierreColeccionItem];

const inventarioItems: NavItem[] = [inventariosItem];

const reporteRebajasItem: NavItem = { title: "Reporte de Rebajas", url: "/reporte-rebajas", icon: Tag, description: "Productos con precio de catálogo rebajado", module: "dashboards.inventario_salud", action: "view" };

const catalogoItem: NavItem = { title: "Catálogo", url: "/catalogo", icon: LayoutGrid, description: "Fichas para WhatsApp y stock", module: "comercial.catalogo", action: "view" };
const catalogoPedidosItem: NavItem = { title: "Pedidos de catálogo", url: "/catalogo/pedidos", icon: ShoppingBag, description: "Pedidos de clientes desde catálogos", module: "comercial.catalogo", action: "view" };
const catalogoCarritosItem: NavItem = { title: "Carritos abandonados", url: "/catalogo/carritos", icon: ShoppingCart, description: "Carritos de clientes que no enviaron el pedido", module: "comercial.catalogo", action: "view" };
const catalogoSubItems: NavItem[] = [{ ...catalogoItem, title: "Catálogos" }, catalogoPedidosItem, catalogoCarritosItem];
const herramientasItems: NavItem[] = [bundleConstructionItem, reporteRebajasItem, insumosItem, catalogoItem];

const alertasDistribucionItem: NavItem = {
  title: "Alertas de distribución",
  url: "/alertas-distribucion",
  icon: AlertTriangle,
  description: "Agotados, impulso, quiebre y sobrestock",
  module: "dashboards.inventario_salud",
  action: "view",
};


const gestionComercialItems: NavItem[] = [
  rendimientoTiendasItem,
  { title: "Accionables", url: "/accionables", icon: Siren, description: "Diagnóstico y acción por tienda", module: "dashboards.centro_accion", action: "view" },
  { title: "Gestión de Incentivos", url: "/incentivos", icon: Trophy, description: "Campañas & liquidaciones", module: "incentivos", action: "view" },
  { title: "Rendimiento Equipo", url: "/rendimiento-vendedores", icon: Users, description: "Desempeño por vendedor", module: "dashboards.rendimiento_vendedores", action: "view" },
  { title: "Descuentos en Tiendas", url: "/descuentos-tiendas", icon: Percent, description: "Promoción, nota y sin nota", module: "comercial.descuentos_tiendas", action: "view" },
  { title: "Liquidación Comisiones", url: "/comisiones", icon: Calculator, description: "Cálculo y aprobación", module: "comisiones", action: "view" },
  { title: "Equipo Comercial", url: "/vendedores", icon: UserCog, description: "Gestión de vendedores", module: "vendedores", action: "view" },
];


const logisticaItems: NavItem[] = [
  { title: "Allocation & Movimientos", url: "/logistica", icon: ArrowLeftRight, description: "Allocation & movimientos", module: "dashboards.logistica_traslados", action: "view" },
  { title: "Traslados (NetSuite)", url: "/logistica-traslados", icon: Truck, description: "Allocation v2 & exportación", module: "dashboards.logistica_traslados", action: "view" },
  { title: "Pendientes factura electrónica", url: "/logistica/factura-electronica", icon: FileText, description: "Datos de facturación de pedidos", module: "role:admin,finanzas,gerencia", action: "view" },
  { title: "Agotados", url: "/logistica/agotados", icon: AlertTriangle, description: "Faltantes en pedidos y traslados", module: "dashboards.logistica_traslados", action: "view" },
];

const finanzasItems: NavItem[] = [
  { title: "Dashboard Financiero", url: "/finanzas", icon: LayoutDashboard, description: "Vista general", module: "finanzas.view", action: "view" },
  { title: "Composición Ingresos", url: "/finanzas/composicion-ingresos", icon: BarChart3, description: "Ingresos por canal y método", module: "finanzas.view", action: "view" },
  { title: "Reporte de Facturación", url: "/finanzas/reporte-facturacion", icon: LayoutDashboard, description: "Pendientes por facturar", module: "financiero.reporte_facturacion", action: "view" },
  { title: "Conciliación Addi", url: "/finanzas/addi", icon: CreditCard, description: "Addi", module: "finanzas.addi", action: "view" },
  { title: "Conciliación Wompi", url: "/finanzas/wompi", icon: CreditCard, description: "Wompi", module: "finanzas.wompi", action: "view" },
  { title: "Conciliación Mercado Pago", url: "/finanzas/mercadopago", icon: CreditCard, description: "MP", module: "finanzas.mercadopago", action: "view" },
  { title: "Conciliación Sistecredito", url: "/finanzas/sistecredito", icon: CreditCard, description: "Sistecredito", module: "finanzas.sistecredito", action: "view" },
];

const ecommerceItems: NavItem[] = [
  { title: "Pendientes Factura Electrónica", url: "/logistica/factura-electronica", icon: FileText, description: "Datos de facturación de pedidos", module: "ecommerce.precios", action: "view" },
  { title: "Pendientes de Facturación", url: "/finanzas/reporte-facturacion", icon: LayoutDashboard, description: "Pedidos pendientes por facturar", module: "ecommerce.precios", action: "view" },
  { title: "Agotados", url: "/ecommerce/agotados", icon: AlertTriangle, description: "Faltantes en pedidos y traslados", module: "ecommerce.precios", action: "view" },
  { title: "Salidas de Guayabal", url: "/gestion-ecommerce/salidas-guayabal", icon: Truck, description: "Traslados que salen del CEDI online", module: "ecommerce.precios", action: "view" },
  { title: "Reserva Showroom", url: "/reserva-showroom", icon: Package, description: "Reservar unidades para Showroom", module: "operaciones.reserva_showroom", action: "view" },
  { title: "Ordenes de Venta NS", url: "/ecommerce/integracion-netsuite", icon: Database, description: "Pedidos sin SO y SO de cancelados", module: "ecommerce.precios", action: "view" },
  { title: "Precios Ecommerce", url: "/ecommerce/precios", icon: Tags, description: "Monitor de precios y descuentos", module: "ecommerce.precios", action: "view" },
  { title: "Cambios y Garantías", url: "/ecommerce/cambios-garantias", icon: RefreshCw, description: "Monitor de cambios, tallas y garantías", module: "ecommerce.precios", action: "view" },
  { title: "Recibir paquetes", url: "/ecommerce/recibir-paquetes", icon: ScanLine, description: "Escanear guías de cambios", module: "ecommerce.precios", action: "view" },
  { title: "Reporte de Rebajas", url: "/reporte-rebajas", icon: Tag, description: "Productos con precio rebajado", module: "ecommerce.precios", action: "view" },
  { title: "Salud de Publicación", url: "/salud-publicacion", icon: Globe, description: "Diagnóstico del canal online", module: "ecommerce.precios", action: "view" },
];


const configuracionItems: NavItem[] = [
  { title: "Ubicaciones", url: "/configuracion/ubicaciones", icon: MapPin, description: "Tiendas, CEDIs y outlets", module: "config.ubicaciones", action: "view" },
  { title: "Inventario NetSuite", url: "/configuracion/netsuite-upload", icon: Upload, description: "Subir snapshot de inventario", module: "inventario_netsuite", action: "view" },
  { title: "Usuarios", url: "/configuracion/usuarios", icon: Users, description: "Gestión de usuarios y accesos", module: "config.usuarios", action: "view" },
  { title: "Roles y Permisos", url: "/configuracion/roles", icon: Shield, description: "Matriz de permisos por rol", module: "config.roles", action: "view" },
  { title: "Alertas WhatsApp", url: "/configuracion/notificaciones", icon: MessageCircle, description: "Destinatarios y reportes WhatsApp", module: "config.notificaciones", action: "view" },
  { title: "Sync de Inventario", url: "/configuracion/sync-inventario", icon: RefreshCw, description: "Disparar y monitorear sync diario", module: "inventario_netsuite", action: "view" },
  { title: "Fuente de Ventas", url: "/configuracion/fuente-ventas", icon: Database, description: "Shopify POS vs Nxt Sale (NetSuite)", module: "config.fuente_ventas", action: "view" },
  { title: "Estado del Sistema", url: "/configuracion/estado-sistema", icon: HeartPulse, description: "Chequeos de integridad y ejecuciones", module: "config.ubicaciones", action: "view" },
];

/** Íconos del menú del rol tienda, por id de menuTienda. */
const ICONOS_TIENDA: Record<string, any> = { crm: MessagesSquare, tienda: Store, vivo: Radio, vendedores: Users, presupuesto: Target, asignacion: Scale, descuentos: Percent };

export function AppSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAdmin, role } = useUserRole();
  const { signOut, session } = useAuth();
  const { data: permissions } = useUserPermissions();
  const canDesempenoCategoria = useHasPermission({ module: "producto.desempeno_categoria", action: "view" });
  const soloCalidad = role === "calidad";

  const can = (module: string, action: string) => {
    if (soloCalidad) return false;
    if (isAdmin) return true;
    if (module.startsWith("role:")) return !!role && module.slice(5).split(",").includes(role);
    return (permissions ?? []).some(
      (p) => p.module_key === module && p.action_key === action && p.granted === true,
    );
  };

  const visibleGestion = useMemo(() => gestionComercialItems.filter((i) => can(i.module, i.action)), [permissions, isAdmin, role]);
  const visibleLogistica = useMemo(() => logisticaItems.filter((i) => can(i.module, i.action)), [permissions, isAdmin, role]);
  const visibleConfig = useMemo(() => configuracionItems.filter((i) => can(i.module, i.action)), [permissions, isAdmin, role]);
  const visibleFinanzas = useMemo(() => finanzasItems.filter((i) => can(i.module, i.action)), [permissions, isAdmin, role]);
  const visibleProducto = useMemo(() => productoItems.filter((i) => can(i.module, i.action)), [permissions, isAdmin, role]);
  const visibleProductoBottom = useMemo(() => productoBottomItems.filter((i) => can(i.module, i.action)), [permissions, isAdmin, role]);
  const visibleInventario = useMemo(() => inventarioItems.filter((i) => can(i.module, i.action)), [permissions, isAdmin, role]);
  const visibleHerramientas = useMemo(() => herramientasItems.filter((i) => can(i.module, i.action)), [permissions, isAdmin, role]);
  const visibleAlertas = useMemo(() => [alertasDistribucionItem].filter((i) => can(i.module, i.action)), [permissions, isAdmin, role]);
  const visibleZoom = useMemo(() => {
    const base = zoomProductoItems.filter((i) => can(i.module, i.action));
    if (!soloCalidad && canDesempenoCategoria) base.push(desempenoCategoriaItem);
    return base;
  }, [permissions, isAdmin, role, soloCalidad, canDesempenoCategoria]);

  // El rol crm_tienda solo ve su CRM y las pantallas de consulta de su tienda.
  const soloCrm = role === ROL_CRM_TIENDA;
  const itemsTienda: NavItem[] = soloCrm
    ? menuTienda(session?.user?.app_metadata?.location_id).map((i) => ({ title: i.title, url: i.url, icon: ICONOS_TIENDA[i.id], description: "", module: "", action: "view" }))
    : [];
  const canPresupuesto = can(presupuestoItem.module, presupuestoItem.action);

  const isGestionActive = visibleGestion.some((i) => location.pathname === i.url);
  const isConfigActive = visibleConfig.some((i) => location.pathname === i.url);
  const isLogisticaActive = visibleLogistica.some((i) => location.pathname === i.url);
  const visibleEcommerce = useMemo(() => soloCalidad
    ? ecommerceItems.filter((i) => i.url === RUTA_CALIDAD)
    : ecommerceItems.filter((i) => (i.adminOnly ? isAdmin : can(i.module, i.action))), [permissions, isAdmin, role, soloCalidad]);
  const isEcommerceActive = visibleEcommerce.some((i) => location.pathname === i.url);
  const isFinanzasActive = visibleFinanzas.some((i) => location.pathname === i.url);
  const isPresupuestoActive = location.pathname === presupuestoItem.url;
  const isZoomActive = visibleZoom.some((i) => location.pathname === i.url);
  const isProductoActive =
    [...visibleProducto, ...visibleProductoBottom].some((i) => location.pathname === i.url) || isZoomActive;
  const isInventarioActive = visibleInventario.some((i) => location.pathname === i.url);
  const isCatalogoActive = location.pathname === "/catalogo" || location.pathname.startsWith("/catalogo/");
  const isHerramientasActive =
    isCatalogoActive ||
    visibleHerramientas.some((i) => location.pathname === i.url) ||
    isLogisticaActive ||
    visibleAlertas.some((i) => location.pathname === i.url);

  const [gestionOpen, setGestionOpen] = useState(isGestionActive);
  const [configOpen, setConfigOpen] = useState(isConfigActive);
  const [logisticaOpen, setLogisticaOpen] = useState(isLogisticaActive);
  const [finanzasOpen, setFinanzasOpen] = useState(isFinanzasActive);
  const [ecommerceOpen, setEcommerceOpen] = useState(isEcommerceActive || soloCalidad);
  const [presupuestoOpen, setPresupuestoOpen] = useState(isPresupuestoActive);
  const [productoOpen, setProductoOpen] = useState(isProductoActive);
  const [inventarioOpen, setInventarioOpen] = useState(isInventarioActive);
  const [herramientasOpen, setHerramientasOpen] = useState(isHerramientasActive);
  const [zoomOpen, setZoomOpen] = useState(isZoomActive);
  const [catalogoOpen, setCatalogoOpen] = useState(isCatalogoActive);
  const [crmOpen, setCrmOpen] = useState(location.pathname === RUTA_SEGMENTOS);

  useEffect(() => {
    if (isCatalogoActive) {
      setCatalogoOpen(true);
      setHerramientasOpen(true);
    }
  }, [location.pathname, isCatalogoActive]);

  useEffect(() => {
    if (soloCalidad) setEcommerceOpen(true);
  }, [soloCalidad]);

  const userEmail = session?.user?.email || "";
  const userInitial = userEmail.charAt(0).toUpperCase() || "U";
  const roleLabel = role ? role.replace(/_/g, " ") : "sin rol";

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success("Sesión cerrada");
      navigate("/login");
    } catch (e) {
      toast.error("Error al cerrar sesión");
    }
  };

  const verPedidosCatalogo = visibleHerramientas.some((i) => i.url === catalogoItem.url);
  const { data: pedidosNuevos } = useQuery({
    queryKey: ["catalogo_pedidos_nuevos"],
    enabled: verPedidosCatalogo,
    refetchInterval: 60_000,
    queryFn: async () => {
      const { count, error } = await supabase.from("catalogo_pedidos").select("id", { count: "exact", head: true }).eq("estado", "nuevo");
      if (error) throw error;
      return count ?? 0;
    },
  });

  const renderItem = (item: NavItem, indent: boolean | number = false) => {
    const level = typeof indent === "number" ? indent : indent ? 1 : 0;
    const isActive = location.pathname === item.url;
    return (
      <SidebarMenuItem key={item.title}>
        <SidebarMenuButton asChild isActive={isActive}>
          <Link
            to={item.url}
            aria-current={isActive ? "page" : undefined}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 ${
              level === 2 ? "ml-6" : level === 1 ? "ml-3" : ""
            } ${
              isActive
                ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                : "text-sidebar-foreground/70 hover:bg-sidebar-accent/40 hover:text-sidebar-foreground"
            }`}
          >
            <item.icon className="h-[18px] w-[18px] shrink-0" />
            <span className="text-sm leading-tight truncate">{item.title}</span>
            {item.url === catalogoPedidosItem.url && (pedidosNuevos ?? 0) > 0 && (
              <span className="ml-auto rounded-full bg-primary px-1.5 text-[10px] font-semibold text-primary-foreground">{pedidosNuevos}</span>
            )}
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  };

  return (
    <Sidebar className="border-r border-sidebar-border bg-sidebar">
      <SidebarHeader className="px-6 py-6 border-b border-sidebar-border/40">
        <img src={monasteryLogoWhite} alt="Monastery Logo" className="w-36 h-auto" />
      </SidebarHeader>

      <SidebarContent className="px-3 py-4">
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] font-semibold tracking-widest uppercase text-sidebar-foreground/40 px-3 mb-2">
            {soloCrm ? "Tienda" : soloCalidad ? "Módulo" : "Análisis"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {soloCrm ? itemsTienda.map((item) => renderItem(item)) : (<>
              {/* 1 - Resumen Ejecutivo */}
              {MODULOS_RESUMEN.some((m) => can(m, resumenItem.action)) && renderItem(resumenItem)}
              {!soloCalidad && canViewVentasVivo(permissions, isAdmin) && renderItem(bfLiveItem)}

              {/* 2 - Presupuesto (con sub-item Centro de Acciones) */}
              {canPresupuesto && (
                <>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <button
                        onClick={() => setPresupuestoOpen((v) => !v)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 ${
                          isPresupuestoActive
                            ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                            : "text-sidebar-foreground/70 hover:bg-sidebar-accent/40 hover:text-sidebar-foreground"
                        }`}
                      >
                        <Target className="h-[18px] w-[18px] shrink-0" />
                        <span className="text-sm leading-tight flex-1 text-left truncate">Presupuesto</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 shrink-0 transition-transform ${presupuestoOpen ? "rotate-180" : ""}`}
                        />
                      </button>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  {presupuestoOpen && (
                    <>
                      {renderItem(presupuestoItem, true)}
                    </>
                  )}
                </>
              )}

              {/* 3 - Gestión Comercial */}
              {visibleGestion.length > 0 && (
                <>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <button
                        onClick={() => setGestionOpen((v) => !v)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 ${
                          isGestionActive
                            ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                            : "text-sidebar-foreground/70 hover:bg-sidebar-accent/40 hover:text-sidebar-foreground"
                        }`}
                      >
                        <Briefcase className="h-[18px] w-[18px] shrink-0" />
                        <span className="text-sm leading-tight flex-1 text-left truncate">Gestión Comercial</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 shrink-0 transition-transform ${gestionOpen ? "rotate-180" : ""}`}
                        />
                      </button>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  {gestionOpen && visibleGestion.map((item) => renderItem(item, true))}
                </>
              )}

              {/* 4 - Mayoristas */}
              {can(mayoristasItem.module, mayoristasItem.action) && renderItem(mayoristasItem)}

              {/* 5 - PRODUCTO */}
              {(visibleProducto.length > 0 || visibleZoom.length > 0 || visibleProductoBottom.length > 0) && (
                <>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <button
                        onClick={() => setProductoOpen((v) => !v)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 ${
                          isProductoActive
                            ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                            : "text-sidebar-foreground/70 hover:bg-sidebar-accent/40 hover:text-sidebar-foreground"
                        }`}
                      >
                        <Tag className="h-[18px] w-[18px] shrink-0" />
                        <span className="text-sm leading-tight flex-1 text-left truncate">Producto</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 shrink-0 transition-transform ${productoOpen ? "rotate-180" : ""}`}
                        />
                      </button>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  {productoOpen && (
                    <>
                      {visibleProducto.map((item) => renderItem(item, 1))}
                      {visibleZoom.length > 0 && (
                        <>
                          <SidebarMenuItem>
                            <SidebarMenuButton asChild>
                              <button
                                onClick={() => setZoomOpen((v) => !v)}
                                className={`w-full ml-3 flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 ${
                                  isZoomActive
                                    ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/40 hover:text-sidebar-foreground"
                                }`}
                              >
                                <Search className="h-[18px] w-[18px] shrink-0" />
                                <span className="text-sm leading-tight flex-1 text-left truncate">Zoom de Producto</span>
                                <ChevronDown
                                  className={`h-3.5 w-3.5 shrink-0 transition-transform ${zoomOpen ? "rotate-180" : ""}`}
                                />
                              </button>
                            </SidebarMenuButton>
                          </SidebarMenuItem>
                          {zoomOpen && visibleZoom.map((item) => renderItem(item, 2))}
                        </>
                      )}
                      {visibleProductoBottom.map((item) => renderItem(item, 1))}
                    </>
                  )}
                </>
              )}

              {/* 6 - INVENTARIO */}
              {visibleInventario.length > 0 && (
                <>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <button
                        onClick={() => setInventarioOpen((v) => !v)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 ${
                          isInventarioActive
                            ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                            : "text-sidebar-foreground/70 hover:bg-sidebar-accent/40 hover:text-sidebar-foreground"
                        }`}
                      >
                        <Archive className="h-[18px] w-[18px] shrink-0" />
                        <span className="text-sm leading-tight flex-1 text-left truncate">Inventario</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 shrink-0 transition-transform ${inventarioOpen ? "rotate-180" : ""}`}
                        />
                      </button>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  {inventarioOpen && visibleInventario.map((item) => renderItem(item, 1))}
                </>
              )}

              {/* Gestión E-commerce */}
              {visibleEcommerce.length > 0 && (
                <>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <button
                        onClick={() => setEcommerceOpen((v) => !v)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 ${
                          isEcommerceActive
                            ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                            : "text-sidebar-foreground/70 hover:bg-sidebar-accent/40 hover:text-sidebar-foreground"
                        }`}
                      >
                        <Globe className="h-[18px] w-[18px] shrink-0" />
                        <span className="text-sm leading-tight flex-1 text-left truncate">Gestión E-commerce</span>
                        <ChevronDown className={`h-3.5 w-3.5 shrink-0 transition-transform ${ecommerceOpen ? "rotate-180" : ""}`} />
                      </button>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  {ecommerceOpen && visibleEcommerce.map((item) => renderItem(item, true))}
                </>
              )}

              {/* CRM: independiente del CRM de tiendas, solo admin */}
              {isAdmin && <>
                <SidebarMenuItem><SidebarMenuButton asChild><button onClick={() => setCrmOpen((v) => !v)} aria-expanded={crmOpen} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sidebar-foreground/70 hover:bg-sidebar-accent/40 hover:text-sidebar-foreground">
                  <Users className="h-[18px] w-[18px] shrink-0" /><span className="text-sm leading-tight flex-1 text-left truncate">CRM</span><ChevronDown className={`h-3.5 w-3.5 shrink-0 transition-transform ${crmOpen ? "rotate-180" : ""}`} />
                </button></SidebarMenuButton></SidebarMenuItem>
                {crmOpen && renderItem(crmSegmentosItem, 1)}
              </>}

              {/* CRM Tiendas: sección propia */}
              {can(crmTiendasItem.module, crmTiendasItem.action) && renderItem(crmTiendasItem)}

              {/* 7 - HERRAMIENTAS */}
              {(visibleHerramientas.length > 0 || visibleLogistica.length > 0) && (
                <>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <button
                        onClick={() => setHerramientasOpen((v) => !v)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 ${
                          isHerramientasActive
                            ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                            : "text-sidebar-foreground/70 hover:bg-sidebar-accent/40 hover:text-sidebar-foreground"
                        }`}
                      >
                        <Package className="h-[18px] w-[18px] shrink-0" />
                        <span className="text-sm leading-tight flex-1 text-left truncate">Herramientas</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 shrink-0 transition-transform ${herramientasOpen ? "rotate-180" : ""}`}
                        />
                      </button>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  {herramientasOpen && (
                    <>
                      {visibleHerramientas
                        .filter((i) => i.url === bundleConstructionItem.url || i.url === reporteRebajasItem.url)
                        .map((item) => renderItem(item, 1))}
                      {visibleLogistica.length > 0 && (
                        <>
                          <SidebarMenuItem>
                            <SidebarMenuButton asChild>
                              <button
                                onClick={() => setLogisticaOpen((v) => !v)}
                                className={`w-full ml-3 flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 ${
                                  isLogisticaActive
                                    ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/40 hover:text-sidebar-foreground"
                                }`}
                              >
                                <Truck className="h-[18px] w-[18px] shrink-0" />
                                <span className="text-sm leading-tight flex-1 text-left truncate">Logística & Traslados</span>
                                <ChevronDown
                                  className={`h-3.5 w-3.5 shrink-0 transition-transform ${logisticaOpen ? "rotate-180" : ""}`}
                                />
                              </button>
                            </SidebarMenuButton>
                          </SidebarMenuItem>
                          {logisticaOpen && visibleLogistica.map((item) => renderItem(item, 2))}
                        </>
                      )}
                      {visibleAlertas.length > 0 && renderItem(alertasDistribucionItem, 1)}
                      {visibleHerramientas
                        .filter((i) => i.url !== bundleConstructionItem.url && i.url !== reporteRebajasItem.url)
                        .map((item) => item.url === catalogoItem.url ? (
                          <SidebarMenuItem key={item.title}>
                            <SidebarMenuButton
                              isActive={isCatalogoActive}
                              aria-expanded={catalogoOpen}
                              onClick={() => setCatalogoOpen((v) => !v)}
                              className="ml-3 gap-3 px-3 py-2.5"
                            >
                              <LayoutGrid className="h-[18px] w-[18px] shrink-0" />
                              <span className="flex-1 text-left text-sm">Catálogo</span>
                              <ChevronDown className={`h-3.5 w-3.5 shrink-0 transition-transform ${catalogoOpen ? "rotate-180" : ""}`} />
                            </SidebarMenuButton>
                            {catalogoOpen && (
                              <SidebarMenu className="gap-0.5">
                                {catalogoSubItems.map((subItem) => renderItem(subItem, 2))}
                              </SidebarMenu>
                            )}
                          </SidebarMenuItem>
                        ) : renderItem(item, 1))}
                    </>
                  )}
                </>
              )}

              {/* Finanzas */}
              {visibleFinanzas.length > 0 && (
                <>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <button
                        onClick={() => setFinanzasOpen((v) => !v)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 ${
                          isFinanzasActive
                            ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                            : "text-sidebar-foreground/70 hover:bg-sidebar-accent/40 hover:text-sidebar-foreground"
                        }`}
                      >
                        <Banknote className="h-[18px] w-[18px] shrink-0" />
                        <span className="text-sm leading-tight flex-1 text-left truncate">Finanzas</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 shrink-0 transition-transform ${finanzasOpen ? "rotate-180" : ""}`}
                        />
                      </button>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  {finanzasOpen && visibleFinanzas.map((item) => renderItem(item, true))}
                </>
              )}

              {/* 9 - Configuración */}
              {visibleConfig.length > 0 && (
                <>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <button
                        onClick={() => setConfigOpen((v) => !v)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 ${
                          isConfigActive
                            ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                            : "text-sidebar-foreground/70 hover:bg-sidebar-accent/40 hover:text-sidebar-foreground"
                        }`}
                      >
                        <Settings className="h-[18px] w-[18px] shrink-0" />
                        <span className="text-sm leading-tight flex-1 text-left truncate">Configuración</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 shrink-0 transition-transform ${configOpen ? "rotate-180" : ""}`}
                        />
                      </button>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  {configOpen && visibleConfig.map((item) => renderItem(item, true))}
                </>
              )}
              </>)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="px-3 py-3 border-t border-sidebar-border/40 gap-2">
        {userEmail && (
          <div className="flex items-center gap-2.5 px-3 py-2">
            <div className="h-8 w-8 rounded-full bg-sidebar-accent flex items-center justify-center text-sidebar-accent-foreground text-xs font-semibold shrink-0">
              {userInitial}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs text-sidebar-foreground/80 truncate">{userEmail}</p>
              <p className="text-[10px] text-sidebar-foreground/50 capitalize truncate">
                {roleLabel}
              </p>
            </div>
          </div>
        )}
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg bg-destructive/10 text-destructive hover:bg-destructive hover:text-destructive-foreground transition-all duration-150 text-sm font-medium"
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" />
          <span>Cerrar sesión</span>
        </button>
        <p className="text-[10px] text-sidebar-foreground/30 text-center tracking-wide pt-1">
          MST-Retail Intelligence · powered by Selliq © 2026
        </p>
      </SidebarFooter>
    </Sidebar>
  );
}
