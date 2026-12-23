import React from "react";
import { act, cleanup, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ from: vi.fn(), select: vi.fn(), order: vi.fn(), limit: vi.fn(), maybeSingle: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: mocks.from } }));

import { EstadoSincronizacionReverso } from "@/components/ecommerce/cambios/EstadoSincronizacionReverso";
import {
  calcularEstadoSincronizacionReverso,
  fechaHoraColombia,
  REFRESCO_SINCRONIZACION_REVERSO_MS,
} from "@/lib/reverso-sincronizacion";

let sincronizadoEn: string | null = null;
const AHORA = Date.parse("2026-12-23T20:29:00Z");

function pintar(variante: "texto" | "banner" = "texto") {
  const cliente = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={cliente}>
      <EstadoSincronizacionReverso variante={variante} />
    </QueryClientProvider>,
  );
}

async function vaciarPromesas() {
  await act(async () => { await vi.advanceTimersByTimeAsync(0); });
}

beforeEach(() => {
  sincronizadoEn = null;
  mocks.from.mockReset().mockReturnValue({ select: mocks.select });
  mocks.select.mockReset().mockReturnValue({ order: mocks.order });
  mocks.order.mockReset().mockReturnValue({ limit: mocks.limit });
  mocks.limit.mockReset().mockReturnValue({ maybeSingle: mocks.maybeSingle });
  mocks.maybeSingle.mockReset().mockImplementation(async () => ({ data: sincronizadoEn ? { sincronizado_en: sincronizadoEn } : null, error: null }));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("estado de sincronización", () => {
  it("es actualizado hasta exactamente dos horas y atrasado después", () => {
    expect(calcularEstadoSincronizacionReverso("2026-12-23T20:19:00Z", AHORA)).toEqual({ minutos: 10, atrasada: false });
    expect(calcularEstadoSincronizacionReverso("2026-12-23T18:29:00Z", AHORA)).toEqual({ minutos: 120, atrasada: false });
    expect(calcularEstadoSincronizacionReverso("2026-12-23T18:28:59.999Z", AHORA)?.atrasada).toBe(true);
    expect(calcularEstadoSincronizacionReverso(null, AHORA)).toBeNull();
    expect(calcularEstadoSincronizacionReverso("fecha inválida", AHORA)).toBeNull();
  });

  it("presenta la fecha UTC en hora Colombia", () => {
    expect(fechaHoraColombia("2026-12-23T17:00:00Z")).toBe("23/12/2026, 12:00");
  });
});

it("consulta el registro más reciente y muestra solo el texto gris cuando está actualizado", async () => {
  sincronizadoEn = new Date(Date.now() - 9 * 60_000).toISOString();
  pintar();
  expect(await screen.findByText("Reversso actualizado: hace 9 min")).toHaveClass("text-muted-foreground");
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  expect(mocks.from).toHaveBeenCalledWith("reverso_tickets");
  expect(mocks.select).toHaveBeenCalledWith("sincronizado_en");
  expect(mocks.order).toHaveBeenCalledWith("sincronizado_en", { ascending: false });
  expect(mocks.limit).toHaveBeenCalledWith(1);
});

it("muestra el banner amarillo completo cuando supera dos horas", async () => {
  vi.useFakeTimers();
  vi.setSystemTime(AHORA);
  sincronizadoEn = "2026-12-23T17:00:00Z";
  pintar("banner");
  await vaciarPromesas();
  const aviso = screen.getByRole("alert");
  expect(aviso).toHaveTextContent("La sincronización con Reversso no se actualiza desde 23/12/2026, 12:00. Los tickets nuevos pueden no aparecer. Avisa a Andrés.");
  expect(aviso).toHaveClass("bg-amber-50");
  expect(screen.queryByText(/Reversso actualizado:/)).not.toBeInTheDocument();
});

it("recalcula los minutos y vuelve a consultar cada cinco minutos", async () => {
  vi.useFakeTimers();
  vi.setSystemTime(AHORA);
  sincronizadoEn = "2026-12-23T20:19:00Z";
  pintar();
  await vaciarPromesas();
  expect(screen.getByText("Reversso actualizado: hace 10 min")).toBeInTheDocument();
  expect(mocks.select).toHaveBeenCalledTimes(1);

  await act(async () => { await vi.advanceTimersByTimeAsync(REFRESCO_SINCRONIZACION_REVERSO_MS); });
  expect(screen.getByText("Reversso actualizado: hace 15 min")).toBeInTheDocument();
  expect(mocks.select).toHaveBeenCalledTimes(2);
});
