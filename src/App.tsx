import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute, RedirigeCrmTienda } from "@/components/ProtectedRoute";
import { PhilipChat } from "@/components/philip/PhilipChat";
import { RequirePermission } from "@/components/RequirePermission";
import Index from "./pages/Index";
import MayoristasPage from "./pages/Mayoristas";
import InventariosPage from "./pages/Inventarios";
import BajaRotacionPage from "./pages/BajaRotacion";
import BundleConstructionPage from "./pages/BundleConstruction";
import DesempenoCategoriaPage from "./pages/DesempenoCategoria";
import Producto360Page from "./pages/Producto360";
import Linea360Page from "./pages/Linea360";
import AnalisisLinea360Page from "./pages/AnalisisLinea360";
import MapaProductoPage from "./pages/MapaProducto";
import SaludPublicacionPage from "./pages/SaludPublicacion";
import TopProductosPage from "./pages/TopProductos";
import LogisticaPage from "./pages/Logistica";
import LogisticaTrasladosPage from "./pages/LogisticaTraslados";
import InsumosPage from "./pages/Insumos";
import ComportamientoProductoPage from "./pages/ComportamientoProducto";
import LineasProductoPage from "./pages/SaludLinea";
import DesempenoProductosPage from "./pages/DesempenoProductos";
import LoginPage from "./pages/Login";
import CambiarClavePage from "./pages/CambiarClave";
import ResetPasswordPage from "./pages/ResetPassword";
import NotFound from "./pages/NotFound";
import PedidosDetallePage from "./pages/PedidosDetalle";
import TiendaDetailPage from "./pages/TiendaDetail";
import VentaM2Page from "./pages/VentaM2";
import PresupuestosPage from "./pages/Presupuestos";
import IncentivosPage from "./pages/Incentivos";
import CierreColeccionPage from "./pages/CierreColeccion";
import ReporteRebajasPage from "./pages/ReporteRebajas";
import DistribucionCoberturaPage from "./pages/DistribucionCobertura";
import AsignacionTiendaPage from "./pages/AsignacionTienda";

import RendimientoVendedoresPage from "./pages/RendimientoVendedores";
import DescuentosTiendasPage from "./pages/DescuentosTiendas";
import CatalogoPage from "./pages/Catalogo";
import CatalogoPublicoPage from "./pages/CatalogoPublico";
import CatalogoPedidosPage from "./pages/CatalogoPedidos";
import CatalogoCarritosPage from "./pages/CatalogoCarritos";
import { CatalogoGestionLayout } from "@/components/catalogo/CatalogoGestionLayout";
import BfLivePage from "./pages/BfLive";
import ComisionesPage from "./pages/Comisiones";
import VendedoresPage from "./pages/Vendedores";
import ConfiguracionUbicacionesPage from "./pages/ConfiguracionUbicaciones";
import NetsuiteUploadPage from "./pages/NetsuiteUpload";
import ConfiguracionUsuariosPage from "./pages/ConfiguracionUsuarios";
import ConfiguracionRolesPage from "./pages/ConfiguracionRoles";
import ConfiguracionNotificacionesPage from "./pages/ConfiguracionNotificaciones";
import ConfiguracionSyncInventarioPage from "./pages/ConfiguracionSyncInventario";
import ConfiguracionFuenteVentasPage from "./pages/ConfiguracionFuenteVentas";
import RendimientoRedPage from "./pages/RendimientoRed";
import GestionComercialPage from "./pages/GestionComercial";
import AlertasDistribucionPage from "./pages/AlertasDistribucion";
import FinanzasDashboardPage from "./pages/finanzas/FinanzasDashboard";
import AddiPage from "./pages/finanzas/AddiPage";
import ComposicionIngresosPage from "./pages/finanzas/ComposicionIngresosPage";
import FacturaElectronicaPage from "./pages/FacturaElectronica";
import AgotadosPage from "./pages/Agotados";
import ReservaShowroomPage from "./pages/ecommerce/ReservaShowroom";
import SalidasGuayabalPage from "./pages/ecommerce/SalidasGuayabal";
import IntegracionNetsuitePage from "./pages/IntegracionNetsuite";
import PreciosEcommercePage from "./pages/ecommerce/PreciosEcommercePage";
import CambiosGarantiasPage from "./pages/ecommerce/CambiosGarantias";
import RecibirPaquetesPage from "./pages/ecommerce/RecibirPaquetes";
import { RequireRole } from "@/components/RequireRole";
import CrmTiendasPage from "./pages/CrmTiendas";
import CrmSegmentosPage from "./pages/CrmSegmentos";
import { ROLES_CRM } from "@/lib/crm-tiendas";
import { MODULO_RESUMEN, MODULO_RESUMEN_TOPS } from "@/lib/rol-producto";
import ConfiguracionEstadoSistemaPage from "./pages/ConfiguracionEstadoSistema";
// import { AlertaCriticaBanner } from "@/components/AlertaCriticaBanner"; // Desactivado durante Black Friday; se reactiva después
import ReporteFacturacionPage from "./pages/finanzas/ReporteFacturacionPage";
import { WompiPage, MercadoPagoPage, SistecreditoPage } from "./pages/finanzas/PasarelaPlaceholder";


