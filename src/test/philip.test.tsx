import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const estado = vi.hoisted(() => ({ role: "admin" as string | undefined, invoke: vi.fn() }));

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({ session: estado.role ? { user: { id: "u1", app_metadata: { role: estado.role } } } : null, loading: false }),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { functions: { invoke: estado.invoke } } }));

import { PhilipChat } from "@/components/philip/PhilipChat";
import { historialPhilip, leerRespuestaPhilip, puedeUsarPhilip, type MensajePhilip } from "@/lib/philip";

beforeEach(() => { estado.role = "admin"; estado.invoke.mockReset(); sessionStorage.clear(); });
afterEach(cleanup);

const abrir = () => fireEvent.click(screen.getByRole("button", { name: "Philip" }));
const escribir = (t: string) => {
  const caja = screen.getByLabelText("Pregunta para Philip");
  fireEvent.change(caja, { target: { value: t } });
  return caja;
};

describe("Philip — reglas", () => {
  it("solo admin y gerencia lo pueden usar", () => {
    expect(["admin", "gerencia"].map(puedeUsarPhilip)).toEqual([true, true]);
    expect(["crm_tienda", "producto", "finanzas", "personal_shopper", undefined].map(puedeUsarPhilip)).toEqual([false, false, false, false, false]);
  });

  it("envía solo los últimos 20 mensajes, con role y content", () => {
    const todos: MensajePhilip[] = Array.from({ length: 25 }, (_, i) => ({ id: String(i), role: i % 2 ? "assistant" : "user", content: `m${i}`, consultas: [] }));
    const h = historialPhilip(todos);
    expect(h).toHaveLength(20);
    expect(h[0]).toEqual({ role: "assistant", content: "m5" });
    expect(h[19]).toEqual({ role: "user", content: "m24" });
  });

  it("lee ok:false como error y conserva las consultas", () => {
    const r = leerRespuestaPhilip({ ok: false, error: "Sin permiso", consultas: [{ proposito: "Ventas", sql: "select 1", filas: 3, error: null }] });
    expect(r).toEqual({ ok: false, texto: "Sin permiso", consultas: [{ proposito: "Ventas", sql: "select 1", filas: 3, error: null }] });
  });
});

describe("Philip — chat", () => {
  it("no aparece para otros roles ni sin sesión", () => {
    for (const r of ["crm_tienda", "producto", undefined]) {
      estado.role = r;
      render(<PhilipChat />);
      expect(screen.queryByRole("button", { name: "Philip" })).not.toBeInTheDocument();
      cleanup();
    }
  });

  it("gerencia abre el panel con saludo y cuatro sugerencias", () => {
    estado.role = "gerencia";
    render(<PhilipChat />);
    abrir();
    expect(screen.getByRole("heading", { name: "Philip · Analista de datos de Selliq" })).toBeInTheDocument();
    for (const s of ["¿Cuánto vendimos ayer por canal?", "¿Cómo va el cumplimiento de diciembre por tienda?", "Top 10 productos más vendidos esta semana online", "¿Qué tiendas tienen más descuento este mes?"]) {
      expect(screen.getByRole("button", { name: s })).toBeInTheDocument();
    }
  });

  it("Enter envía el historial, Shift+Enter no; muestra la respuesta, el cálculo y la guarda", async () => {
    estado.invoke.mockResolvedValue({ data: { ok: true, respuesta: "Vendimos **$ 10**", consultas: [{ proposito: "Ventas de ayer", sql: "select canal from ventas", filas: 4, error: "tiempo agotado" }] }, error: null });
    render(<PhilipChat />);
    abrir();
    const caja = escribir("¿Cuánto vendimos?");
    fireEvent.keyDown(caja, { key: "Enter", shiftKey: true });
    expect(estado.invoke).not.toHaveBeenCalled();
    fireEvent.keyDown(caja, { key: "Enter" });
    expect(screen.getByText("Philip está consultando los datos…")).toBeInTheDocument();
    expect(estado.invoke).toHaveBeenCalledWith("philip", { body: { mensajes: [{ role: "user", content: "¿Cuánto vendimos?" }] } });

    expect(await screen.findByText("$ 10")).toBeInTheDocument();
    expect(screen.queryByText("select canal from ventas")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Ver cómo lo calculé" }));
    expect(screen.getByText("1. Ventas de ayer")).toBeInTheDocument();
    expect(screen.getByText("4 filas")).toBeInTheDocument();
    expect(screen.getByText("Error: tiempo agotado")).toBeInTheDocument();
    expect(screen.getByText("select canal from ventas")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copiar respuesta" })).toBeInTheDocument();

    // La conversación sobrevive a un desmontaje y "Nueva conversación" la borra.
    cleanup();
    render(<PhilipChat />);
    abrir();
    expect(screen.getByText("¿Cuánto vendimos?")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Nueva conversación" }));
    expect(screen.queryByText("¿Cuánto vendimos?")).not.toBeInTheDocument();
    expect(sessionStorage.getItem("philip:conversacion:u1")).toBeNull();
  });

  it("muestra el error de ok:false en una burbuja y no lo reenvía", async () => {
    estado.invoke.mockResolvedValueOnce({ data: { ok: false, error: "No autorizado" }, error: null });
    render(<PhilipChat />);
    abrir();
    fireEvent.click(screen.getByRole("button", { name: "¿Cuánto vendimos ayer por canal?" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("No autorizado");
    expect(screen.queryByRole("button", { name: "Copiar respuesta" })).not.toBeInTheDocument();

    estado.invoke.mockResolvedValueOnce({ data: { ok: true, respuesta: "Listo" }, error: null });
    fireEvent.keyDown(escribir("otra"), { key: "Enter" });
    await screen.findByText("Listo");
    expect(estado.invoke.mock.calls[1][1].body.mensajes).toEqual([
      { role: "user", content: "¿Cuánto vendimos ayer por canal?" },
      { role: "user", content: "otra" },
    ]);
  });
});
