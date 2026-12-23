import React from "react";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  rpc: vi.fn(), invoke: vi.fn(), tabla: vi.fn(), filtro: vi.fn(), role: "personal_shopper",
  lector: {
    getUserMedia: vi.fn(), detect: vi.fn(), stop: vi.fn(), apply: vi.fn(), capabilities: vi.fn(), bitmap: vi.fn(),
    opciones: null as unknown,
  },
}));
vi.mock("@/integrations/supabase/client", () => {
  const consulta = (t: string) => {
    const q: Record<string, unknown> = {};
    for (const m of ["select", "order", "limit"]) q[m] = () => q;
    q.eq = (c: string, v: string) => { mocks.filtro(t, c, v); return q; };
    q.in = (c: string, v: string[]) => { mocks.filtro(t, c, v); return q; };
    q.then = (ok: (v: unknown) => unknown, ko: (e: unknown) => unknown) => Promise.resolve(mocks.tabla(t)).then(ok, ko);
    return q;
  };
  return { supabase: { rpc: mocks.rpc, functions: { invoke: mocks.invoke }, from: consulta } };
});
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ session: { user: { id: "u1", email: "ana@monastery.co", app_metadata: { role: mocks.role } } }, loading: false }) }));
vi.mock("@/hooks/useUserRole", () => ({ useUserRole: () => ({ role: mocks.role, isAdmin: mocks.role === "admin", loading: false }) }));
vi.mock("@/components/AppSidebar", () => ({ AppSidebar: () => null }));
vi.mock("@/components/ui/sidebar", () => ({ SidebarProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>, SidebarTrigger: () => null }));
vi.mock("barcode-detector/ponyfill", () => ({
  prepareZXingModule: vi.fn(),
  BarcodeDetector: class {
    constructor(o: unknown) { mocks.lector.opciones = o; }
    detect(...a: unknown[]) { return mocks.lector.detect(...a); }
  },
}));
import RecibirPaquetesPage from "@/pages/ecommerce/RecibirPaquetes";
import { CasosTab } from "@/components/ecommerce/cambios/CasosTab";
import { agruparResponsables, parametrosRecibir, AVISO_GARANTIA, TEXTO_BUSCAR_SIN_GUIA, textoDiagnostico, comentarioObligatorio, cuerpoRevision, difiereDelCliente, marcasIniciales, nombreAsignado, puedeGuardarRevision } from "@/lib/recibir-paquetes";

const prendas = [
  { producto_id: "p1", nombre: "SHORT NEGRO M", motivo: "Cambio de talla", grupo: "Talla", comentario: "Me quedó grande", revision: null },
  { producto_id: "p2", nombre: "CAMISA BLANCA", motivo: "Defecto de fábrica", grupo: "Garantía (defecto)", comentario: null, revision: null },
];
const caso = { ticket_id: "t1", ticket: "#R1400", cliente: "Ana Gómez", pedido: "1270000", recepcion: { estado: "revisar_contenido", notas: null }, prendas };
const MENSAJE_RECIBIDO = "Paquete recibido. Queda asignado a ti para revisar el contenido.";
const recibido = { ok: true, mensaje: MENSAJE_RECIBIDO, caso };
let respuestas: Record<string, unknown>;

const cliente = () => new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
const pintar = (ruta = "/ecommerce/recibir-paquetes") => render(
  <QueryClientProvider client={cliente()}><MemoryRouter initialEntries={[ruta]}><RecibirPaquetesPage /></MemoryRouter></QueryClientProvider>,
);
const llamadas = (fn: string) => mocks.rpc.mock.calls.filter((c) => c[0] === fn).map((c) => c[1]);
const digitar = (texto: string) => {
  fireEvent.change(screen.getByLabelText("¿No lee? Digita la guía o el #R del ticket"), { target: { value: texto } });
  fireEvent.click(screen.getByRole("button", { name: "Buscar" }));
};

