import { catalogoPublicoUrl } from "@/lib/catalogo";

export const RUTA_CRM = "/crm-tiendas";
export const ROL_CRM_TIENDA = "crm_tienda";
/** Roles que ven el módulo. */
export const ROLES_CRM = ["admin", "gerencia", "personal_shopper", ROL_CRM_TIENDA];
/** Roles que pueden crear activaciones comerciales. */
export const ROLES_ACTIVACION = ["admin", "gerencia"];
/** Tiendas disponibles en el selector (por ahora solo Showroom). */
export const TIENDAS_CRM = [{ id: "69531238615", nombre: "Showroom" }];
export const BUCKET_PIEZAS = "crm-piezas";
export const CLAVE_ASESORA = "crm_tiendas_asesora";

export const esRutaCrm = (pathname: string) => pathname === RUTA_CRM || pathname.startsWith(`${RUTA_CRM}/`);
/** Ruta a la que se debe llevar al usuario, o null si puede quedarse donde está. */
export const rutaForzada = (role: string | undefined, pathname: string) =>
  role === ROL_CRM_TIENDA && !esRutaCrm(pathname) ? RUTA_CRM : null;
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
};

/** Totales de los envíos que entrega crm_enviados para la tienda visible. */
export function totalesEnviados(envios: EnvioCrm[]) {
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
  { id: "bono", label: "Bono" },
  { id: "prepedido", label: "Pre-pedido para recoger en tienda" },
  { id: "novedades", label: "Novedades" },
] as const;
export type Enfoque = (typeof ENFOQUES)[number]["id"];

/** Celular con los 4 dígitos del medio ocultos: 300 •••• 567. */
export function celularOculto(cel: string | null | undefined): string {
  let d = (cel ?? "").replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("57")) d = d.slice(2);
  if (d.length < 8) return "••••";
  return `${d.slice(0, 3)} •••• ${d.slice(7)}`;
}

export type FiltrosClientes = { nivel: string; diasMin: string; diasMax: string; q: string };
const sinTildes = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const numero = (v: string) => (v.trim() === "" || Number.isNaN(Number(v)) ? null : Number(v));
export function filtrarClientes(cs: ClienteCrm[], f: FiltrosClientes): ClienteCrm[] {
  const q = sinTildes(f.q.trim());
  const min = numero(f.diasMin);
  const max = numero(f.diasMax);
  return cs.filter((c) => {
    const dias = Number(c.dias_sin_compra) || 0;
    if (f.nivel && f.nivel !== "todos" && c.nivel_bono !== f.nivel) return false;
    if (min !== null && dias < min) return false;
    if (max !== null && dias > max) return false;
    return !q || sinTildes(c.nombre ?? "").includes(q);
  });
}

export const textoFreno = (f: Freno) =>
  `Enviados hoy ${f.enviados_dia}/${f.max_dia} · esta hora ${f.enviados_hora}/${f.max_hora}`;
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
export const urlWhatsappWeb = (celular: string, mensaje: string) =>
  `https://web.whatsapp.com/send?phone=${celular.replace(/\D/g, "")}&text=${encodeURIComponent(mensaje)}`;

const montoONull = (v: string) => { const n = Number(String(v).replace(/\D/g, "")); return n > 0 ? n : null; };
/** Bono y compra mínima solo viajan cuando el enfoque es Bono. */
export function montosEnvio(enfoque: Enfoque, bono: string, compraMinima: string) {
  return enfoque === "bono"
    ? { bono: montoONull(bono), compra_minima: montoONull(compraMinima) }
    : { bono: null, compra_minima: null };
}
export function cuerpoMensaje(v: {
  location: string; celular: string; enfoque: Enfoque; bono: string; compraMinima: string;
  enlace: string; asesora: string; pieza: Pieza | null;
}) {
  return {
    location_id: v.location, celular: v.celular, enfoque: v.enfoque, ...montosEnvio(v.enfoque, v.bono, v.compraMinima),
    enlace: v.enlace, asesora_nombre: v.asesora.trim(), con_pieza: !!v.pieza, activacion: v.pieza?.activacion ?? null,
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
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota", year: "numeric", month: "2-digit" }).formatToParts(fecha);
  const parte = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  return `${parte("year")}-${parte("month")}/${uuid}.${EXT[mime] ?? "bin"}`;
}

const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
/** "2026-12-01" → "Diciembre 2026", sin pasar por zonas horarias. */
export function etiquetaMes(mes: string): string {
  const [a, m] = mes.split("-");
  return MESES[Number(m) - 1] ? `${MESES[Number(m) - 1]} ${a}` : mes;
}
export const fechaCorta = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleDateString("es-CO", { timeZone: "America/Bogota", day: "2-digit", month: "short", year: "numeric" }) : "";
