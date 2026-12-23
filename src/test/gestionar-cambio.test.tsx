import React from "react";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ role: "admin", invoke: vi.fn(), success: vi.fn(), error: vi.fn() }));
vi.mock("@/hooks/useUserRole", () => ({ useUserRole: () => ({ role: mocks.role }) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { functions: { invoke: mocks.invoke } } }));
vi.mock("sonner", () => ({ toast: { success: mocks.success, error: mocks.error } }));
import { GestionarCambio } from "@/components/ecommerce/cambios/GestionarCambio";
import { descuentoValido, excedenteCambio, resumenPedido, rolPuedeGestionarCambio, textoConfirmarParcial } from "@/lib/gestionar-cambio";

const preparar = { ok: true, cliente: "Ana", credito: 100000, total_nuevo: 150000, diferencia: 50000, saldo_sugerido: 100000,
  requiere_opcion: true, puede_crear_draft: true, puede_dar_saldo: true,
  prendas: [{ devuelta: { nombre: "Camisa original", sku: "A", pagado: 100000 }, nueva: { nombre: "Camisa nueva", sku: "B", precio: 150000, disponible: 0 } }],
  pago_original: [{ medio: "Visa", autorizacion: "AUT1", valor: 100000 }], errores: ["Sin stock disponible"], avisos: ["Revisar disponibilidad"], gestiones: [] };
