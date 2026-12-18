import React from "react";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), exportar: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: mocks.rpc,
  from: () => ({ select: () => ({ eq: () => ({ order: async () => ({ data: [], error: null }) }) }) }) } }));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ session: { user: { id: "u1", email: "ana@monastery.co" } }, loading: false }) }));
vi.mock("@/hooks/useUserRole", () => ({ useUserRole: () => ({ role: "tienda", isAdmin: false, loading: false }) }));
vi.mock("@/components/AppSidebar", () => ({ AppSidebar: () => null }));
vi.mock("@/components/ui/sidebar", () => ({ SidebarProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>, SidebarTrigger: () => null }));
vi.mock("@/lib/xls-export", () => ({ exportToXLS: mocks.exportar }));
vi.mock("recharts", async (original) => ({ ...await original<object>(), ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div> }));
import CambiosGarantiasPage from "@/pages/ecommerce/CambiosGarantias";

const reporte = {
  kpis: { prendas: 678, prendas_cambio: 374, garantias: 55, uds_devueltas: 37, uds_vendidas_online: 36591, valor_devuelto: 8550100,
    tasa_solicitudes_pct: 1.85, tasa_cambios_pct: 1.02, tasa_devolucion_pct: 0.1, tasa_garantias_pct: 0.15 },
  por_mes: [{ mes: "2026-09", tasa_solicitudes_pct: 1.57, tasa_devolucion_pct: 0.18 }],
  por_categoria: [{ categoria: "T-SHIRT MEN" }],
  referencias: [
    { product_id: 1, referencia: "SANDALIA NEGRA", categoria: "SANDALS", solicitudes: 17, talla: 17, garantia: 0, devoluciones: 2, uds_online: 44, pct: 38.6, pct_devolucion: 4.5 },
    { product_id: 2, referencia: "CAMISA BLANCA", categoria: "T-SHIRT MEN", solicitudes: 9, talla: 2, garantia: 3, devoluciones: 0, uds_online: 100, pct: 9, pct_devolucion: 0 },
    ...Array.from({ length: 25 }, (_, i) => ({ product_id: 100 + i, referencia: `RELLENO ${i}`, categoria: "X", solicitudes: 1, talla: 1, garantia: 0, devoluciones: 0, uds_online: 500, pct: 0.2, pct_devolucion: 0 })),
  ],
  detalle: [
    { product_id: 1, fecha: "2026-12-17", ticket: "#R1874", nombre: "SANDALIA NEGRA 38", grupo: "Talla", motivo: "Cambio de talla", comentario_cliente: "Me quedó pequeña", precio_pagado: 255000, nombre_nuevo: "SANDALIA NEGRA 39", url_reverso: "https://devoluciones.example/t/1" },
    { product_id: 2, fecha: "2026-12-10", ticket: "#R1800", nombre: "CAMISA BLANCA M", grupo: "Garantía (defecto)", motivo: "Defecto", comentario_cliente: null, precio_pagado: 100000, nombre_nuevo: null, url_reverso: null },
  ],
};

const casos = [
  {
    ticket_id: "t1", ticket: "#R1350", bandeja: "por_atender", clase: "Talla", dias_abierto: 80, proxima_accion: "Definir: prenda nueva, saldo a favor o reembolso",
    cliente_nombre: "Yenis Padilla", cliente_email: "yeni@correo.com", cliente_documento: "1045490308", cliente_telefono: "+57 314 2204507",
    factura_es_mostrador: true, factura_ns_cliente: "CLIENTE MOSTRADOR 222222222222", factura_ns_numero: "INV248691",
    pedido_original: "1269741", pedido_original_shopify_id: 18830382301399, pedido_nuevo: null, pedido_nuevo_shopify_id: null,
    nc_ns_numero: "CM13671", nc_ns_valor: 490000, nc_ns_ubicacion: "GUAYABAL", nc_ns_aplicada: false, reembolso: null,
    linea_tiempo: [
      { paso: "Pedido", hecho: true, dato: "#1269741", fecha: "2026-09-25T22:49:52+00:00" },
      { paso: "Factura", hecho: true, dato: "INV248691", fecha: null },
      { paso: "Solicitud", hecho: true, dato: "#R1350", fecha: "2026-09-28T20:58:02+00:00" },
      { paso: "Paquete recibido", hecho: true, dato: "DELIVERED", fecha: null },
      { paso: "Nota crédito", hecho: true, dato: "CM13671", fecha: "2026-10-31" },
      { paso: "Resolución", hecho: false, dato: null, fecha: null },
    ],
    prendas: [{ nombre: "ZHART SHORT WOMEN BLACK", motivo: "Cambio de talla, pedí la equivocada", comentario: "La talla no es la correcta", precio_pagado: 318500, nombre_nuevo: null }],
    url_reverso: "https://devoluciones.example/t/1350",
  },
  { ticket_id: "t2", ticket: "#R1400", bandeja: "por_atender", clase: "Garantía", dias_abierto: 10, proxima_accion: "Generar nota crédito", cliente_nombre: "Ana Gómez", pedido_original: "1270000", linea_tiempo: [], prendas: [] },
  { ticket_id: "t3", ticket: "#R1401", bandeja: "esperando", clase: "Otro", dias_abierto: 40, proxima_accion: "Esperando paquete", cliente_nombre: "Luis Mora", pedido_original: "1270001", linea_tiempo: [], prendas: [] },
  { ticket_id: "t4", ticket: "#R1250", bandeja: "cerrado", clase: "Talla", dias_abierto: 120, proxima_accion: "Dinero devuelto", cliente_nombre: "Jenny Rueda", pedido_original: "1259237",
    factura_es_mostrador: false, factura_ns_cliente: "JENNY RUEDA", pedido_nuevo: "1287992", pedido_nuevo_shopify_id: 555, reembolso: { valor: 331500, fecha: "2026-09-03T13:58:37+00:00" }, linea_tiempo: [], prendas: [] },
];

