import React from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ invoke: vi.fn(), success: vi.fn(), error: vi.fn() }));
vi.mock("@/hooks/useUserRole", () => ({ useUserRole: () => ({ role: "admin" }) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { functions: { invoke: mocks.invoke } } }));
vi.mock("sonner", () => ({ toast: { success: mocks.success, error: mocks.error } }));

import { GestionarCambio } from "@/components/ecommerce/cambios/GestionarCambio";
import { origenTallaAplicado } from "@/lib/gestionar-cambio";

const sugerencia = {
  devuelta: {
    sku: "300031035068240", nombre: "CAMISA NEGRA", pagado: 100000,
    motivo: "Cambio de talla, pedí la equivocada", comentario_cliente: "CAMBIAR POR TALLA M POR FAVOR",
  },
  talla_en_comentario: "M",
  sugerida: "300031035068238",
  opciones: [
    { sku: "300031035068238", talla: "M", precio: 120000, disponible: 39 },
    { sku: "300031035068239", talla: "L", precio: 120000, disponible: 0 },
  ],
};
const aplicado = {
  sku_devuelta: "300031035068240", sku_nuevo: "300031035068238", talla: "M",
  motivo: "Cambio de talla, pedí la equivocada", comentario_cliente: "CAMBIAR POR TALLA M POR FAVOR", talla_en_comentario: "M",
};
const base = {
  ok: true, cliente: "Ana", credito: 100000, total_nuevo: 120000, diferencia: 20000,
  saldo_sugerido: 100000, requiere_opcion: false, puede_crear_draft: true, puede_dar_saldo: true,
  prendas: [{ devuelta: sugerencia.devuelta, nueva: { sku: "300031035068238", nombre: "CAMISA NEGRA M", precio: 120000, disponible: 39 } }],
  pago_original: [], errores: [], avisos: [], gestiones: [],
};
const conSugerencia = { ...base, cambios_talla_sugeridos: [sugerencia], cambios_talla_aplicados: [] };
const conAplicado = { ...base, cambios_talla_sugeridos: [sugerencia], cambios_talla_aplicados: [aplicado] };

function pintar() {
  return render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })}>
    <GestionarCambio ticketId="ticket-talla" cliente="Ana" />
  </QueryClientProvider>);
}