beforeEach(() => {
  mocks.role = "personal_shopper";
  respuestas = {
    recibir_paquete: recibido,
    reverso_resumen_ticket: caso,
    revisar_contenido: { ok: true, estado: "contenido_ok", caso },
    listar_responsables_cambios: [
      { user_id: "ps1", nombre: "Ana Mira", email: "ana.mira@monastery.co", rol: "personal_shopper" },
      { user_id: "ps2", nombre: "Luis Mora", email: "luis.mora@monastery.co", rol: "personal_shopper" },
      { user_id: "ca1", nombre: "Carla Ruiz", email: "carla.ruiz@monastery.co", rol: "calidad" },
    ],
    buscar_tickets_recepcion: { ok: true, casos: [
      { ...caso, creado_en: "2026-12-01T15:00:00Z", es_garantia: true, tipo: "Garantía", recepcion: null },
      { ...caso, ticket_id: "t2", ticket: "#R1401", cliente: "Ana Gómez", creado_en: "2026-11-20T15:00:00Z", es_garantia: false },
    ] },
    reasignar_recepcion: { ok: true, mensaje: "Caso reasignado a ana.mira@monastery.co" },
  };
  mocks.rpc.mockReset().mockImplementation(async (fn: string) => ({ data: respuestas[fn], error: null }));
  mocks.invoke.mockReset();
  mocks.filtro.mockReset();
  mocks.tabla.mockReset().mockResolvedValue({ data: [], error: null });
  const pista = {
    stop: mocks.lector.stop, applyConstraints: mocks.lector.apply, getCapabilities: mocks.lector.capabilities,
    getSettings: () => ({ width: 1920, height: 1080 }),
  };
  mocks.lector.getUserMedia.mockReset().mockResolvedValue({ getTracks: () => [pista], getVideoTracks: () => [pista] });
  mocks.lector.detect.mockReset().mockImplementation(async (origen: unknown) => (origen instanceof HTMLVideoElement ? [] : [{ rawValue: "7001234567" }]));
  mocks.lector.stop.mockReset();
  mocks.lector.apply.mockReset().mockResolvedValue(undefined);
  mocks.lector.capabilities.mockReset().mockReturnValue({ torch: false });
  mocks.lector.bitmap.mockReset().mockResolvedValue({ close: vi.fn() });
  mocks.lector.opciones = null;
  vi.stubGlobal("createImageBitmap", mocks.lector.bitmap);
  Object.defineProperty(Element.prototype, "scrollIntoView", { value: vi.fn(), configurable: true });
  Object.defineProperty(HTMLMediaElement.prototype, "play", { value: vi.fn().mockResolvedValue(undefined), configurable: true });
  Object.defineProperty(HTMLMediaElement.prototype, "readyState", { value: 4, configurable: true });
  Object.defineProperty(navigator, "vibrate", { value: vi.fn(), configurable: true });
  Object.defineProperty(navigator, "mediaDevices", { value: { getUserMedia: mocks.lector.getUserMedia }, configurable: true });
});
afterEach(cleanup);

describe("reglas de revisión", () => {
  it("avisa cuando el resultado difiere de lo que reportó el cliente", () => {
    expect(difiereDelCliente("Garantía (defecto)", "ok")).toBe(true);
    expect(difiereDelCliente("Talla", "defecto")).toBe(true);
    expect(difiereDelCliente("Garantía (defecto)", "defecto")).toBe(false);
    expect(difiereDelCliente("Talla", "ok")).toBe(false);
    expect(difiereDelCliente("Talla", "no_llego")).toBe(false);
  });
  it("el comentario es obligatorio en Defecto y No llegó, y guardar exige todas las prendas", () => {
    expect(comentarioObligatorio("ok")).toBe(false);
    expect(comentarioObligatorio("defecto")).toBe(true);
    expect(comentarioObligatorio("no_llego")).toBe(true);
    const m = marcasIniciales(prendas);
    expect(puedeGuardarRevision(prendas, m)).toBe(false);
    m.p1 = { resultado: "ok", comentario: "" };
    expect(puedeGuardarRevision(prendas, m)).toBe(false);
    m.p2 = { resultado: "no_llego", comentario: " " };
    expect(puedeGuardarRevision(prendas, m)).toBe(false);
    m.p2 = { resultado: "no_llego", comentario: "No venía" };
    expect(puedeGuardarRevision(prendas, m)).toBe(true);
    expect(cuerpoRevision("t1", prendas, m, " ")).toEqual({ p_ticket_id: "t1", p_notas: null,
      p_prendas: [{ producto_id: "p1", resultado: "ok", comentario: "" }, { producto_id: "p2", resultado: "no_llego", comentario: "No venía" }] });
  });
  it("preselecciona la revisión guardada y muestra el nombre antes de la @", () => {
    expect(marcasIniciales([{ producto_id: "p1", revision: { resultado: "defecto", comentario: "Roto" } }]).p1).toEqual({ resultado: "defecto", comentario: "Roto" });
    expect(nombreAsignado("ana.gomez@monastery.co")).toBe("ana.gomez");
  });
});

it("abre la cámara trasera en alta resolución con los seis formatos; al leer vibra, detiene la cámara y recibe el paquete", async () => {
  mocks.lector.detect.mockResolvedValueOnce([]).mockResolvedValueOnce([{ rawValue: "" }]).mockResolvedValue([{ rawValue: "7001234567" }]);
  pintar();
  fireEvent.click(screen.getByRole("button", { name: "Escanear guía" }));
  expect(await screen.findByText("Leyendo… (cámara 1920×1080)")).toBeInTheDocument();
  expect(screen.getByText("Pon el código de barras dentro de la franja")).toBeInTheDocument();
  const video = screen.getByTestId("lector-guias").querySelector("video")!;
  expect(video.playsInline).toBe(true);
  expect(video.muted).toBe(true);
  expect(video.autoplay).toBe(true);
  expect(mocks.lector.getUserMedia).toHaveBeenCalledWith({
    video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } },
  });
  expect(await screen.findByText(MENSAJE_RECIBIDO, {}, { timeout: 3000 })).toBeInTheDocument();
  expect(mocks.lector.opciones).toEqual({ formats: ["code_128", "code_39", "itf", "qr_code", "data_matrix", "pdf417"] });
  expect(mocks.lector.detect).toHaveBeenCalledTimes(3);
  expect(mocks.lector.detect.mock.calls[0][0]).toBe(video);
  expect(navigator.vibrate).toHaveBeenCalledWith(100);
  expect(mocks.lector.stop).toHaveBeenCalledTimes(1);
  expect(llamadas("recibir_paquete")).toEqual([{ p_codigo: "7001234567" }]);
});

