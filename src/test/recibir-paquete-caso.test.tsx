import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ role: "personal_shopper" }));
vi.mock("@/hooks/useUserRole", () => ({ useUserRole: () => ({ role: mocks.role, isAdmin: false, loading: false }) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: vi.fn() } }));

import { RecibirPaqueteCaso } from "@/components/ecommerce/cambios/RecibirPaqueteCaso";

const casoBase = {
  ticket_id: "t1",
  ticket: "#R1",
  cliente_nombre: "Ana Gómez",
  proxima_accion: "Recibir paquete",
  recepcion_estado: null,
};

function pintar(caso = casoBase) {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <RecibirPaqueteCaso caso={caso} />
    </QueryClientProvider>,
  );
}

beforeEach(() => { mocks.role = "personal_shopper"; });
afterEach(cleanup);

describe("visibilidad de Recibir paquete en el detalle", () => {
  it.each([
    "Recibir paquete",
    "Esperando paquete",
    "Esperando que el cliente envíe",
    "Revisar novedad de la guía",
    "Falta nota crédito: el reemplazo ya se creó",
  ])("muestra el botón cuando la próxima acción es %s", (proxima_accion) => {
    pintar({ ...casoBase, proxima_accion });
    expect(screen.getByRole("button", { name: "Recibir paquete" })).toBeInTheDocument();
  });

  it.each([null, undefined, "", "   "])("muestra el botón cuando recepcion_estado está vacío (%s)", (recepcion_estado) => {
    pintar({ ...casoBase, recepcion_estado });
    expect(screen.getByRole("button", { name: "Recibir paquete" })).toBeInTheDocument();
  });

  it("oculta el botón cuando el caso ya tiene recepción en Selliq", () => {
    pintar({ ...casoBase, recepcion_estado: "recibido" });
    expect(screen.queryByRole("button", { name: "Recibir paquete" })).not.toBeInTheDocument();
  });

  it("mantiene la restricción de rol", () => {
    mocks.role = "admin";
    pintar();
    expect(screen.queryByRole("button", { name: "Recibir paquete" })).not.toBeInTheDocument();
  });

  it("oculta el botón para otras próximas acciones", () => {
    pintar({ ...casoBase, proxima_accion: "Revisar contenido" });
    expect(screen.queryByRole("button", { name: "Recibir paquete" })).not.toBeInTheDocument();
  });
});