beforeEach(() => {
  mocks.invoke.mockReset().mockResolvedValue({ data: conSugerencia, error: null });
  mocks.success.mockReset();
  mocks.error.mockReset();
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  Object.defineProperty(Element.prototype, "scrollIntoView", { value: vi.fn(), configurable: true });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it("presenta motivo y comentario, preselecciona la sugerida y deshabilita la talla agotada", async () => {
  pintar();
  const encabezado = await screen.findByRole("heading", { name: "El cliente indicó cambio de talla" });
  expect(encabezado).toBeInTheDocument();
  expect(within(encabezado.parentElement!).getByText("CAMISA NEGRA", { exact: true })).toBeInTheDocument();
  expect(screen.getByText("Motivo: Cambio de talla, pedí la equivocada")).toBeInTheDocument();
  expect(screen.getByText("“CAMBIAR POR TALLA M POR FAVOR”")).toBeInTheDocument();
  const selector = screen.getByRole("combobox", { name: "Nueva talla para CAMISA NEGRA" });
  expect(selector).toHaveTextContent("M · 39 disp.");
  fireEvent.click(selector);
  expect(await screen.findByRole("option", { name: "L · agotada" })).toHaveAttribute("aria-disabled", "true");
  fireEvent.keyDown(screen.getByRole("listbox"), { key: "Escape" });
  expect(screen.getByRole("button", { name: "Validar talla" })).toBeEnabled();
  expect(screen.getByRole("button", { name: "Dar saldo a favor" })).toBeInTheDocument();
});

it("sin sugerida inicia vacío y habilita validar solo después de elegir", async () => {
  mocks.invoke.mockResolvedValue({ data: { ...conSugerencia, cambios_talla_sugeridos: [{ ...sugerencia, sugerida: null }] }, error: null });
  pintar();
  const selector = await screen.findByRole("combobox", { name: "Nueva talla para CAMISA NEGRA" });
  expect(selector).toHaveTextContent("Selecciona una talla");
  expect(screen.getByRole("button", { name: "Validar talla" })).toBeDisabled();
  fireEvent.click(selector);
  fireEvent.click(await screen.findByRole("option", { name: "M · 39 disp." }));
  expect(screen.getByRole("button", { name: "Validar talla" })).toBeEnabled();
});

it("valida con cambios_talla, muestra la etiqueta y Cambiar vuelve a preparar sin esa validación", async () => {
  mocks.invoke.mockImplementation(async (_name, { body }) => ({
    data: body.modo === "preparar" && body.cambios_talla?.length ? conAplicado : conSugerencia,
    error: null,
  }));
  pintar();
  fireEvent.click(await screen.findByRole("button", { name: "Validar talla" }));
  expect(await screen.findByText("Talla validada: M (según comentario del cliente)")).toBeInTheDocument();
  expect(mocks.invoke).toHaveBeenCalledWith("cambio-gestionar", { body: {
    modo: "preparar", ticket_id: "ticket-talla",
    cambios_talla: [{ sku_devuelta: "300031035068240", sku_nuevo: "300031035068238" }],
  } });
  expect(screen.queryByRole("heading", { name: "El cliente indicó cambio de talla" })).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Cambiar" }));
  expect(await screen.findByRole("heading", { name: "El cliente indicó cambio de talla" })).toBeInTheDocument();
  expect(mocks.invoke).toHaveBeenLastCalledWith("cambio-gestionar", { body: { modo: "preparar", ticket_id: "ticket-talla", cambios_talla: [] } });
  expect(origenTallaAplicado(aplicado)).toBe("según comentario del cliente");
  expect(origenTallaAplicado({ ...aplicado, talla_en_comentario: "L" })).toBe("elegida por el asesor");
  expect(origenTallaAplicado({ ...aplicado, talla_en_comentario: null })).toBe("elegida por el asesor");
});

it("el pedido completo conserva una talla que ya venía aplicada", async () => {
  const creado = { ok: true, mensaje: "Pedido creado", draft: { nombre: "#D1", url: "https://example.com/d1" } };
  mocks.invoke.mockImplementation(async (_name, { body }) => ({ data: body.modo === "crear_draft" ? creado : conAplicado, error: null }));
  pintar();
  expect(await screen.findByText("Talla validada: M (según comentario del cliente)")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Crear pedido de cambio" }));
  fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Confirmar pedido de cambio" }));
  expect(await screen.findByText("Pedido creado")).toBeInTheDocument();
  expect(mocks.invoke).toHaveBeenCalledWith("cambio-gestionar", { body: {
    modo: "crear_draft", ticket_id: "ticket-talla", opcion: "cliente_paga", descuento_valor: 0,
    cambios_talla: [{ sku_devuelta: "300031035068240", sku_nuevo: "300031035068238" }],
  } });
});

it("el pedido parcial también envía las tallas validadas", async () => {
  const parcial = { ...conAplicado, puede_crear_draft: false, puede_crear_parcial: true, prendas_disponibles: 1 };
  const creado = { ok: true, mensaje: "Pedido parcial creado", draft: { nombre: "#D2" } };
  mocks.invoke.mockImplementation(async (_name, { body }) => ({ data: body.modo === "crear_draft" ? creado : parcial, error: null }));
  pintar();
  fireEvent.click(await screen.findByRole("button", { name: "Crear pedido con lo disponible" }));
  fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Crear pedido con lo disponible" }));
  expect(await screen.findByText("Pedido parcial creado")).toBeInTheDocument();
  expect(mocks.invoke).toHaveBeenCalledWith("cambio-gestionar", { body: {
    modo: "crear_draft", ticket_id: "ticket-talla", parcial: true,
    cambios_talla: [{ sku_devuelta: "300031035068240", sku_nuevo: "300031035068238" }],
  } });
});