const queryClient = new QueryClient();

/** Atajo: Protected + RequirePermission. */
const Guard = ({
  module,
  anyOf,
  action,
  requireScope,
  children,
}: {
  module: string;
  anyOf?: string[];
  action: string;
  requireScope?: boolean;
  children: React.ReactNode;
}) => (
  <ProtectedRoute>
    <RequirePermission module={module} anyOf={anyOf} action={action} requireScope={requireScope}>
      {children}
    </RequirePermission>
  </ProtectedRoute>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        {/* <AlertaCriticaBanner /> Desactivado durante Black Friday; se reactiva después */}
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/cambiar-clave" element={<CambiarClavePage />} />
          <Route path="/c/:slug" element={<CatalogoPublicoPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          {/* ===== Dashboards mapeados (13 originales + 9 nuevas) ===== */}
          <Route path="/" element={<Guard module={MODULO_RESUMEN} anyOf={[MODULO_RESUMEN_TOPS]} action="view"><Index /></Guard>} />
          <Route path="/mayoristas" element={<Guard module="dashboards.resumen_ejecutivo" action="view"><MayoristasPage /></Guard>} />
          <Route path="/pedidos" element={<Guard module="pedidos" action="view"><PedidosDetallePage /></Guard>} />
          <Route path="/inventarios" element={<Guard module="dashboards.inventario_salud" action="view"><InventariosPage /></Guard>} />
          <Route path="/baja-rotacion" element={<Guard module="baja_rotacion" action="view"><BajaRotacionPage /></Guard>} />
          <Route path="/bundle-construction" element={<Guard module="dashboards.inventario_salud" action="view"><BundleConstructionPage /></Guard>} />
          <Route path="/desempeno-categoria" element={<Guard module="dashboards.inventario_salud" action="view"><DesempenoCategoriaPage /></Guard>} />
          <Route path="/tienda/:id" element={<Guard module="tienda.detalle" action="view" requireScope><TiendaDetailPage /></Guard>} />
          <Route path="/logistica" element={<Guard module="dashboards.logistica_traslados" action="view"><LogisticaPage /></Guard>} />
          <Route path="/logistica-traslados" element={<Guard module="dashboards.logistica_traslados" action="view"><LogisticaTrasladosPage /></Guard>} />
          <Route path="/logistica/factura-electronica" element={<ProtectedRoute><FacturaElectronicaPage /></ProtectedRoute>} />
          <Route path="/logistica/agotados" element={<Guard module="dashboards.logistica_traslados" action="view"><AgotadosPage /></Guard>} />
          <Route path="/producto" element={<Guard module="dashboards.salud_producto" action="view"><ComportamientoProductoPage /></Guard>} />
          <Route path="/lineas" element={<Guard module="dashboards.desempeno_linea" action="view"><LineasProductoPage /></Guard>} />
          <Route path="/desempeno-productos" element={<Guard module="dashboards.desempeno_productos" action="view"><DesempenoProductosPage /></Guard>} />
          <Route path="/salud-publicacion" element={<Guard module="dashboards.salud_producto" action="view"><SaludPublicacionPage /></Guard>} />
          <Route path="/analisis-producto" element={<Guard module="dashboards.salud_producto" action="view"><Producto360Page /></Guard>} />
          <Route path="/mapa-producto" element={<Guard module="dashboards.salud_producto" action="view"><MapaProductoPage /></Guard>} />
          <Route path="/analisis-linea-360" element={<Guard module="dashboards.desempeno_linea" action="view"><AnalisisLinea360Page /></Guard>} />
          <Route path="/distribucion" element={<Guard module="dashboards.salud_producto" action="view"><DistribucionCoberturaPage /></Guard>} />
          <Route path="/asignacion" element={<Guard module="producto.asignacion" action="view"><AsignacionTiendaPage /></Guard>} />
          <Route path="/asignacion/:locationId" element={<Guard module="producto.asignacion" action="view"><AsignacionTiendaPage /></Guard>} />
          <Route path="/analisis-linea" element={<Guard module="dashboards.salud_producto" action="view"><Linea360Page /></Guard>} />
          <Route path="/top-productos" element={<Guard module="producto.top_productos" action="view"><TopProductosPage /></Guard>} />
          <Route path="/reporte-rebajas" element={<Guard module="dashboards.inventario_salud" action="view"><ReporteRebajasPage /></Guard>} />
          <Route path="/venta-m2" element={<Guard module="dashboards.venta_m2" action="view"><VentaM2Page /></Guard>} />
          <Route path="/insumos" element={<Guard module="dashboards.gestion_insumos" action="view"><InsumosPage /></Guard>} />
          <Route path="/alertas-distribucion" element={<Guard module="dashboards.inventario_salud" action="view"><AlertasDistribucionPage /></Guard>} />
          <Route path="/presupuestos" element={<Guard module="dashboards.presupuestos" action="view"><PresupuestosPage /></Guard>} />
          <Route path="/incentivos" element={<Guard module="incentivos" action="view"><IncentivosPage /></Guard>} />
          <Route path="/cierre-coleccion" element={<Guard module="dashboards.cierre_colecciones" action="view"><CierreColeccionPage /></Guard>} />
          <Route path="/descuentos-tiendas" element={<Guard module="comercial.descuentos_tiendas" action="view"><DescuentosTiendasPage /></Guard>} />
          <Route path="/catalogo" element={<Guard module="comercial.catalogo" action="view"><CatalogoPage /></Guard>} />
          <Route element={<Guard module="comercial.catalogo" action="view"><CatalogoGestionLayout /></Guard>}>
            <Route path="/catalogo/pedidos" element={<CatalogoPedidosPage />} />
            <Route path="/catalogo/carritos" element={<CatalogoCarritosPage />} />
          </Route>
          <Route path="/catalogo-showroom" element={<Navigate to="/crm-tiendas?tab=catalogo" replace />} />
          <Route path="/ventas-vivo" element={<ProtectedRoute><BfLivePage /></ProtectedRoute>} />
          <Route path="/bf-live" element={<Navigate to="/ventas-vivo" replace />} />
          <Route path="/rendimiento-vendedores" element={<Guard module="dashboards.rendimiento_vendedores" action="view"><RendimientoVendedoresPage /></Guard>} />
          <Route path="/comisiones" element={<Guard module="comisiones" action="view"><ComisionesPage /></Guard>} />
          <Route path="/vendedores" element={<Guard module="vendedores" action="view"><VendedoresPage /></Guard>} />
          <Route path="/accionables" element={<Guard module="dashboards.centro_accion" action="view"><GestionComercialPage /></Guard>} />
          <Route path="/rendimiento-red" element={<Guard module="dashboards.rendimiento_red" action="view"><RendimientoRedPage /></Guard>} />

          <Route path="/crm/segmentos" element={<ProtectedRoute><RequireRole roles={["admin"]}><CrmSegmentosPage /></RequireRole></ProtectedRoute>} />

          {/* ===== CRM Tiendas (sección propia) ===== */}
          <Route path="/crm-tiendas" element={<ProtectedRoute><RequireRole roles={ROLES_CRM}><CrmTiendasPage /></RequireRole></ProtectedRoute>} />

          {/* ===== Gestión E-commerce ===== */}
          <Route path="/reserva-showroom" element={<Guard module="operaciones.reserva_showroom" action="view"><ReservaShowroomPage /></Guard>} />
          <Route path="/gestion-ecommerce/salidas-guayabal" element={<ProtectedRoute><RequireRole roles={["admin", "finanzas", "gerencia", "logistica"]}><SalidasGuayabalPage /></RequireRole></ProtectedRoute>} />
          <Route path="/ecommerce/agotados" element={<ProtectedRoute><RequireRole roles={["admin", "finanzas", "gerencia", "logistica"]}><AgotadosPage mostrarSoCanceladas={false} /></RequireRole></ProtectedRoute>} />
          <Route path="/ecommerce/integracion-netsuite" element={<ProtectedRoute><RequireRole roles={["admin", "finanzas", "gerencia", "logistica"]}><IntegracionNetsuitePage /></RequireRole></ProtectedRoute>} />
          <Route path="/ecommerce/cambios-garantias" element={<Guard module="ecommerce.precios" action="view"><CambiosGarantiasPage /></Guard>} />
          <Route path="/ecommerce/recibir-paquetes" element={<Guard module="ecommerce.precios" action="view"><RecibirPaquetesPage /></Guard>} />
          <Route path="/ecommerce/precios" element={<Guard module="ecommerce.precios" action="view"><PreciosEcommercePage /></Guard>} />

          {/* ===== Finanzas ===== */}
          <Route path="/finanzas" element={<Guard module="finanzas.view" action="view"><FinanzasDashboardPage /></Guard>} />
          <Route path="/finanzas/reporte-facturacion" element={<Guard module="financiero.reporte_facturacion" action="view"><ReporteFacturacionPage /></Guard>} />
          <Route path="/finanzas/composicion-ingresos" element={<Guard module="finanzas.view" action="view"><ComposicionIngresosPage /></Guard>} />
          <Route path="/finanzas/addi" element={<Guard module="finanzas.addi" action="view"><AddiPage /></Guard>} />
          <Route path="/finanzas/wompi" element={<Guard module="finanzas.wompi" action="view"><WompiPage /></Guard>} />
          <Route path="/finanzas/mercadopago" element={<Guard module="finanzas.mercadopago" action="view"><MercadoPagoPage /></Guard>} />
          <Route path="/finanzas/sistecredito" element={<Guard module="finanzas.sistecredito" action="view"><SistecreditoPage /></Guard>} />

          {/* ===== Configuración (admin) ===== */}
          <Route path="/configuracion/ubicaciones" element={<Guard module="config.ubicaciones" action="view"><ConfiguracionUbicacionesPage /></Guard>} />
          <Route path="/configuracion/netsuite-upload" element={<Guard module="inventario_netsuite" action="view"><NetsuiteUploadPage /></Guard>} />
          <Route path="/configuracion/usuarios" element={<Guard module="config.usuarios" action="view"><ConfiguracionUsuariosPage /></Guard>} />
          <Route path="/configuracion/roles" element={<Guard module="config.roles" action="view"><ConfiguracionRolesPage /></Guard>} />
          <Route path="/configuracion/notificaciones" element={<ProtectedRoute><ConfiguracionNotificacionesPage /></ProtectedRoute>} />
          <Route path="/configuracion/sync-inventario" element={<Guard module="inventario_netsuite" action="view"><ConfiguracionSyncInventarioPage /></Guard>} />
          <Route path="/configuracion/fuente-ventas" element={<Guard module="config.fuente_ventas" action="view"><ConfiguracionFuenteVentasPage /></Guard>} />

          <Route path="/configuracion/estado-sistema" element={<ProtectedRoute><ConfiguracionEstadoSistemaPage /></ProtectedRoute>} />

          <Route path="*" element={<RedirigeCrmTienda><NotFound /></RedirigeCrmTienda>} />
        </Routes>
        <PhilipChat />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
