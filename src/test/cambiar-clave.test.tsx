import React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  meta: { role: "crm_tienda", debe_cambiar_clave: true } as Record<string, unknown>,
  updateUser: vi.fn(), rpc: vi.fn(), refreshSession: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  rpc: mocks.rpc, auth: { updateUser: mocks.updateUser, refreshSession: mocks.refreshSession },
} }));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ session: { user: { id: "u1", app_metadata: mocks.meta } }, loading: false, signOut: vi.fn() }) }));

import CambiarClavePage from "@/pages/CambiarClave";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { debeCambiarClave, errorClaveEs, validarClaveNueva } from "@/lib/cambiar-clave";

const montar = (ruta: string) => render(
  <MemoryRouter initialEntries={[ruta]}>
    <Routes>
      <Route path="/cambiar-clave" element={<CambiarClavePage />} />
      <Route path="/crm-tiendas" element={<ProtectedRoute><p>CRM de la tienda</p></ProtectedRoute>} />
      <Route path="/" element={<ProtectedRoute><p>Inicio</p></ProtectedRoute>} />
      <Route path="/inventarios" element={<ProtectedRoute><p>Inventario secreto</p></ProtectedRoute>} />
    </Routes>
  </MemoryRouter>,
);
const llenar = (clave: string, confirmacion = clave) => {
  fireEvent.change(screen.getByLabelText("Nueva contraseña"), { target: { value: clave } });
  fireEvent.change(screen.getByLabelText("Confirmar contraseña"), { target: { value: confirmacion } });
  fireEvent.click(screen.getByRole("button", { name: "Guardar y continuar" }));
};

describe("reglas de la clave nueva", () => {
  it("exige 10 caracteres, letras, números y que coincidan", () => {
    expect(validarClaveNueva("abc123456", "abc123456")).toMatch(/al menos 10 caracteres/);
    expect(validarClaveNueva("1234567890", "1234567890")).toMatch(/una letra/);
    expect(validarClaveNueva("abcdefghij", "abcdefghij")).toMatch(/un número/);
    expect(validarClaveNueva("abcde12345", "abcde12346")).toBe("Las contraseñas no coinciden.");
    expect(validarClaveNueva("abcde12345", "abcde12345")).toBeNull();
  });
  it("solo obliga cuando la marca es exactamente true", () => {
    expect(debeCambiarClave({ user: { app_metadata: { debe_cambiar_clave: true } } })).toBe(true);
    expect(debeCambiarClave({ user: { app_metadata: { debe_cambiar_clave: "true" } } })).toBe(false);
    expect(debeCambiarClave({ user: { app_metadata: {} } })).toBe(false);
    expect(debeCambiarClave(null)).toBe(false);
  });
  it("explica los errores en español", () => {
    expect(errorClaveEs("guardar", { message: "New password should be different from the old password." })).toBe("La nueva contraseña debe ser distinta a la anterior.");
    expect(errorClaveEs("marcar", { message: "boom" })).toMatch(/^La contraseña se guardó, pero no se pudo confirmar el cambio: boom/);
  });
});

describe("cambio de clave obligatorio", () => {
  beforeEach(() => {
    mocks.meta = { role: "crm_tienda", debe_cambiar_clave: true };
    mocks.updateUser.mockReset().mockResolvedValue({ error: null });
    mocks.rpc.mockReset().mockResolvedValue({ error: null });
    mocks.refreshSession.mockReset().mockImplementation(async () => {
      mocks.meta = { role: mocks.meta.role };
      return { data: { session: { user: { app_metadata: mocks.meta } } }, error: null };
    });
  });
  afterEach(() => cleanup());

  it("bloquea el resto de la app hasta cambiarla", async () => {
    montar("/inventarios");
    expect(await screen.findByRole("heading", { name: "Cambia tu contraseña" })).toBeInTheDocument();
    expect(screen.queryByText("Inventario secreto")).not.toBeInTheDocument();
  });
  it("sin la marca, la pantalla no se queda abierta", async () => {
    mocks.meta = { role: "admin" };
    montar("/cambiar-clave");
    expect(await screen.findByText("Inicio")).toBeInTheDocument();
  });
  it("no guarda una clave que no cumple las reglas", async () => {
    montar("/cambiar-clave");
    llenar("corta1");
    expect(await screen.findByRole("alert")).toHaveTextContent("al menos 10 caracteres");
    expect(mocks.updateUser).not.toHaveBeenCalled();
  });
  it("guarda, marca, refresca la sesión y lleva a la tienda a CRM Tiendas", async () => {
    montar("/cambiar-clave");
    llenar("claveNueva2026");
    expect(await screen.findByText("CRM de la tienda")).toBeInTheDocument();
    expect(mocks.updateUser).toHaveBeenCalledWith({ password: "claveNueva2026" });
    expect(mocks.rpc).toHaveBeenCalledWith("marcar_clave_cambiada");
    const orden = [mocks.updateUser, mocks.rpc, mocks.refreshSession].map((m) => m.mock.invocationCallOrder[0]);
    expect(orden).toEqual([...orden].sort((a, b) => a - b));
  });
  it("los demás roles van al inicio", async () => {
    mocks.meta = { role: "gerencia", debe_cambiar_clave: true };
    montar("/cambiar-clave");
    llenar("claveNueva2026");
    expect(await screen.findByText("Inicio")).toBeInTheDocument();
  });
  it("si falla marcar el cambio, muestra el error, no deja pasar y el reintento no vuelve a cambiar la clave", async () => {
    mocks.rpc.mockResolvedValueOnce({ error: { message: "Sin sesión" } });
    montar("/cambiar-clave");
    llenar("claveNueva2026");
    expect(await screen.findByRole("alert")).toHaveTextContent("La sesión venció");
    expect(mocks.refreshSession).not.toHaveBeenCalled();
    expect(screen.queryByText("CRM de la tienda")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Guardar y continuar" }));
    expect(await screen.findByText("CRM de la tienda")).toBeInTheDocument();
    expect(mocks.updateUser).toHaveBeenCalledTimes(1);
  });
  it("si falla guardar la clave, muestra el error y no continúa", async () => {
    mocks.updateUser.mockResolvedValue({ error: { message: "New password should be different from the old password." } });
    montar("/cambiar-clave");
    llenar("claveNueva2026");
    expect(await screen.findByRole("alert")).toHaveTextContent("La nueva contraseña debe ser distinta a la anterior.");
    await waitFor(() => expect(mocks.rpc).not.toHaveBeenCalled());
  });
});
