/** Reglas puras de "Recibir paquetes" y de la revisión de contenido de Cambios y Garantías. */
export const FORMATOS_DETECTOR = ["code_128", "code_39", "itf", "qr_code", "data_matrix", "pdf417"] as const;
export const AVISO_FRANJA = "Pon el código de barras dentro de la franja";
export const AVISO_NO_LEE = "¿No lee? Acerca la guía, evita reflejos o toma una foto";

/** Diagnóstico bajo el video: resolución real de la cámara y, tras 10 segundos sin lectura, el consejo. */
export function textoDiagnostico(ancho: number | null | undefined, alto: number | null | undefined, lento: boolean): string {
  const camara = ancho && alto ? `cámara ${ancho}×${alto}` : "abriendo cámara";
  return lento ? `${AVISO_NO_LEE} (${camara})` : `Leyendo… (${camara})`;
}
export const ERROR_FOTO_GUIA = "No pudimos leer el código. Escribe el número de guía (está debajo del código de barras)";

/** Convierte los errores técnicos de getUserMedia en una acción clara para quien recibe. */
export function mensajeErrorCamara(error: unknown): string {
  const e = error as { name?: string; message?: string } | null;
  const nombre = String(e?.name ?? "");
  const texto = String(e?.message ?? error ?? "").toLowerCase();
  if (["NotAllowedError", "PermissionDeniedError", "SecurityError"].includes(nombre) || /permission|permiso|denied/.test(texto)) {
    return "Activa el permiso de cámara para Selliq en tu navegador";
  }
  if (["NotReadableError", "TrackStartError", "AbortError"].includes(nombre) || /already in use|ocupada|could not start video/.test(texto)) {
    return "La cámara está ocupada por otra aplicación. Ciérrala y vuelve a intentarlo.";
  }
  if (["NotFoundError", "DevicesNotFoundError", "OverconstrainedError", "NotSupportedError"].includes(nombre) || /not found|no camera|sin cámara|not supported/.test(texto)) {
    return "No encontramos una cámara disponible en este navegador. Escribe el número de guía abajo.";
  }
  return "No pudimos abrir la cámara. Revisa el permiso e inténtalo de nuevo, o escribe el número de guía abajo.";
}

export const ACCION_REVISAR = "Revisar contenido";
export const ACCION_NOVEDAD = "Novedad en el contenido";
/** Revisar no habilita Generar nota crédito: son permisos independientes. */
export const rolPuedeRevisarContenido = (role: string | null | undefined) =>
  ["admin", "finanzas", "personal_shopper", "calidad"].includes(role ?? "");

export type Resultado = "ok" | "defecto" | "no_llego";
export const RESULTADOS: { key: Resultado; label: string }[] = [
  { key: "ok", label: "✓ Llegó bien" },
  { key: "defecto", label: "Defecto" },
  { key: "no_llego", label: "No llegó" },
];

export type PrendaResumen = {
  producto_id: string; sku?: string | null; nombre?: string | null; motivo?: string | null; grupo?: string | null;
  comentario?: string | null; revision?: { resultado?: string | null; comentario?: string | null } | null;
};
export type Recepcion = {
  estado?: string | null;
  notas?: string | null;
  asignado_email?: string | null;
  escaneado_por_email?: string | null;
  escaneado_en?: string | null;
};
export type ResumenTicket = {
  ticket_id: string; ticket?: string | null; cliente?: string | null; telefono?: string | null; pedido?: string | number | null;
  guia?: string | null; url_reverso?: string | null; nc_ns_numero?: string | null;
  recepcion?: Recepcion | null; prendas?: PrendaResumen[] | null; es_garantia?: boolean | null;
};
export type RespuestaRecibir = {
  ok?: boolean | null; motivo?: string | null; mensaje?: string | null; puede_forzar?: boolean | null;
  caso?: ResumenTicket | null; tickets?: ResumenTicket[] | null; es_garantia?: boolean | null;
};

export const TEXTO_BUSCAR_SIN_GUIA = "¿No tiene la guía de Reversso? Busca por #R, pedido, cédula, correo, celular o nombre";
export const AVISO_GARANTIA = "Es GARANTÍA: la revisa y gestiona Calidad";
export type CasoBusqueda = ResumenTicket & { tipo?: string | null; rechazado?: boolean | null; creado_en?: string | null };
export type RespuestaBusqueda = { ok?: boolean | null; mensaje?: string | null; casos?: CasoBusqueda[] | null };

/** La garantía puede venir marcada en la respuesta o dentro del caso. */
export const esGarantia = (r: { es_garantia?: boolean | null; caso?: { es_garantia?: boolean | null } | null } | null | undefined) =>
  r?.es_garantia === true || r?.caso?.es_garantia === true;

/**
 * Parámetros de recibir_paquete. Solo admin envía p_asignar_a, y p_guia_real solo viaja cuando el paquete
 * se recibe desde la búsqueda sin guía (guiaReal distinto de undefined); el escaneo normal nunca lo envía.
 */
