import React from "react";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), invoke: vi.fn(), historial: vi.fn(), eq: vi.fn(), role: "finanzas", toast: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  rpc: mocks.rpc, functions: { invoke: (name: string, options: unknown) => name === "cambio-gestionar"
    ? Promise.resolve({ data: { ok: true, prendas: [], gestiones: [] }, error: null })
    : mocks.invoke(name, options) },
  from: (t: string) => ({ select: () => ({ eq: (c: string, v: string) => { mocks.eq(t, c, v); return { order: mocks.historial }; } }) }),
} }));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ session: { user: { id: "u1", email: "ana@monastery.co" } }, loading: false }) }));
vi.mock("@/hooks/useUserRole", () => ({ useUserRole: () => ({ role: mocks.role, isAdmin: mocks.role === "admin", loading: false }) }));
vi.mock("sonner", () => ({ toast: { success: mocks.toast, error: vi.fn() } }));
import { CasosTab } from "@/components/ecommerce/cambios/CasosTab";
import { bodegaHistorial, puedeConfirmar, puedeGenerarNotaCredito } from "@/lib/nota-credito-reverso";

const caso = (ticket_id: string, proxima_accion: string) => ({
  ticket_id, ticket: "#R1400", bandeja: "por_atender", clase: "Garantía", dias_abierto: 10, proxima_accion,
  cliente_nombre: "Ana Gómez", pedido_original: "1270000", linea_tiempo: [], prendas: [],
});
const casos = [caso("t1", "Generar nota crédito"), caso("t2", "Falta nota crédito: el reemplazo ya se creó"), caso("t3", "Esperando paquete")];
const vista = {
  ok: true, ticket: "#R1400", pedido: "1270000", factura: { numero: "INV248691", cliente: "ANA GOMEZ", mostrador: false },
  notas: [
    { tipo: "Garantía", bodega: "REV CALIDAD", mueve_inventario: false, total_con_iva: 318500, lineas: [{ nombre: "ZHART SHORT BLACK", motivo: "Defecto", con_iva: 318500 }] },
    { tipo: "Cambio de talla", bodega: "GUAYABAL", mueve_inventario: true, total_con_iva: 100000, lineas: [{ nombre: "CAMISA BLANCA M", motivo: "Talla", con_iva: 100000 }] },
  ],
  avisos: ["La factura tiene un descuento"], errores: [],
};

const pintar = (id = "t1") => render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <MemoryRouter initialEntries={[`/ecommerce/cambios-garantias?caso=${id}`]}><CasosTab /></MemoryRouter>
  </QueryClientProvider>,
);
const abrirModal = async (id = "t1") => {
  pintar(id);
  fireEvent.click(await screen.findByRole("button", { name: "Generar nota crédito" }));
  return screen.findByRole("dialog", { name: "Revisar nota crédito" });
};

beforeEach(() => {
  mocks.role = "finanzas";
  mocks.rpc.mockReset().mockResolvedValue({ data: casos, error: null });
  mocks.invoke.mockReset().mockResolvedValue({ data: vista, error: null });
  mocks.historial.mockReset().mockResolvedValue({ data: [], error: null });
  mocks.eq.mockReset();
  mocks.toast.mockReset();
});
afterEach(cleanup);

describe("reglas", () => {
  it("el botón solo aplica a las dos próximas acciones y a admin, finanzas o personal shopper", () => {
    for (const r of ["admin", "finanzas", "personal_shopper"]) {
      expect(puedeGenerarNotaCredito(r, "Generar nota crédito")).toBe(true);
      expect(puedeGenerarNotaCredito(r, "Falta nota crédito: el reemplazo ya se creó")).toBe(true);
      expect(puedeGenerarNotaCredito(r, "Esperando paquete")).toBe(false);
    }
    expect(puedeGenerarNotaCredito("tienda", "Generar nota crédito")).toBe(false);
    expect(puedeGenerarNotaCredito(undefined, "Generar nota crédito")).toBe(false);
  });
  it("confirmar exige casilla, sin errores y ok distinto de false", () => {
    expect(puedeConfirmar(vista, true)).toBe(true);
    expect(puedeConfirmar(vista, false)).toBe(false);
    expect(puedeConfirmar({ ...vista, errores: ["Sin factura"] }, true)).toBe(false);
    expect(puedeConfirmar({ ...vista, ok: false }, true)).toBe(false);
  });
  it("traduce la bodega del historial", () => {
    expect(bodegaHistorial("18")).toBe("REV CALIDAD");
    expect(bodegaHistorial("7")).toBe("GUAYABAL");
    expect(bodegaHistorial("ajuste")).toBe("Ajuste mayor valor");
  });
});