it("lee una foto con el mismo detector y recibe exactamente el mismo caso", async () => {
  pintar();
  fireEvent.click(screen.getByRole("button", { name: "Escanear guía" }));
  const botonFoto = await screen.findByRole("button", { name: "Tomar foto de la guía" });
  await waitFor(() => expect(botonFoto).toBeEnabled());
  const archivo = new File(["guia"], "guia.jpg", { type: "image/jpeg" });
  fireEvent.change(screen.getByLabelText("Seleccionar foto de la guía"), { target: { files: [archivo] } });
  expect(await screen.findByText(MENSAJE_RECIBIDO)).toBeInTheDocument();
  expect(mocks.lector.bitmap).toHaveBeenCalledWith(archivo);
  expect(mocks.lector.detect).toHaveBeenCalledWith(await mocks.lector.bitmap.mock.results[0].value);
  expect(mocks.lector.stop).toHaveBeenCalledTimes(1);
  expect(llamadas("recibir_paquete")).toEqual([{ p_codigo: "7001234567" }]);
});

it("si la foto no se lee, explica dónde está la guía, cierra la cámara y enfoca el campo manual", async () => {
  mocks.lector.detect.mockResolvedValue([]);
  pintar();
  fireEvent.click(screen.getByRole("button", { name: "Escanear guía" }));
  await waitFor(() => expect(screen.getByRole("button", { name: "Tomar foto de la guía" })).toBeEnabled());
  const archivo = new File(["sin codigo"], "guia.jpg", { type: "image/jpeg" });
  fireEvent.change(screen.getByLabelText("Seleccionar foto de la guía"), { target: { files: [archivo] } });
  expect(await screen.findByRole("alert")).toHaveTextContent("No pudimos leer el código. Escribe el número de guía (está debajo del código de barras)");
  await waitFor(() => expect(screen.getByLabelText(/¿No lee\?/)).toHaveFocus());
  expect(screen.getByRole("button", { name: "Escanear guía" })).toBeInTheDocument();
  expect(mocks.lector.stop).toHaveBeenCalledTimes(1);
  expect(llamadas("recibir_paquete")).toEqual([]);
});

it("muestra la linterna solo si la cámara la soporta y permite encenderla y apagarla", async () => {
  mocks.lector.detect.mockResolvedValue([]);
  mocks.lector.capabilities.mockReturnValue({ torch: true });
  pintar();
  fireEvent.click(screen.getByRole("button", { name: "Escanear guía" }));
  fireEvent.click(await screen.findByRole("button", { name: "Encender linterna" }));
  await waitFor(() => expect(mocks.lector.apply).toHaveBeenCalledWith({ advanced: [{ torch: true }] }));
  fireEvent.click(await screen.findByRole("button", { name: "Apagar linterna" }));
  await waitFor(() => expect(mocks.lector.apply).toHaveBeenLastCalledWith({ advanced: [{ torch: false }] }));
});

it("al cerrar la cámara detiene siempre la cámara y deja de leer", async () => {
  mocks.lector.detect.mockResolvedValue([]);
  pintar();
  fireEvent.click(screen.getByRole("button", { name: "Escanear guía" }));
  await waitFor(() => expect(mocks.lector.detect).toHaveBeenCalled());
  fireEvent.click(screen.getByRole("button", { name: /Cerrar cámara/ }));
  expect(mocks.lector.stop).toHaveBeenCalledTimes(1);
  const lecturas = mocks.lector.detect.mock.calls.length;
  await new Promise((r) => setTimeout(r, 400));
  expect(mocks.lector.detect.mock.calls.length).toBe(lecturas);
  expect(llamadas("recibir_paquete")).toEqual([]);
});

it("el diagnóstico muestra la resolución real y, a los 10 segundos sin lectura, el consejo", () => {
  expect(textoDiagnostico(1280, 720, false)).toBe("Leyendo… (cámara 1280×720)");
  expect(textoDiagnostico(1280, 720, true)).toBe("¿No lee? Acerca la guía, evita reflejos o toma una foto (cámara 1280×720)");
  expect(textoDiagnostico(null, null, false)).toBe("Leyendo… (abriendo cámara)");
});

it("tras 10 segundos sin leer muestra el consejo bajo el video", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  try {
    mocks.lector.detect.mockResolvedValue([]);
    pintar();
    fireEvent.click(screen.getByRole("button", { name: "Escanear guía" }));
    expect(await screen.findByText("Leyendo… (cámara 1920×1080)")).toBeInTheDocument();
    await vi.advanceTimersByTimeAsync(10_000);
    expect(await screen.findByTestId("diagnostico-lector")).toHaveTextContent("¿No lee? Acerca la guía, evita reflejos o toma una foto");
  } finally {
    vi.useRealTimers();
  }
});