export function parametrosRecibir(v: { codigo: string; forzar?: boolean; esAdmin: boolean; asignarA?: string | null; guiaReal?: string | null }) {
  const p: Record<string, unknown> = { p_codigo: v.codigo };
  if (v.forzar) p.p_forzar = true;
  if (v.esAdmin) p.p_asignar_a = v.asignarA ?? null;
  if (v.guiaReal !== undefined) p.p_guia_real = v.guiaReal?.trim() || null;
  return p;
}

export type Responsable = { user_id: string; nombre: string | null; email: string | null; rol?: string | null };
const GRUPOS_RESPONSABLES = [{ rol: "personal_shopper", label: "Personal shopper" }, { rol: "calidad", label: "Calidad" }];
/** Agrupa a quién se puede asignar un caso por rol, en orden fijo y sin grupos vacíos. */
export function agruparResponsables(lista: Responsable[] | null | undefined): { label: string; personas: Responsable[] }[] {
  return GRUPOS_RESPONSABLES
    .map((g) => ({ label: g.label, personas: (lista ?? []).filter((p) => p.rol === g.rol) }))
    .filter((g) => g.personas.length > 0);
}
export type RespuestaRevision = { ok?: boolean | null; estado?: string | null; mensaje?: string | null; caso?: ResumenTicket | null };
export type Marca = { resultado: Resultado | null; comentario: string };
export type Marcas = Record<string, Marca>;

const esResultado = (v: unknown): v is Resultado => v === "ok" || v === "defecto" || v === "no_llego";
const sinTildes = (v: unknown) => String(v ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** Marcas de partida: la revisión ya guardada de cada prenda sale preseleccionada. */
export function marcasIniciales(prendas: PrendaResumen[] | null | undefined): Marcas {
  const m: Marcas = {};
  (prendas ?? []).forEach((p) => {
    m[p.producto_id] = { resultado: esResultado(p.revision?.resultado) ? p.revision!.resultado as Resultado : null, comentario: p.revision?.comentario ?? "" };
  });
  return m;
}

/** Aviso "Diferente a lo que reportó el cliente": garantía que llegó bien, o talla que llegó con defecto. */
export function difiereDelCliente(grupo: string | null | undefined, resultado: Resultado | null): boolean {
  const g = sinTildes(grupo);
  return (g.includes("garant") && resultado === "ok") || (g.includes("talla") && resultado === "defecto");
}

/** El comentario de la prenda es obligatorio si es "Defecto" o "No llegó". */
export const comentarioObligatorio = (r: Resultado | null) => r === "defecto" || r === "no_llego";

/** Guardar exige resultado en todas las prendas y comentario donde es obligatorio. */
export function puedeGuardarRevision(prendas: PrendaResumen[] | null | undefined, marcas: Marcas): boolean {
  const lista = prendas ?? [];
  return lista.length > 0 && lista.every((p) => {
    const m = marcas[p.producto_id];
    return !!m?.resultado && (!comentarioObligatorio(m.resultado) || m.comentario.trim() !== "");
  });
}

export function cuerpoRevision(ticketId: string, prendas: PrendaResumen[] | null | undefined, marcas: Marcas, notas: string) {
  return {
    p_ticket_id: ticketId,
    p_prendas: (prendas ?? []).map((p) => ({
      producto_id: p.producto_id, resultado: marcas[p.producto_id]?.resultado ?? null, comentario: marcas[p.producto_id]?.comentario.trim() ?? "",
    })),
    p_notas: notas.trim() || null,
  };
}

const ESTADOS: Record<string, string> = { revisar_contenido: "Revisar contenido", contenido_ok: "Contenido OK", novedad: "Novedad" };
export const etiquetaRecepcion = (e: string | null | undefined) => ESTADOS[e ?? ""] ?? (e || "—");
export function claseRecepcion(e: string | null | undefined): string {
  if (e === "contenido_ok") return "bg-emerald-100 text-emerald-800 border-emerald-200";
  if (e === "novedad") return "bg-red-100 text-red-800 border-red-200";
  return "bg-amber-100 text-amber-800 border-amber-200";
}

/** "Asignado a": solo el nombre antes de la @. */
export const nombreAsignado = (email: string | null | undefined) => String(email ?? "").split("@")[0].trim();
export const esMiCaso = (asignado: string | null | undefined, correo: string | null | undefined) =>
  !!asignado && !!correo && asignado.trim().toLowerCase() === correo.trim().toLowerCase();

/** Fecha y hora de escaneo en Bogotá: dd/mm/aaaa hh:mm. */
export function horaEscaneo(s: string | null | undefined): string {
  const d = s ? new Date(s) : null;
  if (!d || isNaN(d.getTime())) return "—";
  return d.toLocaleString("es-CO", { timeZone: "America/Bogota", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }).replace(",", "");
}
