import React from "react";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), role: "admin", success: vi.fn(), error: vi.fn(), exportar: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: mocks.rpc } }));
vi.mock("@/hooks/useUserRole", () => ({ useUserRole: () => ({ role: mocks.role, isAdmin: mocks.role === "admin", loading: false }) }));
vi.mock("sonner", () => ({ toast: { success: mocks.success, error: mocks.error } }));
vi.mock("@/lib/xls-export", () => ({ exportToXLS: mocks.exportar }));
import { EntregasTab } from "@/components/ecommerce/cambios/EntregasTab";
import { RegistroGarantiasTab } from "@/components/ecommerce/cambios/RegistroGarantiasTab";
import { ESTADOS_CALIDAD, agruparPorBodega, cuerpoRecepcion, puedeConfirmarRecepcion, rolPuedeRecibirEntrega } from "@/lib/entregas-bodega";
import { COLUMNAS_REGISTRO, filasExcelRegistro, filtrarRegistro } from "@/lib/registro-garantias";

const prendas = [
  { producto_id: "p1", caso: "#R1", cliente: "Ana", sku: "SKU1", nombre: "Camisa", nota_credito: "CM1", bodega: "GUAYABAL", bodega_ns_id: "7", garantia: false },
  { producto_id: "p2", caso: "#R2", cliente: "Luis", sku: "SKU2", nombre: "Short", nota_credito: "CM2", bodega: "GUAYABAL", bodega_ns_id: "7", garantia: false },
  { producto_id: "p3", caso: "#R3", cliente: "Eva", sku: "SKU3", nombre: "Gorra", nota_credito: "CM3", bodega: "REV CALIDAD", bodega_ns_id: "18", garantia: true },
];
const items = [
  { producto_id: "p1", caso: "#R1", cliente: "Ana", sku: "SKU1", nombre: "Camisa", cantidad: 1, nota_credito: "CM1", recibido: null, estado_calidad: null, comentario: null },
  { producto_id: "p2", caso: "#R2", cliente: "Luis", sku: "SKU2", nombre: "Short", cantidad: 1, nota_credito: "CM2", recibido: null, estado_calidad: null, comentario: null },
];
const detalle = { id: 5, lote: "E-0005", bodega: "GUAYABAL", estado: "enviada", creado_en: "2026-12-20T15:00:00Z", creado_por: "ana@monastery.co", recibido_en: null, recibido_por: null, notas: null, total_prendas: 2, items };
const lotes = [
  { id: 5, lote: "E-0005", bodega: "GUAYABAL", estado: "enviada", creado_en: "2026-12-20T15:00:00Z", creado_por: "ana@monastery.co", total_prendas: 2 },
  { id: 4, lote: "E-0004", bodega: "REV CALIDAD", estado: "recibida_con_novedad", creado_en: "2026-12-19T15:00:00Z", creado_por: "ana@monastery.co", recibido_en: "2026-12-19T18:00:00Z", recibido_por: "cal@monastery.co", total_prendas: 1 },
];
let respuestas: Record<string, unknown>;
const llamadas = (fn: string) => mocks.rpc.mock.calls.filter((c) => c[0] === fn).map((c) => c[1]);
const pintar = (ruta: string, nodo: React.ReactNode) => render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })}>
    <MemoryRouter initialEntries={[ruta]}>{nodo}</MemoryRouter>
  </QueryClientProvider>,
);

