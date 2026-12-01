import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";

const hoisted = vi.hoisted(() => ({ from: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: hoisted.from, rpc: vi.fn(), functions: { invoke: vi.fn() } },
}));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ session: { user: { id: "u1" } } }) }));

import CatalogoPedidosPage, { PAGOS_CATALOGO_HABILITADO } from "@/pages/CatalogoPedidos";
import { TooltipProvider } from "@/components/ui/tooltip";

const pedido = {
  id: 5, consecutivo: "CAT-5", creado_en: "2026-11-25T15:00:00Z", cliente_nombre: "Ana Pérez",
  cliente_email: "ana@mail.co", cliente_celular: "3001234567", items: [], total: 120000, asesora: null,
  estado: "draft_creado", slug: "abc123", notas: null, shopify_draft_id: "8881", shopify_draft_name: "Draft 8881",
  shopify_invoice_url: "https://shopify.dev/invoice/8881",
};

const tabla = (rows: unknown[]) => {
  const b: Record<string, unknown> = {};
  b.select = () => b;
  b.in = () => b;
  b.order = () => Promise.resolve({ data: rows, error: null });
  return b;
};

const roots: Root[] = [];
async function mount() {
  hoisted.from.mockImplementation((t: string) => tabla(t === "catalogo_pedidos" ? [pedido] : []));
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  roots.push(root);
  await act(async () => {
    root.render(
      <QueryClientProvider client={client}>
        <TooltipProvider delayDuration={0}>
          <MemoryRouter><CatalogoPedidosPage /></MemoryRouter>
        </TooltipProvider>
      </QueryClientProvider>,
    );
  });
  await act(async () => { await new Promise((r) => setTimeout(r, 20)); });
  const fila = container.querySelector("tbody tr");
  if (!fila) throw new Error("No se cargó la fila del pedido");
  await act(async () => { fila.dispatchEvent(new MouseEvent("click", { bubbles: true })); });
  await act(async () => { await new Promise((r) => setTimeout(r, 20)); });
  return container;
}

const boton = (texto: string) =>
  [...document.body.querySelectorAll("button")].find((b) => (b.textContent ?? "").includes(texto));

afterEach(() => {
  roots.splice(0).forEach((root) => act(() => root.unmount()));
  document.body.replaceChildren();
  vi.clearAllMocks();
});

describe("pagos del catálogo temporalmente deshabilitados", () => {
  it("la constante deja los pagos apagados", () => {
    expect(PAGOS_CATALOGO_HABILITADO).toBe(false);
  });

  it("copiar link de pago y marcar pagado salen deshabilitados, con aviso al pasar el cursor", async () => {
    await mount();
    const copiar = boton("Copiar link de pago");
    const pagado = boton("Marcar pagado");
    expect(copiar?.disabled).toBe(true);
    expect(pagado?.disabled).toBe(true);
    const aviso = document.body.querySelectorAll("button[disabled]").length;
    expect(aviso).toBeGreaterThanOrEqual(2);
    // El botón deshabilitado no recibe punteros: el disparador del tooltip es el envoltorio.
    const disparador = copiar?.parentElement;
    if (!disparador) throw new Error("Falta el envoltorio del botón");
    await act(async () => { disparador.dispatchEvent(new MouseEvent("pointermove", { bubbles: true, clientX: 1, clientY: 1 })); });
    await act(async () => { await new Promise((r) => setTimeout(r, 50)); });
    expect(document.body.textContent).toContain("Temporalmente deshabilitado");
  });

  it("Shopify y descartar siguen activos", async () => {
    await mount();
    const abrir = [...document.body.querySelectorAll("a")].find((a) => (a.textContent ?? "").includes("Abrir en Shopify"));
    expect(abrir?.getAttribute("href")).toContain("8881");
    const descartar = boton("Descartar");
    expect(descartar?.disabled).toBe(false);
  });
});
