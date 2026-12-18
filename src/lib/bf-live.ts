import type { UserPermission } from "@/hooks/useUserPermissions";

export const BF_REFRESH_INTERVAL = 20_000;
export const VV_NORMAL_REFRESH_INTERVAL = 60_000;
export type VvMode = "evento" | "normal";
export type VvEventConfig = { id: number; nombre: string; inicio: string; fin: string; meta: number | null; hito_celebracion: number; sonido: boolean };
/** Event mode refreshes every 20 s, normal mode every 60 s. */
export function vvRefreshInterval(modo: VvMode | undefined) { return modo === "evento" ? BF_REFRESH_INTERVAL : VV_NORMAL_REFRESH_INTERVAL; }
export function vvMilestoneKey(eventId: number | string) { return `vv_hito_${eventId}`; }
/** Sound plays only when the event allows it and the user turned the speaker on. */
export function vvSoundEnabled(modo: VvMode | undefined, config: VvEventConfig | null | undefined, userUnmuted: boolean) {
  return modo === "evento" && Boolean(config?.sonido) && userUnmuted;
}
/** Event progress against its goal; null when the event has no goal. */
export function vvEventGoalPct(venta: number, meta: number | null | undefined) {
  const m = Number(meta) || 0;
  if (meta === null || meta === undefined || m <= 0) return null;
  return Math.max(0, (Number(venta) || 0) / m * 100);
}
export type LiveOrder = { hora: string; venta: number; canal: string };
export type BfBudgetAmount = { vendido: number; presupuesto: number; falta: number; pct: number };
export type BfBudgetGroup = BfBudgetAmount & { grupo: "Tiendas" | "Ecommerce"; detalle: (BfBudgetAmount & { nombre: string })[] };
export type BfToday = {
  tiendas_venta: number; tiendas_pedidos: number;
  online_venta: number; online_pedidos: number;
  online_ayer_misma_hora: number; online_ayer: number;
  tiendas_ayer: number; dias_restantes: number; ritmo_necesario_dia: number;
  meta_dia?: number; online_pedidos_min?: number; tiendas_pedidos_min?: number;
  tiendas_comparativo?: { var_pct: number | null } | null;
  ranking_tiendas?: { tienda: string; venta: number; pedidos: number; var_pct?: number | null }[];
};

/** Tiendas whose position improved (lower index) vs the previous ranking. */
export function risenStores(prev: string[], next: string[]) {
  const before = new Map(prev.map((t, i) => [t, i]));
  return new Set(next.filter((t, i) => before.has(t) && i < (before.get(t) as number)));
}
export interface BfLiveData {
  ahora: string; evento_inicio: string; evento_fin: string;
  hoy: BfToday;
  presupuesto_bloques: { general: BfBudgetAmount; grupos: BfBudgetGroup[] };
  evento: { pedidos: number; compradores: number; articulos: number; venta_neta: number; ticket_promedio: number; por_canal: { canal: string; venta: number; pedidos: number }[] };
  online_vivo: { pedidos_min_15: number; articulos_min_15: number; venta_ultima_hora: number; pedidos_hoy: number; venta_hoy: number; serie_60min: { min: string; pedidos: number }[]; ultimos_pedidos: LiveOrder[] };
  por_zona: { zona: string; venta: number; pedidos: number }[];
  top_tiendas: { tienda: string; venta: number; pedidos: number }[];
  top_productos: { producto: string; unidades: number; venta: number; imagen: string | null }[];
  top_categorias: { categoria: string; unidades: number; venta: number }[];
  tiendas_actualizadas_hasta: string | null;
  modo?: VvMode;
  evento_config?: VvEventConfig | null;
}

export function canViewVentasVivo(permissions: UserPermission[] = [], isAdmin = false) {
  return isAdmin || permissions.some(p => p.granted && p.module_key === "dashboards.ventas_vivo" && p.action_key === "view");
}

export function canConfigureVentasVivo(permissions: UserPermission[] = [], isAdmin = false) {
  return isAdmin || permissions.some(p => p.granted && (
    (p.module_key === "dashboards.ventas_vivo" && p.action_key === "configurar") ||
    (p.module_key === "ecommerce.precios" && p.action_key === "edit")
  ));
}

export function liveMoney(value: number, compact = true) {
  const amount = Number(value) || 0;
  if (compact && Math.abs(amount) >= 1_000_000) {
    return `$${(amount / 1_000_000).toLocaleString("es-CO", { minimumFractionDigits: 0, maximumFractionDigits: Math.abs(amount) >= 1_000_000_000 ? 0 : 1 })} M`;
  }
  return `$${Math.round(amount).toLocaleString("es-CO")}`;
}

export function budgetMoney(value: number) {
  return `$${(value / 1_000_000).toLocaleString("es-CO", { maximumFractionDigits: 0 })} M`;
}

export function expectedMonthProgress(now: number) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Bogota", year: "numeric", month: "numeric", day: "numeric" }).formatToParts(now);
  const part = (type: string) => Number(parts.find(p => p.type === type)?.value);
  const days = new Date(Date.UTC(part("year"), part("month"), 0)).getUTCDate();
  return part("day") / days * 100;
}

export function budgetPace(pct: number, expected: number) {
  return pct >= expected ? "success" : pct >= expected - 5 ? "warning" : "destructive";
}

export function countdown(end: string, now: number) {
  const remaining = Math.max(0, Math.floor((Date.parse(end) - now) / 1000)) || 0;
  return [Math.floor(remaining / 86400), Math.floor(remaining / 3600) % 24, Math.floor(remaining / 60) % 60, remaining % 60];
}