beforeEach(() => {
  mocks.role = "admin";
  respuestas = {
    entregas_pendientes: { ok: true, prendas },
    listar_entregas: lotes,
    entrega_detalle: detalle,
    crear_entrega: { ok: true, entregas: [detalle, { ...detalle, id: 6, lote: "E-0006", bodega: "REV CALIDAD", items: [items[0]], total_prendas: 1 }] },
    recibir_entrega: { ok: true, mensaje: "Entrega recibida con 1 prenda(s) que no llegaron", entrega: { ...detalle, estado: "recibida_con_novedad" } },
    registro_garantias: [
      { codigo: "#R10", sku: "SKU9", cantidad: 1, causa: "Costura", fecha_recepcion: "2026-12-05", pedido: "1270001", fecha_aprobacion: "2026-12-06", estado_garantia: "Aprobada",
        cliente: "Ana Gómez", pedido_final: "1280000", fecha_solucion: "2026-12-10", responsable_ps: "ana", nota_credito: "CM9", observaciones: "Ok", estado_calidad: "OUTLET", responsable_calidad: "cal" },
      { codigo: "#R11", sku: "SKU8", cantidad: 2, causa: "Botón", fecha_recepcion: null, pedido: "1270002", cliente: "Luis Mora" },
    ],
  };
  mocks.rpc.mockReset().mockImplementation(async (fn: string) => ({ data: respuestas[fn], error: null }));
  mocks.success.mockReset(); mocks.error.mockReset(); mocks.exportar.mockReset();
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  vi.stubGlobal("print", vi.fn());
  Object.defineProperty(Element.prototype, "scrollIntoView", { value: vi.fn(), configurable: true });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it("reglas de entregas: bodegas, roles y recepción con estado de calidad obligatorio", () => {
  expect(agruparPorBodega(prendas).map((g) => [g.bodega, g.prendas.length])).toEqual([["GUAYABAL", 2], ["REV CALIDAD", 1]]);
  for (const r of ["admin", "calidad", "personal_shopper"]) expect(rolPuedeRecibirEntrega(r)).toBe(true);
  for (const r of ["finanzas", "gerencia", undefined]) expect(rolPuedeRecibirEntrega(r)).toBe(false);
  expect([...ESTADOS_CALIDAD]).toEqual(["PRIMERA", "OUTLET", "TIPO B", "TIPO C", "DONACION", "SE REPARA", "SE RECHAZA"]);
  const marcas = { p1: { recibido: true, estado_calidad: "", comentario: "" }, p2: { recibido: false, estado_calidad: "", comentario: " no vino " } };
  expect(puedeConfirmarRecepcion(items, marcas)).toBe(false);
  expect(puedeConfirmarRecepcion(items, { p1: marcas.p1 })).toBe(false);
  marcas.p1.estado_calidad = "PRIMERA";
  expect(puedeConfirmarRecepcion(items, marcas)).toBe(true);
  expect(cuerpoRecepcion(5, items, marcas, " ")).toEqual({ p_entrega_id: 5, p_notas: null, p_items: [
    { producto_id: "p1", recibido: true, estado_calidad: "PRIMERA", comentario: "" },
    { producto_id: "p2", recibido: false, estado_calidad: null, comentario: "no vino" },
  ] });
});

it("selecciona por bodega, cuenta, genera la entrega con los productos elegidos y abre las actas", async () => {
  pintar("/x?tab=entregas", <EntregasTab />);
  const guayabal = within(await screen.findByTestId("bodega-GUAYABAL"));
  const generar = () => screen.getByRole("button", { name: /^Generar entrega/ }) as HTMLButtonElement;
  expect(generar().disabled).toBe(true);
  fireEvent.click(guayabal.getByRole("checkbox", { name: "Seleccionar todo GUAYABAL" }));
  expect(screen.getByText("2 de 3 prendas seleccionadas")).toBeInTheDocument();
  fireEvent.click(within(screen.getByTestId("bodega-REV CALIDAD")).getByRole("checkbox", { name: "Seleccionar #R3 SKU3" }));
  expect(generar()).toHaveTextContent("Generar entrega (3 prendas)");
  fireEvent.click(guayabal.getByRole("checkbox", { name: "Seleccionar #R2 SKU2" }));
  expect(generar()).toHaveTextContent("Generar entrega (2 prendas)");
  expect(llamadas("crear_entrega")).toEqual([]);

  fireEvent.click(generar());
  const acta = within(await screen.findByRole("dialog", { name: "Actas de entrega (2 lotes)" }));
  expect(llamadas("crear_entrega")).toEqual([{ p_productos: ["p1", "p3"], p_notas: null }]);
  expect(acta.getAllByText("ACTA DE ENTREGA A BODEGA")).toHaveLength(2);
  for (const t of ["E-0005", "E-0006", "Entrega", "Recibe (bodega/calidad)", "Generado en Selliq", "Total de prendas: 2"]) expect(acta.getAllByText(t).length).toBeGreaterThan(0);
  expect(acta.getAllByRole("columnheader").slice(0, 7).map((c) => c.textContent)).toEqual(["#", "Caso", "Cliente", "SKU", "Prenda", "Cant.", "Nota crédito"]);
  fireEvent.click(acta.getByRole("button", { name: "Imprimir acta" }));
  expect(window.print).toHaveBeenCalledTimes(1);
  expect(document.querySelectorAll("body > .acta-impresion .acta-pagina")).toHaveLength(2);
  await waitFor(() => expect(llamadas("entregas_pendientes")).toHaveLength(2));
});

it("crear_entrega con ok=false muestra el mensaje y no abre actas", async () => {
  respuestas.crear_entrega = { ok: false, mensaje: "Hay prendas que no están listas o ya se entregaron. Actualiza la lista." };
  pintar("/x", <EntregasTab />);
  fireEvent.click(within(await screen.findByTestId("bodega-GUAYABAL")).getByRole("checkbox", { name: "Seleccionar #R1 SKU1" }));
  fireEvent.click(screen.getByRole("button", { name: "Generar entrega (1 prenda)" }));
  await waitFor(() => expect(mocks.error).toHaveBeenCalledWith("Hay prendas que no están listas o ya se entregaron. Actualiza la lista."));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

it("lista los lotes con su insignia, filtra por estado y recibe un lote enviado", async () => {
  pintar("/x?estado_lote=enviada&lote=5", <EntregasTab />);
  await waitFor(() => expect(llamadas("listar_entregas")).toEqual([{ p_estado: "enviada" }]));
  expect((await screen.findByText("Recibida con novedad")).className).toContain("amber");
  const panel = within(await screen.findByRole("dialog"));
  await panel.findByText("Lote E-0005");
  expect(llamadas("entrega_detalle")).toEqual([{ p_entrega_id: 5 }]);
  const confirmar = panel.getByRole("button", { name: "Confirmar recepción" }) as HTMLButtonElement;
  expect(confirmar.disabled).toBe(true);
  fireEvent.click(within(panel.getByRole("group", { name: "¿Llegó? SKU1" })).getByRole("button", { name: "Sí" }));
  fireEvent.click(within(panel.getByRole("group", { name: "¿Llegó? SKU2" })).getByRole("button", { name: "No" }));
  expect(confirmar.disabled).toBe(true);
  fireEvent.click(panel.getByRole("combobox", { name: "Estado de calidad SKU1" }));
  fireEvent.click(await screen.findByRole("option", { name: "TIPO B" }));
  fireEvent.change(panel.getByLabelText("Comentario SKU2"), { target: { value: "No venía en la caja" } });
  await waitFor(() => expect(confirmar.disabled).toBe(false));
  fireEvent.click(confirmar);
  await waitFor(() => expect(mocks.success).toHaveBeenCalledWith("Entrega recibida con 1 prenda(s) que no llegaron"));
  expect(llamadas("recibir_entrega")).toEqual([{ p_entrega_id: 5, p_notas: null, p_items: [
    { producto_id: "p1", recibido: true, estado_calidad: "TIPO B", comentario: "" },
    { producto_id: "p2", recibido: false, estado_calidad: null, comentario: "No venía en la caja" },
  ] }]);
});

it("finanzas ve el lote enviado pero no puede recibirlo; Imprimir acta imprime", async () => {
  mocks.role = "finanzas";
  pintar("/x?lote=5", <EntregasTab />);
  const panel = within(await screen.findByRole("dialog"));
  await panel.findByText("Lote E-0005");
  expect(panel.queryByRole("button", { name: "Confirmar recepción" })).not.toBeInTheDocument();
  expect(panel.queryByRole("button", { name: "Sí" })).not.toBeInTheDocument();
  fireEvent.click(panel.getByRole("button", { name: "Imprimir acta" }));
  await waitFor(() => expect(window.print).toHaveBeenCalledTimes(1));
});

it("registro de garantías: últimos 30 días, búsqueda y Excel con los encabezados exactos", async () => {
  expect(COLUMNAS_REGISTRO.map((c) => c.encabezado)).toEqual([
    "CODIGO", "SKU (CALIDAD)", "CANTIDAD (CALIDAD)", "CAUSA DE GARANTIA (CALIDAD)", "FECHA (Recepción del pedido)(CALIDAD)", "# PEDIDO", "FECHA Aprobación (CALIDAD)",
    "ESTADO DE GARANTIA(CALIDAD)", "CLIENTE (CALIDAD)", "# PEDIDO FINAL (Personal Shopper)", "FECHA Solución (Personal Shopper)", "RESPONSABLE (Personal Shopper)",
    "NOTA CRÉDITO (Personal Shopper)", "OBSERVACIONES Y SEGUIMIENTO (CALIDAD)", "ESTADO (CALIDAD)", "RESPONSABLE (CALIDAD)",
  ]);
  const filas = respuestas.registro_garantias as Record<string, unknown>[];
  expect(Object.keys(filasExcelRegistro(filas)[1])).toEqual(COLUMNAS_REGISTRO.map((c) => c.encabezado));
  expect(filasExcelRegistro(filas)[0]["FECHA (Recepción del pedido)(CALIDAD)"]).toBe("05/12/2026");
  expect(filtrarRegistro(filas, "gomez")).toHaveLength(1);

  pintar("/x?tab=garantias", <RegistroGarantiasTab />);
  expect(await screen.findByText("Ana Gómez")).toBeInTheDocument();
  const [{ p_desde, p_hasta }] = llamadas("registro_garantias") as { p_desde: string; p_hasta: string }[];
  expect(Math.round((Date.parse(p_hasta) - Date.parse(p_desde)) / 86_400_000)).toBe(30);
  fireEvent.change(screen.getByLabelText("Buscar en el registro"), { target: { value: "luis" } });
  await waitFor(() => expect(screen.queryByText("Ana Gómez")).not.toBeInTheDocument());
  fireEvent.click(screen.getByRole("button", { name: "Descargar Excel" }));
  expect(mocks.exportar).toHaveBeenCalledTimes(1);
  const [exportadas, nombre] = mocks.exportar.mock.calls[0];
  expect(exportadas).toHaveLength(1);
  expect(exportadas[0]["CLIENTE (CALIDAD)"]).toBe("Luis Mora");
  expect(nombre).toBe(`registro_garantias_${p_desde}_${p_hasta}`);
});