it.each([
  ["NotAllowedError", "Activa el permiso de cámara para Selliq en tu navegador"],
  ["NotReadableError", "La cámara está ocupada por otra aplicación. Ciérrala y vuelve a intentarlo."],
  ["NotFoundError", "No encontramos una cámara disponible en este navegador. Escribe el número de guía abajo."],
])("explica el error de cámara %s sin bloquear la digitación", async (nombre, mensaje) => {
  mocks.lector.getUserMedia.mockRejectedValueOnce({ name: nombre });
  pintar();
  fireEvent.click(screen.getByRole("button", { name: "Escanear guía" }));
  expect(await screen.findByRole("alert")).toHaveTextContent(mensaje);
  expect(screen.getByLabelText(/¿No lee\?/)).toBeEnabled();
});

it("digitando la guía muestra la tarjeta verde con ticket, cliente, pedido y prendas esperadas", async () => {
  pintar();
  digitar(" #R1400 ");
  const tarjeta = await screen.findByTestId("resultado-paquete");
  expect(llamadas("recibir_paquete")).toEqual([{ p_codigo: "#R1400" }]);
  expect(within(tarjeta).getByText("#R1400")).toBeInTheDocument();
  expect(within(tarjeta).getByText("Ana Gómez")).toBeInTheDocument();
  expect(within(tarjeta).getByText("Pedido #1270000")).toBeInTheDocument();
  expect(within(tarjeta).getByText("SHORT NEGRO M")).toBeInTheDocument();
  expect(within(tarjeta).getByText(/Me quedó grande/)).toBeInTheDocument();
  expect(within(tarjeta).getByRole("button", { name: "Escanear otro" })).toBeInTheDocument();
  fireEvent.click(within(tarjeta).getByRole("button", { name: "Revisar contenido ahora" }));
  expect(await screen.findByRole("dialog", { name: "Revisar contenido" })).toBeInTheDocument();
  expect(llamadas("reverso_resumen_ticket")).toEqual([{ p_ticket_id: "t1" }]);
});

it("admin empieza en Yo y conserva la persona elegida en recepciones seguidas", async () => {
  mocks.role = "admin";
  const mensaje = "Paquete recibido y asignado a ana.mira@monastery.co para revisar el contenido.";
  respuestas.recibir_paquete = { ...recibido, mensaje };
  pintar();
  const selector = await screen.findByRole("combobox", { name: "Asignar a" });
  await waitFor(() => expect(selector).toBeEnabled());
  expect(selector).toHaveTextContent("Yo");
  expect(mocks.rpc).toHaveBeenCalledWith("listar_responsables_cambios");

  digitar("700");
  expect(await screen.findByText(mensaje)).toBeInTheDocument();
  expect(llamadas("recibir_paquete")).toEqual([{ p_codigo: "700", p_asignar_a: null }]);

  fireEvent.click(selector);
  fireEvent.click(await screen.findByRole("option", { name: "Ana Mira · ana.mira@monastery.co" }));
  await waitFor(() => expect(selector).toHaveTextContent("Ana Mira"));
  digitar("701");
  await waitFor(() => expect(llamadas("recibir_paquete")).toHaveLength(2));
  digitar("702");
  await waitFor(() => expect(llamadas("recibir_paquete")).toHaveLength(3));
  expect(llamadas("recibir_paquete")).toEqual([
    { p_codigo: "700", p_asignar_a: null },
    { p_codigo: "701", p_asignar_a: "ps1" },
    { p_codigo: "702", p_asignar_a: "ps1" },
  ]);
});