const pintar = () => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })}><GestionarCambio ticketId="t1" cliente="Ana" /></QueryClientProvider>);
beforeEach(() => {
  mocks.role = "admin"; mocks.success.mockReset(); mocks.error.mockReset(); mocks.invoke.mockReset().mockResolvedValue({ data: preparar, error: null });
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it("limita la gestión a los cuatro roles indicados", async () => {
  for (const role of ["admin", "finanzas", "personal_shopper", "calidad"]) expect(rolPuedeGestionarCambio(role)).toBe(true);
  for (const role of ["gerencia", "operaciones", undefined]) expect(rolPuedeGestionarCambio(role)).toBe(false);
  mocks.role = "operaciones"; pintar(); expect(screen.queryByText("Gestionar cambio")).toBeNull(); expect(mocks.invoke).not.toHaveBeenCalled();
});
it("Calidad ve pedido completo, pedido parcial, saldo y reenvío de WhatsApp", async () => {
  mocks.role = "calidad";
  pintar();
  expect(await screen.findByRole("button", { name: "Crear pedido de cambio" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Dar saldo a favor" })).toBeInTheDocument();
  cleanup();

  mocks.invoke.mockResolvedValue({ data: { ...preparar, puede_crear_draft: false, puede_crear_parcial: true, prendas_disponibles: 1 }, error: null });
  pintar();
  expect(await screen.findByRole("button", { name: "Crear pedido con lo disponible" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Dar saldo a favor" })).toBeInTheDocument();
  cleanup();

  mocks.invoke.mockResolvedValue({ data: { ...preparar, gestiones: [{ tipo: "saldo", valor: 100000, whatsapp: { estado: "enviado", a: "+57 300 000 0000", error: null } }] }, error: null });
  pintar();
  expect(await screen.findByRole("button", { name: "Reenviar WhatsApp" })).toBeInTheDocument();
});
it("abrir solo prepara, sin crear, y presenta stock, pago y avisos", async () => {
  pintar(); await screen.findByText("Camisa nueva");
  expect(mocks.invoke.mock.calls).toEqual([["cambio-gestionar", { body: { modo: "preparar", ticket_id: "t1" } }]]);
  expect(screen.getByText("Stock en Guayabal: 0 · Sin stock").parentElement?.className).toContain("text-red-700");
  expect(screen.getByText(/Visa · AUT1/)).toBeTruthy(); expect(screen.getByText("Revisar disponibilidad")).toBeTruthy();
});
it("valida el descuento y calcula el excedente para las tres opciones", () => {
  expect(descuentoValido("50001", 50000)).toBe(false); expect(descuentoValido("-1", 50000)).toBe(false); expect(descuentoValido("", 50000)).toBe(false);
  expect(descuentoValido("50000", 50000)).toBe(true); expect(descuentoValido("0", 50000)).toBe(true);
  expect(excedenteCambio(50000, "cliente_paga", 10000)).toBe(50000);
  expect(excedenteCambio(50000, "igualar", 0)).toBe(0);
  expect(excedenteCambio(50000, "descuento", 10000)).toBe(40000);
});
it.each(["cliente_paga", "igualar", "descuento"] as const)("exige confirmación final y envía la opción %s", async (opcion) => {
  pintar(); fireEvent.click(await screen.findByRole("button", { name: "Crear pedido de cambio" }));
  const dialogo = within(screen.getByRole("dialog"));
  fireEvent.click(dialogo.getByLabelText(opcion === "cliente_paga" ? "El cliente paga el excedente" : opcion === "igualar" ? "Igualar el precio por servicio" : "Aplicar descuento"));
  if (opcion === "descuento") {
    fireEvent.change(dialogo.getByLabelText("Valor del descuento"), { target: { value: "50001" } });
    expect((dialogo.getByRole("button", { name: "Continuar" }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(dialogo.getByLabelText("Valor del descuento"), { target: { value: "10000" } });
  }
  fireEvent.click(dialogo.getByRole("button", { name: "Continuar" }));
  expect(mocks.invoke).toHaveBeenCalledTimes(1);
  mocks.invoke.mockImplementation(async (_name, { body }) => ({ data: body.modo === "preparar" ? preparar : { ok: true, mensaje: "Pedido creado", draft: { url: "https://example.com/draft", invoice_url: "https://example.com/pago" }, total_a_pagar: opcion === "igualar" ? 0 : 40000 }, error: null }));
  fireEvent.click(dialogo.getByRole("button", { name: "Confirmar pedido de cambio" }));
  await screen.findByText("Pedido creado");
  expect(mocks.invoke).toHaveBeenCalledWith("cambio-gestionar", { body: { modo: "crear_draft", ticket_id: "t1", opcion, descuento_valor: opcion === "descuento" ? 10000 : 0 } });
  await waitFor(() => expect(mocks.invoke.mock.calls.filter(([, a]) => a.body.modo === "preparar")).toHaveLength(2));
  expect(screen.queryByRole("dialog")).toBeNull(); expect(screen.queryByRole("button", { name: "Crear pedido de cambio" })).toBeNull();
  expect(!!screen.queryByRole("button", { name: "Copiar enlace de pago" })).toBe(opcion !== "igualar");
  if (opcion !== "igualar") {
    const copiar = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: copiar } });
    fireEvent.click(screen.getByRole("button", { name: "Copiar enlace de pago" }));
    await waitFor(() => expect(copiar).toHaveBeenCalledWith("https://example.com/pago"));
  }
});
it("el saldo requiere confirmación, informa correo y refresca", async () => {
  pintar(); fireEvent.click(await screen.findByRole("button", { name: "Dar saldo a favor" }));
  const d = within(screen.getByRole("dialog")); expect(d.getByText(/Shopify le enviará un correo/)).toBeTruthy(); expect(mocks.invoke).toHaveBeenCalledTimes(1);
  mocks.invoke.mockImplementation(async (_n, { body }) => ({ data: body.modo === "preparar" ? preparar : { ok: true, mensaje: "Saldo otorgado", saldo: { url: "https://example.com/cliente" }, whatsapp: { estado: "enviado", a: "+57 300 123 4567", error: null }, mensaje_cliente: "Hola Ana, tu saldo está disponible." }, error: null }));
  fireEvent.click(d.getByRole("button", { name: "Confirmar saldo a favor" })); await screen.findByText("Saldo otorgado");
  expect(mocks.invoke).toHaveBeenCalledWith("cambio-gestionar", { body: { modo: "saldo_favor", ticket_id: "t1" } });
  expect(screen.getByRole("link", { name: "Ver cliente en Shopify" }).getAttribute("href")).toBe("https://example.com/cliente");
  expect(screen.getByText("WhatsApp enviado al +57 300 123 4567").className).toContain("text-green-700");
});
it("ok=false muestra toast, conserva diálogo y vuelve a preparar", async () => {
  pintar(); fireEvent.click(await screen.findByRole("button", { name: "Dar saldo a favor" }));
  mocks.invoke.mockImplementation(async (_n, { body }) => ({ data: body.modo === "preparar" ? preparar : { ok: false, error: "Shopify rechazó la operación" }, error: null }));
  fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Confirmar saldo a favor" }));
  await screen.findByText("Shopify rechazó la operación"); expect(screen.getByRole("dialog")).toBeTruthy(); expect(mocks.error).toHaveBeenCalledWith("Shopify rechazó la operación");
  await waitFor(() => expect(mocks.invoke.mock.calls.filter(([, a]) => a.body.modo === "preparar")).toHaveLength(2));
});
it("oculta los botones de gestiones existentes incluso si la función los habilita", async () => {
  mocks.invoke.mockResolvedValue({ data: { ...preparar, gestiones: [{ tipo: "draft", nombre: "D100", shopify_url: "https://example.com/draft" }, { tipo: "saldo_favor", valor: 100000, shopify_url: "https://example.com/cliente" }] }, error: null });
  pintar(); await screen.findByText("D100", { exact: false });
  expect(screen.queryByRole("button", { name: "Crear pedido de cambio" })).toBeNull(); expect(screen.queryByRole("button", { name: "Dar saldo a favor" })).toBeNull();
});
it("sin requiere_opcion abre directamente confirmación, sin ejecutar la acción", async () => {
  mocks.invoke.mockResolvedValue({ data: { ...preparar, requiere_opcion: false }, error: null });
  pintar(); fireEvent.click(await screen.findByRole("button", { name: "Crear pedido de cambio" }));
  expect(screen.getByRole("button", { name: "Confirmar pedido de cambio" })).toBeTruthy(); expect(mocks.invoke).toHaveBeenCalledTimes(1);
});
it("preparar ok=false informa en toast y deshabilita acciones", async () => {
  mocks.invoke.mockResolvedValue({ data: { ...preparar, ok: false, error: "Caso no disponible" }, error: null });
  pintar(); await screen.findByText("Caso no disponible");
  expect(mocks.error).toHaveBeenCalledWith("Caso no disponible");
  expect((screen.getByRole("button", { name: "Crear pedido de cambio" }) as HTMLButtonElement).disabled).toBe(true);
});
it("un WhatsApp fallido muestra el mensaje al cliente y permite copiarlo", async () => {
  const mensaje = "Hola Ana, ya tienes $ 100.000 de saldo a favor. Escríbenos para usarlo.";
  mocks.invoke.mockImplementation(async (_n, { body }) => ({ data: body.modo === "preparar" ? preparar : { ok: true, mensaje: "Saldo otorgado", saldo: { url: "https://example.com/cliente" }, whatsapp: { estado: "error", a: null, error: "Tiempo de espera agotado" }, mensaje_cliente: mensaje }, error: null }));
  pintar(); fireEvent.click(await screen.findByRole("button", { name: "Dar saldo a favor" }));
  fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Confirmar saldo a favor" }));
  await screen.findByText("No se pudo enviar el WhatsApp: Tiempo de espera agotado");
  expect(screen.getByText("Comunícate con el cliente")).toBeTruthy(); expect(screen.getByText(mensaje)).toBeTruthy();
  const copiar = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: copiar } });
  fireEvent.click(screen.getByRole("button", { name: "Copiar mensaje" }));
  await waitFor(() => expect(copiar).toHaveBeenCalledWith(mensaje));
  expect(mocks.success).toHaveBeenCalledWith("Mensaje copiado");
});
it("todo saldo permite reenviar WhatsApp, bloquea el botón y refresca preparar", async () => {
  const gestion = { tipo: "saldo", valor: 100000, whatsapp: { estado: "error" as const, a: null, error: "Número no disponible" }, mensaje_cliente: "Hola Ana, tu saldo está listo." };
  let resolverReenvio: ((value: unknown) => void) | undefined;
  mocks.invoke.mockImplementation((_n, { body }) => {
    if (body.modo === "reenviar_whatsapp") return new Promise((resolve) => { resolverReenvio = resolve; });
    return Promise.resolve({ data: { ...preparar, gestiones: [gestion] }, error: null });
  });
  pintar(); await screen.findByText("No se pudo enviar el WhatsApp: Número no disponible");
  expect(screen.getByText("Hola Ana, tu saldo está listo.")).toBeTruthy();
  const boton = screen.getByRole("button", { name: "Reenviar WhatsApp" }) as HTMLButtonElement;
  fireEvent.click(boton); await waitFor(() => expect(boton.disabled).toBe(true));
  await waitFor(() => expect(mocks.invoke).toHaveBeenCalledWith("cambio-gestionar", { body: { modo: "reenviar_whatsapp", ticket_id: "t1" } }));
  resolverReenvio!({ data: { ok: true, mensaje: "WhatsApp reenviado a Ana" }, error: null });
  await waitFor(() => expect(mocks.success).toHaveBeenCalledWith("WhatsApp reenviado a Ana"));
  await waitFor(() => expect(mocks.invoke.mock.calls.filter(([, a]) => a.body.modo === "preparar")).toHaveLength(2));
  await waitFor(() => expect((screen.getByRole("button", { name: "Reenviar WhatsApp" }) as HTMLButtonElement).disabled).toBe(false));
});
it("pedido parcial: orígenes del stock, confirmación con N prendas, parcial:true, resumen y saldo pendiente", async () => {
  const parcial = { ...preparar, requiere_opcion: false, puede_crear_draft: false, puede_crear_parcial: true, prendas_disponibles: 2, errores: [],
    prendas: [{ devuelta: { nombre: "Camisa original" }, nueva: { nombre: "Camisa nueva", sku: "B", precio: 150000, disponible: 0,
      origenes: [{ bodega: "Tienda Oviedo", disponible: 3, grupo: "tienda", ciudad: "Medellín" }, { bodega: "CEDI", disponible: 1, grupo: "bodega", ciudad: null }] } }] };
  mocks.invoke.mockResolvedValue({ data: parcial, error: null });
  pintar();
  expect(await screen.findByText("Disponible en:")).toBeTruthy();
  expect(screen.getByText("Tienda Oviedo · Medellín: 3")).toBeTruthy(); expect(screen.getByText("CEDI: 1")).toBeTruthy();
  expect((screen.getByRole("button", { name: "Crear pedido de cambio" }) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Crear pedido con lo disponible" }));
  const d = within(screen.getByRole("dialog"));
  expect(d.getByText(textoConfirmarParcial(2))).toBeTruthy();
  expect(textoConfirmarParcial(2)).toBe("Se creará el pedido con 2 prendas disponibles. Las prendas sin stock se compensan con saldo a favor (botón 'Dar saldo a favor' después)");
  expect(mocks.invoke).toHaveBeenCalledTimes(1);
  const creado = { ok: true, mensaje: "Pedido parcial creado", draft: { nombre: "#D123", url: "https://example.com/d", invoice_url: "https://example.com/pago", total_pedido: 200000, total_a_pagar: 0 }, credito_usado: 200000, saldo_pendiente: 90000 };
  mocks.invoke.mockImplementation(async (_n, { body }) => ({ data: body.modo === "preparar" ? parcial : body.modo === "crear_draft" ? creado : { ok: true, mensaje: "Saldo otorgado", saldo: {} }, error: null }));
  fireEvent.click(d.getByRole("button", { name: "Crear pedido con lo disponible" }));
  await screen.findByText("Pedido parcial creado");
  expect(mocks.invoke).toHaveBeenCalledWith("cambio-gestionar", { body: { modo: "crear_draft", ticket_id: "t1", parcial: true } });
  expect(screen.getByText(/^Pedido #D123 por \$\s?200\.000\. Cubierto con la nota crédito: \$\s?200\.000\. El cliente paga: \$\s?0$/)).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Copiar enlace de pago" })).toBeNull();
  expect(screen.getByText(/Falta dar el saldo a favor de \$\s?90\.000 por las prendas sin stock/)).toBeTruthy();
  const aviso = within(screen.getByText(/Falta dar el saldo a favor/).parentElement!);
  await waitFor(() => expect((aviso.getByRole("button", { name: "Dar saldo a favor" }) as HTMLButtonElement).disabled).toBe(false));
  fireEvent.click(aviso.getByRole("button", { name: "Dar saldo a favor" }));
  expect(within(screen.getByRole("dialog")).getByText(/Shopify le enviará un correo/)).toBeTruthy();
});
it("el resumen del pedido solo aparece cuando la respuesta trae el total", () => {
  const fmt = (n: number) => `$${n}`;
  expect(resumenPedido({ ok: true, draft: { nombre: "#D9", total_pedido: 100, total_a_pagar: 30 }, credito_usado: 70 }, fmt)).toBe("Pedido #D9 por $100. Cubierto con la nota crédito: $70. El cliente paga: $30");
  expect(resumenPedido({ ok: true, draft: { url: "x" } }, fmt)).toBeNull();
});
