import { catalogoPublicoUrl } from "@/lib/catalogo";

export const RUTA_CRM = "/crm-tiendas";
export const ROL_CRM_TIENDA = "crm_tienda";
/** Roles que ven el módulo. */
export const ROLES_CRM = ["admin", "gerencia", "personal_shopper", ROL_CRM_TIENDA];
/** Roles que pueden crear activaciones comerciales. */
export const ROLES_ACTIVACION = ["admin", "gerencia"];
/** Roles que pueden subir piezas a la biblioteca; las tiendas solo eligen piezas existentes. */
export const ROLES_SUBIDA_PIEZA = ["admin", "gerencia", "marketing_vendedor"];
export type TiendaCrm = { id: string; nombre: string };
/** Respaldo del selector cuando no se puede leer la lista de tiendas activas. */
export const TIENDA_SHOWROOM: TiendaCrm = { id: "69531238615", nombre: "Showroom" };
/** Tiendas activas del CRM con el nombre de locations, ordenadas por nombre. */
export function tiendasConNombre(ids: string[], locations: { location_id: string; name: string | null }[]): TiendaCrm[] {
  const nombres = new Map(locations.map((l) => [String(l.location_id), l.name]));
  return [...new Set(ids.map(String))].map((id) => ({ id, nombre: nombres.get(id) || `Tienda ${id}` }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
}
/** Tienda del selector: la pedida si está activa; si no, Showroom o la primera de la lista. */
export const tiendaElegida = (tiendas: TiendaCrm[], pedida: string | null | undefined) =>
  (tiendas.find((t) => t.id === pedida) ?? tiendas.find((t) => t.id === TIENDA_SHOWROOM.id) ?? tiendas[0])?.id ?? "";
/** Nombre de la pestaña de catálogo: la tienda ve "mi tienda"; quien elige tienda ve su nombre. */
export const tituloCatalogoTienda = (soloTienda: boolean, nombre: string) => (soloTienda ? "Catálogo de mi tienda" : `Catálogo de ${nombre}`);
export const BUCKET_PIEZAS = "crm-piezas";
export const CLAVE_ASESORA = "crm_tiendas_asesora";
/** El modo prueba envía el mensaje al número de quien prueba; solo admin y gerencia. */
export const ROLES_PRUEBA = ["admin", "gerencia"];
export const CLAVE_NUMERO_PRUEBA = "crm_tiendas_numero_prueba";
/** Celular colombiano de 10 dígitos que empieza por 3, igual a lo que valida el servidor. */
export const numeroPruebaValido = (v: string) => /^3\d{9}$/.test(v);
export const TEXTO_ANULAR = "¿El mensaje no se envió? El cliente volverá a la lista y no contará en el límite del día.";

export const esRutaCrm = (pathname: string) => pathname === RUTA_CRM || pathname.startsWith(`${RUTA_CRM}/`);
/** La tienda consulta solo lo suyo: filtro fijo a su location_id y pantallas sin acciones. */
export const esSoloTienda = (role: string | undefined) => role === ROL_CRM_TIENDA;
/** Pantallas de consulta que la tienda abre tal cual; las que llevan tienda en la ruta se validan aparte. */
export const RUTAS_TIENDA = ["/ventas-vivo", "/rendimiento-vendedores", "/presupuestos", "/descuentos-tiendas", "/cambiar-clave"];
export const rutaMiTienda = (locationId: string) => `/tienda/${locationId}`;
export const rutaAsignacionTienda = (locationId: string) => `/asignacion/${locationId}`;
/**
 * Ruta a la que se debe llevar al usuario, o null si puede quedarse donde está.
 * La tienda solo entra a su CRM, a sus pantallas de consulta y a las rutas que llevan su propio location_id.
 */
export function rutaForzada(role: string | undefined, pathname: string, locationId?: string | number | null): string | null {
  if (!esSoloTienda(role)) return null;
  const ruta = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (esRutaCrm(ruta) || RUTAS_TIENDA.includes(ruta)) return null;
  const tienda = locationId == null ? "" : String(locationId);
  if (tienda) {
    if (ruta === rutaMiTienda(tienda) || ruta === rutaAsignacionTienda(tienda)) return null;
    if (ruta === "/asignacion") return rutaAsignacionTienda(tienda);
  }
  return RUTA_CRM;
}
/** Menú del rol tienda, en orden; las entradas con tienda en la ruta solo salen si el usuario tiene location_id. */
export function menuTienda(locationId?: string | number | null): { id: string; title: string; url: string }[] {
  const tienda = locationId == null ? "" : String(locationId);
  return [
    { id: "crm", title: "CRM Tiendas", url: RUTA_CRM },
    ...(tienda ? [{ id: "tienda", title: "Mi tienda", url: rutaMiTienda(tienda) }] : []),
    { id: "vivo", title: "Ventas en Vivo", url: "/ventas-vivo" },
    { id: "vendedores", title: "Vendedores", url: "/rendimiento-vendedores" },
    { id: "presupuesto", title: "Presupuesto", url: "/presupuestos" },
    ...(tienda ? [{ id: "asignacion", title: "Inventario asignado", url: rutaAsignacionTienda(tienda) }] : []),
    { id: "descuentos", title: "Descuentos", url: "/descuentos-tiendas" },
  ];
}
/** Nombre de la tienda en el reporte de descuentos: NetSuite la llama "TIENDAS FISICAS : MST X" y el reporte "MST X". */
export const tiendaEnDescuentos = (nombreNetsuite: string | null | undefined) =>
  (nombreNetsuite ?? "").split(" : ").pop()!.trim();
export const rutaInicial = (role: string | undefined) => (role === ROL_CRM_TIENDA ? RUTA_CRM : "/");

export type Nivel = "bajo" | "medio" | "alto";
export type ClienteCrm = {
  celular: string; nombre: string | null; compras_aqui: number | null; ticket: number | null;
  dias_sin_compra: number | null; nivel_bono: Nivel | null; bono_sugerido: number | null; compra_minima: number | null;
};
export type Freno = {
  puede: boolean; espera_seg: number; enviados_hora: number; max_hora: number;
  enviados_dia: number; max_dia: number; tope_dia: boolean;
};
export type Activacion = { id: number; nombre: string; activa: boolean };
export type Pieza = {
  id: string; tipo: "imagen" | "video"; activacion: string; activacion_id: number; mes: string;
  storage_path: string; mime: string; bytes: number; descripcion: string | null;
  creado_por: string | null; creado_en: string; usos: number;
};
export type Biblioteca = { activaciones: Activacion[]; meses: string[]; piezas: Pieza[] };
export type EnvioCrm = {
  id?: number | string; enviado_en: string; cliente: string | null; celular: string | null;
  enfoque: string | null; bono: number | null; compra_minima: number | null; asesora: string | null;
  activacion: string | null; abrio: boolean | null; aperturas: number | null; pidio: boolean | null;
  /** Descripción usada en una activación especial; solo existe si crm_enviados la entrega. */
  instruccion?: string | null;
  es_prueba?: boolean | null; anulado?: boolean | null; anulado_por?: string | null; puede_anular?: boolean | null;
};

/** Las pruebas y los anulados no son envíos reales: no entran en ninguna métrica. */
export const cuentaComoEnvio = (e: EnvioCrm) => !e.es_prueba && !e.anulado;

/** Totales de los envíos que entrega crm_enviados para la tienda visible, sin pruebas ni anulados. */
export function totalesEnviados(todos: EnvioCrm[]) {
  const envios = todos.filter(cuentaComoEnvio);
  const enviados = envios.length;
  const abrieron = envios.filter((e) => e.abrio).length;
  const pidieron = envios.filter((e) => e.pidio).length;
  const pct = (n: number) => enviados ? Math.round((n / enviados) * 100) : 0;
  return { enviados, abrieron, pidieron, pctAbrio: pct(abrieron), pctPidio: pct(pidieron) };
}

/** Fecha del envío en Bogotá: dd/mm hh:mm. */
export function fechaHoraEnvio(iso: string | null | undefined): string {
  if (!iso) return "—";
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return "—";
  const partes = new Intl.DateTimeFormat("es-CO", {
    timeZone: "America/Bogota", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(fecha);
  const parte = (tipo: Intl.DateTimeFormatPartTypes) => partes.find((p) => p.type === tipo)?.value ?? "";
  return `${parte("day")}/${parte("month")} ${parte("hour")}:${parte("minute")}`;
}

/** Valores que se envían como enfoque a crm-mensaje y crm_registrar_envio. */
export const ENFOQUES = [
  { id: "bono", label: "Bono", descripcion: "Un bono para que vuelva a comprar" },
  { id: "prepedido", label: "Pre-pedido para recoger", descripcion: "Aparta por el catálogo y recoge en tienda" },
  { id: "novedades", label: "Novedades", descripcion: "Lo nuevo que llegó a la tienda" },
  { id: "especial", label: "Activación especial", descripcion: "Un evento o campaña de la tienda" },
] as const;
/** Largo máximo de la descripción de una activación especial. */
export const MAX_INSTRUCCION = 400;
export type Enfoque = (typeof ENFOQUES)[number]["id"];

/** Celular con los 4 dígitos del medio ocultos: 300 •••• 567. */
export function celularOculto(cel: string | null | undefined): string {
  let d = (cel ?? "").replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("57")) d = d.slice(2);
  if (d.length < 8) return "••••";
  return `${d.slice(0, 3)} •••• ${d.slice(7)}`;
}

/** Rangos de días sin comprar; "Dormidos" es más de 180. */
export const RANGOS_DIAS = [
  { id: "todos", label: "Todos", min: null, max: null },
  { id: "30-60", label: "30–60 d", min: 30, max: 60 },
  { id: "61-90", label: "61–90 d", min: 61, max: 90 },
  { id: "91-120", label: "91–120 d", min: 91, max: 120 },
  { id: "121-180", label: "121–180 d", min: 121, max: 180 },
  { id: "dormidos", label: "Dormidos +180 d", min: 181, max: null },
] as const;
export const NIVELES = [
  { id: "todos", label: "Todos" }, { id: "bajo", label: "Bajo" }, { id: "medio", label: "Medio" }, { id: "alto", label: "Alto" },
] as const;
export const ORDENES = [
  { id: "prioridad", label: "Prioridad" },
  { id: "dias", label: "Más días sin comprar" },
  { id: "ticket", label: "Mayor ticket" },
] as const;

const diasDe = (c: ClienteCrm) => Number(c.dias_sin_compra) || 0;
export const esDormido = (c: ClienteCrm) => diasDe(c) > 180;
function enRango(dias: number, rango: string): boolean {
  const r = RANGOS_DIAS.find((x) => x.id === rango);
  if (!r) return true;
  return (r.min === null || dias >= r.min) && (r.max === null || dias <= r.max);
}

export type FiltrosClientes = { nivel: string; rango: string; q: string };
const sinTildes = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export function filtrarClientes(cs: ClienteCrm[], f: FiltrosClientes): ClienteCrm[] {
  const q = sinTildes(f.q.trim());
  return cs.filter((c) => {
    if (f.nivel && f.nivel !== "todos" && c.nivel_bono !== f.nivel) return false;
    if (!enRango(diasDe(c), f.rango)) return false;
    return !q || sinTildes(c.nombre ?? "").includes(q);
  });
}
/** Cuántos clientes quedarían en cada rango de días, con el nivel y la búsqueda ya aplicados. */
export function conteosRango(cs: ClienteCrm[], f: { nivel: string; q: string }): Record<string, number> {
  const base = filtrarClientes(cs, { ...f, rango: "todos" });
  return Object.fromEntries(RANGOS_DIAS.map((r) => [r.id, base.filter((c) => enRango(diasDe(c), r.id)).length]));
}
/** "prioridad" conserva el orden que entrega crm_segmento (valor comprado en la tienda). */
export function ordenarClientes(cs: ClienteCrm[], orden: string): ClienteCrm[] {
  if (orden === "dias") return [...cs].sort((a, b) => diasDe(b) - diasDe(a));
  if (orden === "ticket") return [...cs].sort((a, b) => (Number(b.ticket) || 0) - (Number(a.ticket) || 0));
  return cs;
}
/** Iniciales para el avatar: primera letra de las dos primeras palabras. */
export function iniciales(nombre: string | null | undefined): string {
  const p = (nombre ?? "").trim().split(/\s+/).filter(Boolean);
  return p.length ? (p[0][0] + (p[1]?.[0] ?? "")).toUpperCase() : "?";
}
/** Envíos de los últimos 7 días y cuántos abrieron el catálogo; pct es null si no hubo envíos. */
export function aperturas7d(envios: EnvioCrm[], ahoraMs: number) {
  const desde = ahoraMs - 7 * 24 * 60 * 60 * 1000;
  const recientes = envios.filter(cuentaComoEnvio).filter((e) => { const t = new Date(e.enviado_en).getTime(); return t >= desde && t <= ahoraMs; });
  const abrieron = recientes.filter((e) => e.abrio).length;
  return { total: recientes.length, abrieron, pct: recientes.length ? Math.round((abrieron / recientes.length) * 100) : null };
}

/** Segundos que faltan para poder enviar, descontando el tiempo desde que llegó el dato. */
export const segundosRestantes = (esperaSeg: number, recibidoMs: number, ahoraMs: number) =>
  Math.max(0, Math.ceil((Number(esperaSeg) || 0) - Math.max(0, ahoraMs - recibidoMs) / 1000));
export function mmss(seg: number): string {
  const s = Math.max(0, Math.floor(seg));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}
export const puedeEnviar = (f: Freno | null | undefined, restante: number) => !!f && !f.tope_dia && restante <= 0;

/** Texto para la asesora cuando crm_registrar_envio no deja enviar. */
export function mensajeMotivo(motivo: string | null | undefined): string {
  if (motivo === "tope_dia") return "Se alcanzó el máximo de hoy";
  if (motivo === "cooldown") return "A este cliente ya se le escribió hace poco";
  if (motivo === "espera") return "Todavía hay que esperar para enviar el siguiente";
  return motivo ? `No se pudo registrar el envío: ${motivo}` : "No se pudo registrar el envío";
}

/** Misma ruta del catálogo de personal shopper, con el token del destinatario. */
export const enlaceCatalogo = (slug: string, token: string) => `${catalogoPublicoUrl(slug)}?r=${token}`;
/** Enlace real de WhatsApp: lo abre la asesora con su propio clic, nunca el código. */
export const urlWhatsapp = (celular: string, mensaje: string) =>
  `https://api.whatsapp.com/send?phone=${celular.replace(/\D/g, "")}&text=${encodeURIComponent(mensaje)}`;

const montoONull = (v: string) => { const n = Number(String(v).replace(/\D/g, "")); return n > 0 ? n : null; };
/** Bono y compra mínima solo viajan cuando el enfoque es Bono. */
export function montosEnvio(enfoque: Enfoque, bono: string, compraMinima: string) {
  return enfoque === "bono"
    ? { bono: montoONull(bono), compra_minima: montoONull(compraMinima) }
    : { bono: null, compra_minima: null };
}
export function cuerpoMensaje(v: {
  location: string; celular: string; enfoque: Enfoque; bono: string; compraMinima: string;
  enlace: string; asesora: string; pieza: Pieza | null; instruccion?: string;
}) {
  return {
    location_id: v.location, celular: v.celular, enfoque: v.enfoque, ...montosEnvio(v.enfoque, v.bono, v.compraMinima),
    enlace: v.enlace, asesora_nombre: v.asesora.trim(), con_pieza: !!v.pieza, activacion: v.pieza?.activacion ?? null,
    // La descripción de la activación solo viaja con el enfoque especial.
    ...(v.enfoque === "especial" ? { instruccion: (v.instruccion ?? "").trim() } : {}),
  };
}

const MB = 1024 * 1024;
const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "video/mp4": "mp4" };
/** Devuelve el motivo por el que el archivo no sirve, o null si se puede subir. */
export function validarArchivoPieza(f: { type: string; size: number } | null | undefined): string | null {
  if (!f) return "Escoge un archivo";
  if (!EXT[f.type]) return "Formato no permitido: usa una imagen JPG, PNG o WebP, o un video MP4";
  if (f.type === "video/mp4") return f.size > 16 * MB ? "El video supera 16 MB" : null;
  return f.size > 5 * MB ? "La imagen supera 5 MB" : null;
}
/** <yyyy-mm>/<uuid>.<ext>, con el mes en hora de Bogotá. */
export function rutaPieza(fecha: Date, uuid: string, mime: string): string {
  return `${mesBogota(fecha)}/${uuid}.${EXT[mime] ?? "bin"}`;
}
/** yyyy-mm en hora de Bogotá. */
export function mesBogota(fecha: Date): string {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota", year: "numeric", month: "2-digit" }).formatToParts(fecha);
  const parte = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  return `${parte("year")}-${parte("month")}`;
}
/** La pieza pertenece al mes en curso (su campo mes empieza por yyyy-mm). */
export const esPiezaDelMes = (mes: string | null | undefined, fecha: Date) => String(mes ?? "").startsWith(mesBogota(fecha));

const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
/** "2026-12-01" → "Diciembre 2026", sin pasar por zonas horarias. */
export function etiquetaMes(mes: string): string {
  const [a, m] = mes.split("-");
  return MESES[Number(m) - 1] ? `${MESES[Number(m) - 1]} ${a}` : mes;
}
export const fechaCorta = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleDateString("es-CO", { timeZone: "America/Bogota", day: "2-digit", month: "short", year: "numeric" }) : "";