it("otros roles no ven Asignar a ni Reasignar ni consultan el listado administrativo", async () => {
  mocks.tabla.mockImplementation(async (t: string) => t === "reverso_recepciones"
    ? { data: [{ ticket_id: "t1", estado: "novedad", escaneado_en: "2026-12-18T15:30:00+00:00" }], error: null }
    : { data: [{ ticket_id: "t1", referencia: "#R1400", cliente_nombre: "Ana Gómez" }], error: null });
  pintar();
  expect(await screen.findByRole("button", { name: /#R1400 · Ana Gómez/ })).toBeInTheDocument();
  expect(screen.queryByRole("combobox", { name: "Asignar a" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Reasignar" })).not.toBeInTheDocument();
  expect(llamadas("listar_responsables_cambios")).toEqual([]);
});

it("admin reasigna desde la lista, ve el mensaje devuelto y refresca los paquetes", async () => {
  mocks.role = "admin";
  mocks.tabla.mockImplementation(async (t: string) => t === "reverso_recepciones"
    ? { data: [{ ticket_id: "t1", estado: "novedad", escaneado_en: "2026-12-18T15:30:00+00:00", asignado_email: "admin@monastery.co", escaneado_por_email: "admin@monastery.co" }], error: null }
    : { data: [{ ticket_id: "t1", referencia: "#R1400", cliente_nombre: "Ana Gómez" }], error: null });
  pintar();
  expect(await screen.findByRole("button", { name: /#R1400 · Ana Gómez/ })).toBeInTheDocument();
  await waitFor(() => expect(screen.getByRole("combobox", { name: "Asignar a" })).toBeEnabled());
  const cargasIniciales = mocks.tabla.mock.calls.filter((c) => c[0] === "reverso_recepciones").length;
  fireEvent.click(screen.getByRole("button", { name: "Reasignar" }));
  const dialogo = await screen.findByRole("dialog", { name: "Reasignar caso" });
  const selector = within(dialogo).getByRole("combobox", { name: "Asignar a" });
  await waitFor(() => expect(selector).toBeEnabled());
  fireEvent.click(selector);
  fireEvent.click(await screen.findByRole("option", { name: "Ana Mira · ana.mira@monastery.co" }));
  fireEvent.click(within(dialogo).getByRole("button", { name: "Reasignar" }));

  expect(await within(dialogo).findByRole("status")).toHaveTextContent("Caso reasignado a ana.mira@monastery.co");
  expect(llamadas("reasignar_recepcion")).toEqual([{ p_ticket_id: "t1", p_asignar_a: "ps1" }]);
  await waitFor(() => expect(mocks.tabla.mock.calls.filter((c) => c[0] === "reverso_recepciones").length).toBeGreaterThan(cargasIniciales));
  fireEvent.click(within(dialogo).getByRole("button", { name: "Cerrar" }));
  await waitFor(() => expect(screen.queryByRole("dialog", { name: "Reasignar caso" })).not.toBeInTheDocument());
});

it("muestra Asignado a y Recibido por solo cuando son personas distintas", async () => {
  respuestas.recibir_paquete = {
    ...recibido,
    caso: { ...caso, recepcion: { ...caso.recepcion, asignado_email: "ana.mira@monastery.co", escaneado_por_email: "admin@monastery.co" } },
  };
  pintar();
  digitar("700");
  const tarjeta = await screen.findByTestId("resultado-paquete");
  expect(within(tarjeta).getByText("Asignado a: ana.mira")).toBeInTheDocument();
  expect(within(tarjeta).getByText("Recibido por: admin")).toBeInTheDocument();

  cleanup();
  respuestas.recibir_paquete = {
    ...recibido,
    caso: { ...caso, recepcion: { ...caso.recepcion, asignado_email: "ana.mira@monastery.co", escaneado_por_email: "ana.mira@monastery.co" } },
  };
  pintar();
  digitar("701");
  const mismaPersona = await screen.findByTestId("resultado-paquete");
  expect(within(mismaPersona).getByText("Asignado a: ana.mira")).toBeInTheDocument();
  expect(within(mismaPersona).queryByText(/Recibido por:/)).not.toBeInTheDocument();
});

it("ya recibido: tarjeta ámbar con Ver caso que abre la revisión si está por revisar", async () => {
  respuestas.recibir_paquete = { ok: false, motivo: "ya_recibido", mensaje: "Este paquete ya lo recibió ana@monastery.co el 17/12/2026 10:00", caso };
  pintar();
  digitar("700");
  const tarjeta = await screen.findByTestId("resultado-paquete");
  expect(within(tarjeta).getByText(/ya lo recibió ana@monastery.co/)).toBeInTheDocument();
  fireEvent.click(within(tarjeta).getByRole("button", { name: "Ver caso" }));
  expect(await screen.findByRole("dialog", { name: "Revisar contenido" })).toBeInTheDocument();
});

it("ya recibido y ya revisado: Ver caso lleva al caso en Cambios y Garantías", async () => {
  respuestas.recibir_paquete = { ok: false, motivo: "ya_recibido", mensaje: "Ya recibido", caso: { ...caso, recepcion: { estado: "contenido_ok" } } };
  pintar();
  digitar("700");
  expect(await screen.findByRole("link", { name: "Ver caso" })).toHaveAttribute("href", "/ecommerce/cambios-garantias?caso=t1");
});

it("rechazado: Recibir de todos modos vuelve a llamar con p_forzar y Cancelar quita la tarjeta", async () => {
  respuestas.recibir_paquete = { ok: false, motivo: "rechazado", puede_forzar: true, mensaje: "El ticket #R1400 está rechazado. ¿Recibir de todos modos?", caso };
  pintar();
  digitar("700");
  fireEvent.click(await screen.findByRole("button", { name: "Recibir de todos modos" }));
  await waitFor(() => expect(llamadas("recibir_paquete")).toEqual([{ p_codigo: "700" }, { p_codigo: "700", p_forzar: true }]));
  fireEvent.click(await screen.findByRole("button", { name: "Cancelar" }));
  await waitFor(() => expect(screen.queryByTestId("resultado-paquete")).not.toBeInTheDocument());
});

it("no encontrada y sin permiso muestran el mensaje; varios lista los tickets para elegir", async () => {
  respuestas.recibir_paquete = { ok: false, motivo: "no_encontrada", mensaje: "La guía 999 no corresponde a ningún cambio." };
  pintar();
  digitar("999");
  expect(await screen.findByRole("alert")).toHaveTextContent("La guía 999 no corresponde a ningún cambio.");
  respuestas.recibir_paquete = { ok: false, motivo: "varios", mensaje: "El código coincide con varios tickets", tickets: [caso, { ticket_id: "t2", ticket: "#R1500", cliente: "Luis Mora", pedido: "1280000" }] };
  digitar("700");
  fireEvent.click(await screen.findByRole("button", { name: /#R1500/ }));
  await waitFor(() => expect(llamadas("recibir_paquete").at(-1)).toEqual({ p_codigo: "#R1500" }));
});

it("la revisión exige resultado y comentario, avisa diferencias, guarda y ofrece la nota crédito con contenido OK", async () => {
  pintar("/ecommerce/recibir-paquetes?revisar=t1");
  const panel = await screen.findByRole("dialog", { name: "Revisar contenido" });
  const [short, camisa] = await within(panel).findAllByTestId("prenda-revision");
  const guardar = within(panel).getByRole("button", { name: "Guardar revisión" });
  expect(guardar).toBeDisabled();
  expect(within(short).getByText(/Me quedó grande/)).toBeInTheDocument();
  fireEvent.click(within(short).getByRole("button", { name: "Defecto" }));
  expect(within(short).getByText("Diferente a lo que reportó el cliente")).toBeInTheDocument();
  fireEvent.click(within(camisa).getByRole("button", { name: "✓ Llegó bien" }));
  expect(within(camisa).getByText("Diferente a lo que reportó el cliente")).toBeInTheDocument();
  expect(guardar).toBeDisabled();
  fireEvent.change(within(short).getByLabelText("Comentario de SHORT NEGRO M"), { target: { value: "Costura abierta" } });
  fireEvent.change(within(panel).getByLabelText("Nota general"), { target: { value: "Caja abierta" } });
  expect(guardar).toBeEnabled();
  fireEvent.click(guardar);
  expect(await within(panel).findByText("Contenido OK. Ya se puede generar la nota crédito")).toBeInTheDocument();
  expect(llamadas("revisar_contenido")).toEqual([{ p_ticket_id: "t1", p_notas: "Caja abierta",
    p_prendas: [{ producto_id: "p1", resultado: "defecto", comentario: "Costura abierta" }, { producto_id: "p2", resultado: "ok", comentario: "" }] }]);
  expect(within(panel).getByRole("button", { name: "Generar nota crédito" })).toBeInTheDocument();
});

it("con novedad no ofrece nota crédito, y otros roles tampoco la ven con contenido OK", async () => {
  respuestas.reverso_resumen_ticket = { ...caso, prendas: prendas.map((p) => ({ ...p, revision: { resultado: "ok", comentario: null } })) };
  respuestas.revisar_contenido = { ok: true, estado: "novedad", caso };
  pintar("/ecommerce/recibir-paquetes?revisar=t1");
  const panel = await screen.findByRole("dialog", { name: "Revisar contenido" });
  const [short] = await within(panel).findAllByTestId("prenda-revision");
  expect(within(short).getByRole("button", { name: "✓ Llegó bien" })).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(within(short).getByRole("button", { name: "No llegó" }));
  fireEvent.change(within(short).getByLabelText("Comentario de SHORT NEGRO M"), { target: { value: "No venía" } });
  fireEvent.click(within(panel).getByRole("button", { name: "Guardar revisión" }));
  expect(await within(panel).findByText("Caso con novedad: una o más prendas no llegaron. No se puede generar la nota crédito.")).toBeInTheDocument();
  expect(within(panel).queryByRole("button", { name: "Generar nota crédito" })).not.toBeInTheDocument();
  cleanup();
  mocks.role = "tienda";
  respuestas.reverso_resumen_ticket = { ...caso, recepcion: { estado: "contenido_ok" } };
  pintar("/ecommerce/recibir-paquetes?revisar=t1");
  expect(await screen.findByText("Contenido OK. Ya se puede generar la nota crédito")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Generar nota crédito" })).not.toBeInTheDocument();
});

it("si la revisión responde ok = false muestra el mensaje", async () => {
  respuestas.reverso_resumen_ticket = { ...caso, prendas: prendas.map((p) => ({ ...p, revision: { resultado: "ok", comentario: null } })) };
  respuestas.revisar_contenido = { ok: false, mensaje: "Ya se generó la nota crédito; la revisión no se puede cambiar" };
  pintar("/ecommerce/recibir-paquetes?revisar=t1");
  const panel = await screen.findByRole("dialog", { name: "Revisar contenido" });
  fireEvent.click(await within(panel).findByRole("button", { name: "Guardar revisión" }));
  expect(await within(panel).findByRole("alert")).toHaveTextContent("Ya se generó la nota crédito; la revisión no se puede cambiar");
});

it("Mis paquetes lista los del usuario con ticket, cliente, hora y estado, y abre la revisión", async () => {
  mocks.tabla.mockImplementation(async (t: string) => t === "reverso_recepciones"
    ? { data: [{ ticket_id: "t1", estado: "novedad", escaneado_en: "2026-12-18T15:30:00+00:00" }], error: null }
    : { data: [{ ticket_id: "t1", referencia: "#R1400", cliente_nombre: "Ana Gómez" }], error: null });
  pintar();
  const fila = await screen.findByRole("button", { name: /#R1400 · Ana Gómez/ });
  expect(mocks.filtro).toHaveBeenCalledWith("reverso_recepciones", "asignado_a", "u1");
  expect(mocks.filtro).toHaveBeenCalledWith("reverso_tickets", "ticket_id", ["t1"]);
  expect(within(fila).getByText("18/12/2026 10:30")).toBeInTheDocument();
  expect(within(fila).getByText("Novedad")).toBeInTheDocument();
  fireEvent.click(fila);
  expect(await screen.findByRole("dialog", { name: "Revisar contenido" })).toBeInTheDocument();
});

describe("pestaña Casos", () => {
  const base = { bandeja: "por_atender", clase: "Talla", dias_abierto: 3, linea_tiempo: [{ paso: "Contenido revisado", hecho: false, dato: null, fecha: null }], prendas: [] };
  const casos = [
    { ...base, ticket_id: "t1", ticket: "#R1", cliente_nombre: "Ana Gómez", proxima_accion: "Revisar contenido", asignado_email: "Ana@monastery.co", nc_ns_numero: "CM100" },
    { ...base, ticket_id: "t2", ticket: "#R2", cliente_nombre: "Luis Mora", proxima_accion: "Novedad en el contenido", asignado_email: "otro@monastery.co" },
    { ...base, ticket_id: "t3", ticket: "#R3", cliente_nombre: "Sara Ruiz", proxima_accion: "Esperando paquete", asignado_email: null },
  ];
  const pintarCasos = (ruta = "/ecommerce/cambios-garantias") => {
    respuestas.casos_cambios_garantias = casos;
    return render(<QueryClientProvider client={cliente()}><MemoryRouter initialEntries={[ruta]}><CasosTab /></MemoryRouter></QueryClientProvider>);
  };

  it("muestra Asignado a con el nombre antes de la @, la novedad en rojo y filtra Mis casos", async () => {
    pintarCasos();
    const novedad = await screen.findByText("Novedad en el contenido");
    expect(novedad.className).toContain("text-red-600");
    expect(screen.getByText("Revisar contenido").className).not.toContain("text-red-600");
    expect(screen.getAllByTestId("asignado-a").map((e) => e.textContent)).toEqual(["Asignado a Ana", "Asignado a otro", "—"]);
    expect(screen.getByRole("button", { name: /Por atender\s*3/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Mis casos" }));
    await waitFor(() => expect(screen.queryByText("Luis Mora")).not.toBeInTheDocument());
    expect(screen.getByText("Ana Gómez")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Por atender\s*1/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Mis casos" })).toHaveAttribute("aria-pressed", "true");
  });

  it("el panel muestra el paso Contenido revisado y el botón Revisar contenido abre la misma revisión", async () => {
    pintarCasos("/ecommerce/cambios-garantias?caso=t1");
    const panel = await screen.findByRole("dialog");
    expect(await within(panel).findByText("Contenido revisado")).toBeInTheDocument();
    fireEvent.click(within(panel).getByRole("button", { name: "Revisar contenido" }));
    expect(await screen.findByRole("dialog", { name: "Revisar contenido" })).toBeInTheDocument();
    expect(llamadas("reverso_resumen_ticket")).toEqual([{ p_ticket_id: "t1" }]);
  });

  it("Calidad ve Revisar contenido, Gestionar cambio e Imprimir nota crédito, pero no Generar nota crédito", async () => {
    mocks.role = "calidad";
    mocks.invoke.mockResolvedValue({ data: { ok: true, prendas: [], gestiones: [] }, error: null });
    pintarCasos("/ecommerce/cambios-garantias?caso=t1");
    const panel = await screen.findByRole("dialog");
    await within(panel).findByRole("heading", { name: "Ana Gómez" });
    expect(within(panel).getByRole("button", { name: "Revisar contenido" })).toBeInTheDocument();
    expect(within(panel).getByRole("region", { name: "Gestionar cambio" })).toBeInTheDocument();
    expect(within(panel).getByRole("button", { name: "Imprimir nota crédito" })).toBeInTheDocument();
    expect(within(panel).queryByRole("button", { name: "Generar nota crédito" })).not.toBeInTheDocument();
  });

  it("Calidad recibe desde el detalle un caso que espera paquete con la guía opcional", async () => {
    mocks.role = "calidad";
    mocks.invoke.mockResolvedValue({ data: { ok: true, prendas: [], gestiones: [] }, error: null });
    pintarCasos("/ecommerce/cambios-garantias?caso=t3");
    const panel = await screen.findByRole("dialog");
    await within(panel).findByRole("heading", { name: "Sara Ruiz" });
    fireEvent.click(within(panel).getByRole("button", { name: "Recibir paquete" }));
    const recepcion = within(await screen.findByRole("dialog", { name: "Recibir paquete" }));
    fireEvent.change(recepcion.getByLabelText("Guía con la que llegó (opcional)"), { target: { value: "COORD3" } });
    fireEvent.click(recepcion.getByRole("button", { name: "Recibir paquete" }));
    expect(await screen.findByText(MENSAJE_RECIBIDO)).toBeInTheDocument();
    expect(llamadas("recibir_paquete")).toEqual([{ p_codigo: "#R3", p_guia_real: "COORD3" }]);
  });

  it("el botón Revisar contenido no sale en otras próximas acciones", async () => {
    pintarCasos("/ecommerce/cambios-garantias?caso=t3");
    const panel = await screen.findByRole("dialog");
    await within(panel).findByText("Contenido revisado");
    expect(within(panel).queryByRole("button", { name: "Revisar contenido" })).not.toBeInTheDocument();
  });
});

describe("recibir sin guía", () => {
  it("el escaneo normal nunca envía p_guia_real y la búsqueda envía la guía real o null", () => {
    expect(parametrosRecibir({ codigo: "700", esAdmin: false })).toEqual({ p_codigo: "700" });
    expect(parametrosRecibir({ codigo: "700", esAdmin: true, asignarA: "ps1", forzar: true })).toEqual({ p_codigo: "700", p_forzar: true, p_asignar_a: "ps1" });
    expect(parametrosRecibir({ codigo: "#R1", esAdmin: false, guiaReal: " G9 " })).toEqual({ p_codigo: "#R1", p_guia_real: "G9" });
    expect(parametrosRecibir({ codigo: "#R1", esAdmin: false, guiaReal: null })).toEqual({ p_codigo: "#R1", p_guia_real: null });
  });

  it("agrupa a los responsables por rol, sin grupos vacíos", () => {
    const lista = [{ user_id: "a", nombre: "A", email: null, rol: "calidad" }, { user_id: "b", nombre: "B", email: null, rol: "personal_shopper" }];
    expect(agruparResponsables(lista).map((g) => [g.label, g.personas.map((p) => p.user_id)])).toEqual([["Personal shopper", ["b"]], ["Calidad", ["a"]]]);
    expect(agruparResponsables([lista[1]]).map((g) => g.label)).toEqual(["Personal shopper"]);
  });

  it("el selector de admin agrupa personal shopper y calidad", async () => {
    mocks.role = "admin";
    pintar();
    const selector = await screen.findByRole("combobox", { name: "Asignar a" });
    await waitFor(() => expect(selector).toBeEnabled());
    fireEvent.click(selector);
    expect(await screen.findByRole("group", { name: "Personal shopper" })).toBeInTheDocument();
    expect(within(screen.getByRole("group", { name: "Calidad" })).getByRole("option", { name: "Carla Ruiz · carla.ruiz@monastery.co" })).toBeInTheDocument();
  });

  it("busca el caso, pide la guía con la que llegó y recibe con p_guia_real; avisa si es garantía", async () => {
    respuestas.recibir_paquete = { ...recibido, es_garantia: true };
    pintar();
    fireEvent.change(screen.getByLabelText(TEXTO_BUSCAR_SIN_GUIA), { target: { value: "ana gomez" } });
    fireEvent.click(screen.getByRole("button", { name: "Buscar caso" }));
    const lista = await screen.findByRole("list", { name: "Casos encontrados" });
    expect(llamadas("buscar_tickets_recepcion")).toEqual([{ p_texto: "ana gomez" }]);
    const tarjetas = within(lista).getAllByRole("button", { name: "Recibir este paquete" });
    expect(tarjetas).toHaveLength(2);
    expect(within(lista).getByText("Sin recibir")).toBeInTheDocument();
    expect(within(lista).getByText(/Ya recibido/)).toBeInTheDocument();
    expect(llamadas("recibir_paquete")).toEqual([]);

    fireEvent.click(tarjetas[0]);
    const dialogo = within(await screen.findByRole("dialog", { name: "Recibir este paquete" }));
    fireEvent.change(dialogo.getByLabelText("Guía con la que llegó (opcional)"), { target: { value: "COORD123" } });
    fireEvent.click(dialogo.getByRole("button", { name: "Recibir paquete" }));
    expect(await screen.findByText(MENSAJE_RECIBIDO)).toBeInTheDocument();
    expect(llamadas("recibir_paquete")).toEqual([{ p_codigo: "#R1400", p_guia_real: "COORD123" }]);
    expect(screen.getByText(AVISO_GARANTIA).className).toContain("amber");

    digitar("700");
    await waitFor(() => expect(llamadas("recibir_paquete")).toHaveLength(2));
    expect(llamadas("recibir_paquete")[1]).toEqual({ p_codigo: "700" });
  });

  it("sin guía real envía p_guia_real null y muestra el mensaje de la búsqueda cuando falla", async () => {
    pintar();
    fireEvent.change(screen.getByLabelText(TEXTO_BUSCAR_SIN_GUIA), { target: { value: "1270000" } });
    fireEvent.click(screen.getByRole("button", { name: "Buscar caso" }));
    fireEvent.click((await screen.findAllByRole("button", { name: "Recibir este paquete" }))[1]);
    fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Recibir paquete" }));
    await waitFor(() => expect(llamadas("recibir_paquete")).toEqual([{ p_codigo: "#R1401", p_guia_real: null }]));
    expect(screen.queryByText(AVISO_GARANTIA)).not.toBeInTheDocument();

    respuestas.buscar_tickets_recepcion = { ok: false, mensaje: "No tienes permiso para buscar casos" };
    fireEvent.change(screen.getByLabelText(TEXTO_BUSCAR_SIN_GUIA), { target: { value: "otra cosa" } });
    fireEvent.click(screen.getByRole("button", { name: "Buscar caso" }));
    expect(await screen.findByText("No tienes permiso para buscar casos")).toBeInTheDocument();
  });
});