export function bogotaTime(value: string | number | null, seconds = false) {
  if (value === null) return "Sin actualización";
  // SQL time-only values already represent the RPC's local hour.
  if (typeof value === "string" && /^\d{2}:\d{2}/.test(value)) return value.slice(0, seconds ? 8 : 5);
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "—";
  return date.toLocaleTimeString("es-CO", { timeZone: "America/Bogota", hour: "2-digit", minute: "2-digit", ...(seconds ? { second: "2-digit" } : {}), hour12: false });
}

export function isNewOrder(previous: LiveOrder | undefined, next: LiveOrder | undefined) {
  return Boolean(previous && next && (previous.hora !== next.hora || previous.venta !== next.venta));
}

export function productThumbnail(image: string) {
  try {
    const url = new URL(image);
    url.searchParams.set("width", "200");
    return url.toString();
  } catch { return image; }
}
export const BF_MILESTONE = 100_000_000;
export const BF_MILESTONE_KEY = "bf_ultimo_hito";
export function salesMilestone(total: number, step = BF_MILESTONE) { const st = Number(step) > 0 ? Number(step) : BF_MILESTONE; return Math.max(0, Math.floor((Number(total) || 0) / st)); }
/** Decide whether to celebrate: first load (no saved value) stores without celebrating; jumps celebrate once with the highest milestone. */
export function milestoneStep(saved: number | null, total: number, step = BF_MILESTONE): { save: number | null; celebrate: number | null } {
  const current = salesMilestone(total, step);
  if (saved === null) return { save: current, celebrate: null };
  if (current > saved) return { save: current, celebrate: current };
  return { save: null, celebrate: null };
}
export function milestoneLabel(hito: number, step = BF_MILESTONE) { const st = Number(step) > 0 ? Number(step) : BF_MILESTONE; return `¡$${(hito * st / 1_000_000).toLocaleString("es-CO", { maximumFractionDigits: 1 })} MILLONES!`; }

/** Total sold today across physical stores and online. */
export function todayTotal(hoy: BfToday) {
  return (Number(hoy.tiendas_venta) || 0) + (Number(hoy.online_venta) || 0);
}

/** Percentage of the daily pace goal already reached; a missing goal never divides by zero. */
export function todayPacePct(vendido: number, ritmoNecesarioDia: number) {
  const ritmo = Number(ritmoNecesarioDia) || 0;
  if (ritmo <= 0) return 0;
  return Math.max(0, (Number(vendido) || 0) / ritmo * 100);
}

/** Green only once the day's goal is reached; golden while still below it. */
export function todayPaceTone(pct: number) {
  return pct >= 100 ? "success" : "warning";
}

/** Growth against yesterday at the same hour; null when there is no yesterday reference to compare with. */
export function onlineVsYesterdayPct(onlineVenta: number, onlineAyerMismaHora: number) {
  const base = Number(onlineAyerMismaHora) || 0;
  if (base <= 0) return null;
  return ((Number(onlineVenta) || 0) - base) / base * 100;
}

/** Growth against yesterday at the same hour as reported by the RPC; null when there is no reference yet. */
export function storeVsYesterdayPct(comparativo: { var_pct: number | null } | null | undefined) {
  const pct = comparativo?.var_pct;
  if (pct === null || pct === undefined || !Number.isFinite(Number(pct))) return null;
  return Number(pct);
}

/** Percent with Colombian separators, e.g. 25 -> "25%", -8.25 -> "8,3%". */
export function bfPercent(pct: number) {
  return `${Math.abs(Number(pct) || 0).toLocaleString("es-CO", { maximumFractionDigits: 1 })}%`;
}

/** "▲ +25%" / "▼ -40%" arrow text used by the HOY cards. */
export function bfDeltaLabel(pct: number) {
  return `${pct >= 0 ? "▲ +" : "▼ -"}${bfPercent(pct)}`;
}

/** Ranking chip: green when the store grew, red when it fell, muted when it had not sold at this hour yesterday. */
export function bfRankingDeltaChip(varPct: number | null | undefined): { label: string; tone: "success" | "destructive" | "muted"; title?: string } {
  if (varPct === null || varPct === undefined || !Number.isFinite(Number(varPct))) return { label: "sin dato ayer", tone: "muted", title: "Ayer a esta hora la tienda no tenía ventas; no hay con qué comparar." };
  const pct = Number(varPct);
  return pct >= 0
    ? { label: `▲ ${bfPercent(pct)}`, tone: "success" }
    : { label: `▼ ${bfPercent(pct)}`, tone: "destructive" };
}

/** Current month name in Bogota, in Spanish lowercase, e.g. "diciembre". */
export function bogotaMonthLabel(now: number) {
  return new Intl.DateTimeFormat("es-CO", { timeZone: "America/Bogota", month: "long" }).format(now).toLocaleLowerCase("es-CO");
}

/** Bogota date for the section title, e.g. "sábado 28 nov". */
export function bogotaDayLabel(now: number) {
  const parts = new Intl.DateTimeFormat("es-CO", { timeZone: "America/Bogota", weekday: "long", day: "numeric", month: "short" }).formatToParts(now);
  const part = (type: string) => parts.find(p => p.type === type)?.value ?? "";
  return `${part("weekday")} ${part("day")} ${part("month")}`;
}

/** "2026-11-27T09:00" typed in Bogota time -> ISO instant with the -05:00 offset. */
export function bogotaInputToIso(value: string) {
  return `${value.length === 16 ? `${value}:00` : value}-05:00`;
}

/** ISO instant -> "YYYY-MM-DDTHH:mm" in Bogota time for a datetime-local input. */
export function isoToBogotaInput(iso: string) {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return "";
  return new Date(t - 5 * 3600_000).toISOString().slice(0, 16);
}