const pintar = (ruta = "/ecommerce/cambios-garantias") => render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <MemoryRouter initialEntries={[ruta]}><CambiosGarantiasPage /></MemoryRouter>
  </QueryClientProvider>,
);
const llamadas = (fn: string) => mocks.rpc.mock.calls.filter((c) => c[0] === fn);
const dias = (p: { p_desde: string; p_hasta: string }) => (new Date(p.p_hasta).getTime() - new Date(p.p_desde).getTime()) / 864e5;

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  mocks.rpc.mockReset().mockImplementation(async (fn: string) => ({ data: fn === "casos_cambios_garantias" ? casos : reporte, error: null }));
  mocks.exportar.mockReset();
});
afterEach(cleanup);

it("abre en Casos, pide los últimos 120 días y muestra Por atender con los contadores", async () => {
  pintar();
  expect(await screen.findByText("Yenis Padilla")).toBeInTheDocument();
  expect(screen.getByRole("tab", { name: "Casos" })).toHaveAttribute("aria-selected", "true");
  expect(llamadas("casos_cambios_garantias")).toHaveLength(1);
  expect(dias(llamadas("casos_cambios_garantias")[0][1])).toBe(120);
  expect(llamadas("reporte_cambios_garantias")).toHaveLength(0);
  expect(screen.getByRole("button", { name: /Por atender\s*2/ })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("button", { name: /Esperando\s*1/ })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Cerrados\s*1/ })).toBeInTheDocument();
  expect(screen.getByText("Pedido #1269741")).toBeInTheDocument();
  expect(screen.getByText("Definir: prenda nueva, saldo a favor o reembolso")).toBeInTheDocument();
  expect(screen.queryByText("Luis Mora")).not.toBeInTheDocument();
});

it("pinta los días en rojo si pasan de 15 y en ámbar si pasan de 7 en Por atender", async () => {
  pintar();
  expect((await screen.findByText("80 días")).className).toContain("text-red-600");
  expect(screen.getByText("10 días").className).toContain("text-amber-600");
  fireEvent.click(screen.getByRole("button", { name: /Esperando/ }));
  expect((await screen.findByText("40 días")).className).not.toContain("text-red-600");
});

it("el buscador encuentra por pedido y actualiza los contadores", async () => {
  pintar();
  await screen.findByText("Yenis Padilla");
  fireEvent.change(screen.getByLabelText("Buscar caso"), { target: { value: "1259237" } });
  await waitFor(() => expect(screen.queryByText("Yenis Padilla")).not.toBeInTheDocument());
  expect(screen.getByRole("button", { name: /Cerrados\s*1/ })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Por atender\s*0/ })).toBeInTheDocument();
});