it("no muestra el botón a otros roles ni en otras próximas acciones", async () => {
  mocks.role = "tienda";
  pintar("t1");
  await screen.findByText("Notas crédito generadas desde Selliq");
  expect(screen.queryByRole("button", { name: "Generar nota crédito" })).not.toBeInTheDocument();
  cleanup();
  mocks.role = "personal_shopper";
  pintar("t3");
  await screen.findByText("Notas crédito generadas desde Selliq");
  expect(screen.queryByRole("button", { name: "Generar nota crédito" })).not.toBeInTheDocument();
  cleanup();
  pintar("t2");
  expect(await screen.findByRole("button", { name: "Generar nota crédito" })).toBeInTheDocument();
});

it("la vista previa llama en modo prueba y muestra encabezado, tarjetas, orden y avisos", async () => {
  const modal = await abrirModal();
  expect(mocks.invoke).toHaveBeenCalledWith("nota-credito-reverso", { body: { ticket_id: "t1", modo: "prueba" } });
  expect(within(modal).getByText("Ticket #R1400 · Pedido #1270000 · Factura INV248691")).toBeInTheDocument();
  expect(within(modal).getByText("ANA GOMEZ")).toBeInTheDocument();
  expect(within(modal).getByText("Se crearán 2 notas crédito, en este orden.")).toBeInTheDocument();
  const [n1, n2] = within(modal).getAllByTestId("nota-credito");
  expect(within(n1).getByRole("heading", { name: "Garantía" })).toBeInTheDocument();
  expect(within(n1).getByText("REV CALIDAD").className).toContain("text-red-800");
  expect(within(n1).getByText("No mueve inventario")).toBeInTheDocument();
  expect(within(n1).getAllByText("$ 318.500")).toHaveLength(2);
  expect(within(n2).getByText("GUAYABAL").className).toContain("text-blue-800");
  expect(within(n2).getByText("Entra a inventario")).toBeInTheDocument();
  expect(within(modal).getByTestId("nc-avisos")).toHaveTextContent("La factura tiene un descuento");
  expect(within(modal).getByRole("button", { name: "Crear en NetSuite" })).toBeDisabled();
});

it("factura de mostrador muestra CLIENTE MOSTRADOR y los errores bloquean la confirmación", async () => {
  mocks.invoke.mockResolvedValue({ data: { ...vista, ok: false, factura: { numero: "INV1", cliente: "X 222", mostrador: true }, errores: ["La prenda no está en la factura"] }, error: null });
  const modal = await abrirModal();
  expect(within(modal).getByText("CLIENTE MOSTRADOR")).toBeInTheDocument();
  expect(within(modal).getByTestId("nc-errores")).toHaveTextContent("La prenda no está en la factura");
  fireEvent.click(within(modal).getByRole("checkbox"));
  expect(within(modal).getByRole("button", { name: "Crear en NetSuite" })).toBeDisabled();
  expect(mocks.invoke).toHaveBeenCalledTimes(1);
});

it("con la casilla crea en modo real una sola vez, avisa los números, cierra y refresca los casos", async () => {
  const modal = await abrirModal();
  let resolver!: (v: unknown) => void;
  mocks.invoke.mockImplementationOnce(() => new Promise((r) => { resolver = r; }));
  fireEvent.click(within(modal).getByRole("checkbox"));
  const crear = within(modal).getByRole("button", { name: "Crear en NetSuite" });
  expect(crear).toBeEnabled();
  fireEvent.click(crear);
  fireEvent.click(crear);
  const ocupado = await within(modal).findByRole("button", { name: "Creando en NetSuite…" });
  expect(ocupado).toBeDisabled();
  fireEvent.click(ocupado);
  expect(mocks.invoke).toHaveBeenCalledTimes(2);
  expect(mocks.invoke).toHaveBeenLastCalledWith("nota-credito-reverso", { body: { ticket_id: "t1", modo: "real" } });
  resolver({ data: { ok: true, notas: [{ nc_ns_numero: "CM100" }, { nc_ns_numero: "CM101" }] }, error: null });
  await waitFor(() => expect(screen.queryByRole("dialog", { name: "Revisar nota crédito" })).not.toBeInTheDocument());
  expect(mocks.toast).toHaveBeenCalledWith("Nota crédito creada en NetSuite: CM100, CM101");
  await waitFor(() => expect(mocks.rpc).toHaveBeenCalledTimes(2));
});

