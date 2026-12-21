import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, fireEvent, render as renderBase, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const estado = vi.hoisted(() => ({ role: "admin" as string | undefined, invoke: vi.fn() }));

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({ session: estado.role ? { user: { id: "u1", app_metadata: { role: estado.role } } } : null, loading: false }),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { functions: { invoke: estado.invoke }, from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { full_name: "Andrés Pérez" }, error: null }) }) }) }) } }));

import { PhilipChat, saludoPhilip } from "@/components/philip/PhilipChat";
import { historialPhilip, leerRespuestaPhilip, puedeUsarPhilip, type MensajePhilip } from "@/lib/philip";

beforeEach(() => { estado.role = "admin"; estado.invoke.mockReset(); sessionStorage.clear(); });
afterEach(() => { cleanup(); vi.useRealTimers(); });
const render = (ui: React.ReactNode) => renderBase(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{ui}</QueryClientProvider>);

const abrir = () => fireEvent.click(screen.getByRole("button", { name: "Philip" }));
const escribir = (t: string) => {
  const caja = screen.getByLabelText("Pregunta para Philip");
  fireEvent.change(caja, { target: { value: t } });
  return caja;
};

describe("Philip — reglas", () => {
  it("saluda con el primer nombre y la hora de Colombia", () => {
    expect(saludoPhilip(" Andrés Pérez ", new Date("2026-12-21T16:00:00Z"))).toBe("Buenos días, Andrés");
    expect(saludoPhilip("Andrés Pérez", new Date("2026-12-21T17:00:00Z"))).toBe("Buenas tardes, Andrés");
    expect(saludoPhilip("Andrés Pérez", new Date("2026-12-21T23:00:00Z"))).toBe("Buenas noches, Andrés");
    expect(saludoPhilip(null, new Date("2026-12-22T02:00:00Z"))).toBe("Buenas noches");
  });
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
  it("usa el nombre del perfil en el saludo", async () => {
    render(<PhilipChat />);
    abrir();
    expect(await screen.findByText(/, Andrés$/)).toBeInTheDocument();
  });
  it("rota las frases de espera cada tres segundos", async () => {
    vi.useFakeTimers();
    estado.invoke.mockReturnValue(new Promise(() => {}));
    render(<PhilipChat />);
    abrir();
    fireEvent.keyDown(escribir("ventas"), { key: "Enter" });
    expect(screen.getByRole("status")).toHaveTextContent("Revisando las ventas…");
    await act(async () => { vi.advanceTimersByTime(3000); });
    expect(screen.getByRole("status")).toHaveTextContent("Cruzando con el presupuesto…");
    await act(async () => { vi.advanceTimersByTime(3000); });
    expect(screen.getByRole("status")).toHaveTextContent("Armando la respuesta…");
  });
  it("no aparece para otros roles ni sin sesión", () => {
    for (const r of ["crm_tienda", "producto", undefined]) {
      estado.role = r;
      render(<PhilipChat />);
      expect(screen.queryByRole("button", { name: "Philip" })).not.toBeInTheDocument();
      cleanup();
    }
  });

  it("gerencia abre el panel con saludo y tres sugerencias", () => {
    estado.role = "gerencia";
    render(<PhilipChat />);
    abrir();
    expect(screen.getByRole("heading", { name: "Philip" })).toBeInTheDocument();
    for (const s of ["¿Cómo vamos hoy?", "¿Cómo va diciembre contra la meta?", "¿Qué se está vendiendo más esta semana?"]) {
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
    expect(screen.getByText("Revisando las ventas…")).toBeInTheDocument();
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

  it("oculta el error técnico, permite reintentar sin duplicar la pregunta y no reenvía el error", async () => {
    estado.invoke.mockResolvedValueOnce({ data: { ok: false, error: "No autorizado" }, error: null });
    render(<PhilipChat />);
    abrir();
    fireEvent.click(screen.getByRole("button", { name: "¿Cómo vamos hoy?" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Uy, no pude traer eso ahora. ¿Lo intentamos de nuevo?");
    expect(screen.queryByText("No autorizado")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "¿Cómo va diciembre contra la meta?" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Ver cómo lo calculé" }));
    expect(screen.getByText("Error: No autorizado")).toBeInTheDocument();

    estado.invoke.mockResolvedValueOnce({ data: { ok: true, respuesta: "Listo" }, error: null });
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    await screen.findByText("Listo");
    expect(estado.invoke.mock.calls[1][1].body.mensajes).toEqual([
      { role: "user", content: "¿Cómo vamos hoy?" },
    ]);
  });
});