it("abre el panel del caso con la línea de tiempo, documentos y prendas, sin códigos técnicos", async () => {
  pintar();
  fireEvent.click(await screen.findByText("Yenis Padilla"));
  const panel = await screen.findByRole("dialog");
  expect(within(panel).getByText("Paso actual").closest("li")).toHaveTextContent("Resolución");
  expect(within(panel).getAllByText("Paso actual")).toHaveLength(1);
  expect(within(panel).getByText("Recibido")).toBeInTheDocument();
  expect(within(panel).queryByText(/DELIVERED/)).not.toBeInTheDocument();
  expect(within(panel).getByText("Facturado a CLIENTE MOSTRADOR")).toBeInTheDocument();
  expect(within(panel).getByRole("link", { name: /#1269741/ })).toHaveAttribute("href", "https://admin.shopify.com/store/monasterycouture/orders/18830382301399");
  expect(within(panel).getByText("CM13671 · $ 490.000 · GUAYABAL · Sin aplicar")).toBeInTheDocument();
  expect(within(panel).getByText(/La talla no es la correcta/)).toBeInTheDocument();
  expect(within(panel).getByText("$ 318.500")).toBeInTheDocument();
  expect(within(panel).getByRole("button", { name: "Copiar correo" })).toBeInTheDocument();
  expect(within(panel).getByRole("link", { name: /Ver en Reversso/ })).toHaveAttribute("href", "https://devoluciones.example/t/1350");
});

it("un caso con otro titular muestra a quién se facturó, el pedido nuevo y el reembolso", async () => {
  pintar("/ecommerce/cambios-garantias?bandeja=cerrado&caso=t4");
  const panel = await screen.findByRole("dialog");
  expect(await within(panel).findByText("Facturado a: JENNY RUEDA")).toBeInTheDocument();
  expect(within(panel).getByRole("link", { name: /#1287992/ })).toHaveAttribute("href", "https://admin.shopify.com/store/monasterycouture/orders/555");
  expect(within(panel).getByText("$ 331.500 · 03/09/2026")).toBeInTheDocument();
});

it("muestra el error real de la función de casos", async () => {
  mocks.rpc.mockResolvedValue({ data: null, error: { message: "permission denied for function" } });
  pintar();
  expect(await screen.findByRole("alert")).toHaveTextContent("permission denied for function");
});

it("Análisis pide los últimos 90 días y muestra las cuatro tasas con su dato absoluto", async () => {
  pintar();
  await screen.findByText("Yenis Padilla");
  fireEvent.click(screen.getByRole("tab", { name: "Análisis" }));
  expect(await screen.findByText("1,85%")).toBeInTheDocument();
  const [, params] = llamadas("reporte_cambios_garantias")[0];
  expect(params.p_categoria).toBeNull();
  expect(dias(params)).toBe(90);
  expect(screen.getByText("678 prendas de 36.591 vendidas online")).toBeInTheDocument();
  expect(screen.getByText("1,02%")).toBeInTheDocument();
  expect(screen.getByText("374 prendas")).toBeInTheDocument();
  expect(screen.getByText("0,1%")).toBeInTheDocument();
  expect(screen.getByText("37 uds · $ 8.550.100 COP devueltos")).toBeInTheDocument();
  expect(screen.getByText("0,15%")).toBeInTheDocument();
  expect(screen.getByText("55 prendas")).toBeInTheDocument();
  expect(screen.getByText(/La tasa del mes compara solicitudes del mes contra ventas del mismo mes/)).toBeInTheDocument();
});

it("vuelve a llamar el análisis al cambiar el rango", async () => {
  pintar("/ecommerce/cambios-garantias?tab=analisis");
  await screen.findByText("1,85%");
  fireEvent.click(screen.getByRole("button", { name: "Desde junio 2026" }));
  await waitFor(() => expect(llamadas("reporte_cambios_garantias")).toHaveLength(2));
  expect(llamadas("reporte_cambios_garantias")[1][1].p_desde).toBe("2026-06-01");
});

it("referencias: colores del %, 20 filas con Ver más y la pestaña Más garantías", async () => {
  pintar("/ecommerce/cambios-garantias?tab=analisis");
  expect((await screen.findByText("38,6%")).className).toContain("text-red-600");
  expect(screen.getByText("9%").className).toContain("text-amber-600");
  expect(screen.getAllByRole("button", { name: /^RELLENO/ })).toHaveLength(18);
  fireEvent.click(screen.getByRole("button", { name: "Ver más" }));
  expect(screen.getAllByRole("button", { name: /^RELLENO/ })).toHaveLength(25);
  fireEvent.click(screen.getByRole("tab", { name: "Más garantías" }));
  await waitFor(() => expect(screen.queryByText("38,6%")).not.toBeInTheDocument());
  expect(screen.getByRole("button", { name: "CAMISA BLANCA" })).toBeInTheDocument();
});

it("abre los comentarios de clientes de una referencia", async () => {
  pintar("/ecommerce/cambios-garantias?tab=analisis");
  fireEvent.click(await screen.findByRole("button", { name: "SANDALIA NEGRA" }));
  const panel = await screen.findByRole("dialog");
  expect(within(panel).getByText(/Me quedó pequeña/)).toBeInTheDocument();
  expect(within(panel).getByText("SANDALIA NEGRA 38")).toBeInTheDocument();
  expect(within(panel).getByText("17/12/2026")).toBeInTheDocument();
  expect(within(panel).queryByText("CAMISA BLANCA M")).not.toBeInTheDocument();
});

it("exporta a Excel el detalle completo", async () => {
  pintar("/ecommerce/cambios-garantias?tab=analisis");
  await screen.findByText("1,85%");
  fireEvent.click(screen.getByRole("button", { name: /Exportar a Excel/ }));
  const [filas] = mocks.exportar.mock.calls[0];
  expect(filas).toHaveLength(2);
  expect(filas.map((f: { Ticket: string }) => f.Ticket)).toEqual(["#R1874", "#R1800"]);
});