it("si falla muestra el error sin cerrar y advierte cuando se creó parcialmente", async () => {
  const modal = await abrirModal();
  mocks.invoke.mockResolvedValueOnce({ data: { ok: false, error: "NetSuite rechazó la segunda nota", notas: [{ tipo: "Garantía", nc_ns_numero: "CM100" }, { tipo: "Cambio de talla", nc_ns_numero: null }] }, error: null });
  fireEvent.click(within(modal).getByRole("checkbox"));
  fireEvent.click(within(modal).getByRole("button", { name: "Crear en NetSuite" }));
  const fallo = await within(modal).findByTestId("nc-fallo");
  expect(fallo).toHaveTextContent("NetSuite rechazó la segunda nota");
  expect(fallo).toHaveTextContent("Garantía: CM100 creada");
  expect(fallo).toHaveTextContent("Se creó parcialmente; avisa a finanzas antes de reintentar");
  expect(screen.getByRole("dialog", { name: "Revisar nota crédito" })).toBeInTheDocument();
  expect(within(modal).getByRole("button", { name: "Crear en NetSuite" })).toBeDisabled();
});

it("un error HTTP de la función conserva el mensaje del cuerpo", async () => {
  const modal = await abrirModal();
  mocks.invoke.mockResolvedValueOnce({ data: null, error: { message: "Edge Function returned a non-2xx status code", context: { json: async () => ({ ok: false, error: "Período contable cerrado" }) } } });
  fireEvent.click(within(modal).getByRole("checkbox"));
  fireEvent.click(within(modal).getByRole("button", { name: "Crear en NetSuite" }));
  const fallo = await within(modal).findByTestId("nc-fallo");
  expect(fallo).toHaveTextContent("Período contable cerrado");
  expect(fallo).not.toHaveTextContent("Se creó parcialmente");
});

it("el historial lee reverso_nc_creadas del ticket y muestra bodega, número, valor, estado, quién, fecha y el error", async () => {
  mocks.historial.mockResolvedValue({ error: null, data: [
    { id: 2, ticket_id: "t1", ubicacion_ns: "18", estado: "creada", nc_ns_numero: "CM100", valor: 318500, error: null, creado_por_email: "ana@monastery.co", creado_en: "2026-12-17T15:00:00+00:00" },
    { id: 1, ticket_id: "t1", ubicacion_ns: "ajuste", estado: "error", nc_ns_numero: null, valor: 5000, error: "Cliente inactivo", creado_por_email: "ana@monastery.co", creado_en: "2026-12-16T15:00:00+00:00" },
  ] });
  pintar("t1");
  const titulo = await screen.findByText("Notas crédito generadas desde Selliq");
  const seccion = titulo.closest("section")!;
  expect(await within(seccion).findByText("CM100")).toBeInTheDocument();
  expect(mocks.eq).toHaveBeenCalledWith("reverso_nc_creadas", "ticket_id", "t1");
  expect(within(seccion).getByText("REV CALIDAD")).toBeInTheDocument();
  expect(within(seccion).getByText("$ 318.500 · ana@monastery.co · 17/12/2026")).toBeInTheDocument();
  expect(within(seccion).getByText("Creada")).toBeInTheDocument();
  expect(within(seccion).getByText("Ajuste mayor valor")).toBeInTheDocument();
  expect(within(seccion).getByText("Error")).toBeInTheDocument();
  expect(within(seccion).getByText("Cliente inactivo")).toBeInTheDocument();
  const doc = screen.getByText("Documentos").closest("section")!;
  expect(doc.compareDocumentPosition(seccion) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});
