import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { esSoloLectura } from "@/lib/rol-producto";
import { useQuery } from "@tanstack/react-query";
import { Navigate } from "react-router-dom";
import confetti from "canvas-confetti";
import { Activity, CalendarDays, PartyPopper, Crown, Maximize, Minimize, Radio, ShoppingCart, Volume2, VolumeX, ImageOff } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUserPermissions } from "@/hooks/useUserPermissions";
import { useUserRole } from "@/hooks/useUserRole";
import { AppSidebar } from "@/components/AppSidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { EventosDialog } from "@/components/ventas-vivo/EventosDialog";
import { vvRefreshInterval, vvMilestoneKey, vvSoundEnabled, vvEventGoalPct, canConfigureVentasVivo, bogotaDayLabel, bogotaMonthLabel, bogotaTime, bfDeltaLabel, bfRankingDeltaChip, budgetMoney, budgetPace, expectedMonthProgress, canViewVentasVivo, countdown, isNewOrder, liveMoney, onlineVsYesterdayPct, risenStores, productThumbnail, storeVsYesterdayPct, todayPacePct, todayPaceTone, todayTotal, type BfLiveData, type BfBudgetAmount, type BfBudgetGroup, type BfToday, type LiveOrder, milestoneStep, milestoneLabel, salesMilestone } from "@/lib/bf-live";
import { esSoloTienda } from "@/lib/crm-tiendas";

/** Plays the cash-register mp3; falls back to the synthesized sound when the file cannot play. */
export function playOrderSound(el: HTMLAudioElement | null, ctx: AudioContext | null) {
  const fallback = () => { if (ctx) playChaChing(ctx); };
  if (!el || el.error) { fallback(); return; }
  try {
    el.currentTime = 0;
    const result = el.play();
    if (result && typeof result.catch === "function") result.catch(fallback);
  } catch { fallback(); }
}

function readHito(key: string): number | null {
  try { const v = localStorage.getItem(key); const n = v === null ? NaN : Number(v); return Number.isFinite(n) ? n : null; } catch { return null; }
}
function writeHito(key: string, n: number) { try { localStorage.setItem(key, String(n)); } catch { /* ignore */ } }

function Celebration({ hito, step, sound, onClose }: { hito: number; step: number; sound: boolean; onClose: () => void }) {
  useEffect(() => {
    const close = window.setTimeout(onClose, 10_000);
    const end = Date.now() + 4000;
    let frame = 0;
    const burst = () => {
      confetti({ particleCount: 6, angle: 60, spread: 70, origin: { x: 0, y: 0.7 }, zIndex: 10001 });
      confetti({ particleCount: 6, angle: 120, spread: 70, origin: { x: 1, y: 0.7 }, zIndex: 10001 });
      if (Date.now() < end) frame = requestAnimationFrame(burst);
    };
    confetti({ particleCount: 180, spread: 120, origin: { y: 0.6 }, zIndex: 10001 });
    burst();
    let party: HTMLAudioElement | null = null;
    if (sound) { party = new Audio("/bf/celebracion.mp3"); void party.play().catch(() => undefined); }
    return () => { window.clearTimeout(close); cancelAnimationFrame(frame); party?.pause(); };
  }, [hito, sound, onClose]);
  return <div role="dialog" aria-label="Celebración de hito de ventas" onClick={onClose} className="bf-celebration fixed inset-0 z-[10000] flex cursor-pointer flex-col items-center justify-center gap-6 bg-black/75 p-6">
    <div className="bf-gold-flash pointer-events-none absolute inset-0" />
    <img src="/bf/celebracion.gif" alt="" className="relative max-h-[55vh] w-auto max-w-[90vw] rounded-xl" />
    <p className="relative text-center text-5xl font-black text-[#FFD700] drop-shadow-lg sm:text-7xl lg:text-8xl">{milestoneLabel(hito, step)}</p>
    <p className="bf-ring relative flex items-center gap-3 text-center text-3xl font-black text-[#FFD700] sm:text-5xl"><span className="bf-bell inline-block" aria-hidden="true">🔔</span>¡TOQUEN EL TIMBRE!<span className="bf-bell inline-block" aria-hidden="true">🔔</span></p>
  </div>;
}

export function playChaChing(ctx: AudioContext) {
  const start = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.6, start);
  master.connect(ctx.destination);
  let activeSources = 8;
  const release = () => {
    activeSources -= 1;
    if (activeSources === 0) master.disconnect();
  };

  const buffer = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.08), ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(3000, start);
  filter.Q.setValueAtTime(1.2, start);
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.35, start);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, start + 0.08);
  noise.connect(filter); filter.connect(noiseGain); noiseGain.connect(master);
  noise.onended = () => { noise.onended = null; noise.disconnect(); filter.disconnect(); noiseGain.disconnect(); release(); };
  noise.start(start); noise.stop(start + 0.08);

  const tone = (type: OscillatorType, frequency: number, offset: number, volume: number, duration: number) => {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    const at = start + offset;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, at);
    gain.gain.setValueAtTime(volume, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + duration);
    oscillator.connect(gain); gain.connect(master);
    oscillator.onended = () => { oscillator.onended = null; oscillator.disconnect(); gain.disconnect(); release(); };
    oscillator.start(at); oscillator.stop(at + duration);
  };
  tone("square", 180, 0, 0.08, 0.06);
  for (const frequency of [2093, 2637, 3136]) {
    tone("sine", frequency, 0.09, 0.12, 0.6);
    tone("sine", frequency, 0.22, 0.07, 0.45);
  }
}

function useAnimatedAmount(value: number) {
  const [display, setDisplay] = useState(value);
  const current = useRef(value);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      current.current = value;
      setDisplay(value);
      return;
    }
    const from = current.current;
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const t = Math.min((now - start) / 2000, 1);
      current.current = from + (value - from) * (1 - (1 - t) ** 3);
      setDisplay(current.current);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return display;
}

/** Flashes a card once, the same way the current KPIs do, when its amount goes up. */
function useFlashOnRise(value: number) {
  const previous = useRef(value);
  const [flash, setFlash] = useState(false);
  useEffect(() => {
    if (value <= previous.current) { previous.current = value; return; }
    previous.current = value;
    setFlash(true);
    const timer = window.setTimeout(() => setFlash(false), 1000);
    return () => window.clearTimeout(timer);
  }, [value]);
  return flash;
}

function Kpi({ label, value, note, money = false }: { label: string; value: number; note?: string; money?: boolean }) {
  const flash = useFlashOnRise(value);
  return <article className={`bf-kpi ${flash ? "bf-kpi-flash" : ""}`}>
    <p className="text-sm text-muted-foreground">{label}</p>
    <div className="bf-kpi-number">{money ? liveMoney(value) : Number(value).toLocaleString("es-CO", { maximumFractionDigits: 2 })}</div>
    {note && <p className="text-xs text-muted-foreground">{note}</p>}
  </article>;
}

const todayPercent = (pct: number) => `${pct.toLocaleString("es-CO", { maximumFractionDigits: 1 })}%`;

function TodayCard({ label, value, note, big = false, children }: { label: string; value: number; note?: string; big?: boolean; children?: ReactNode }) {
  const flash = useFlashOnRise(value);
  const animated = useAnimatedAmount(value);
  return <article className={`bf-kpi bf-hoy-card ${flash ? "bf-kpi-flash" : ""}`}>
    <p className="text-sm text-muted-foreground">{label}</p>
    <div className={`bf-kpi-number ${big ? "bf-hoy-total" : ""}`}>{liveMoney(animated)}</div>
    {note && <p className="text-sm text-muted-foreground">{note}</p>}
    {children}
  </article>;
}

export function Today({ hoy, now }: { hoy: BfToday; now: number }) {
  const month = bogotaMonthLabel(now);
  const total = todayTotal(hoy);
  const pct = todayPacePct(total, Number(hoy.meta_dia) || 0);
  const tone = todayPaceTone(pct);
  const delta = onlineVsYesterdayPct(hoy.online_venta, hoy.online_ayer_misma_hora);
  const tiendasDelta = storeVsYesterdayPct(hoy.tiendas_comparativo);
  return <section className="bf-section bf-hoy" aria-label="Ventas de hoy">
    <h2>HOY · {bogotaDayLabel(now)}</h2>
    <div className="bf-hoy-cards">
      <TodayCard label="VENTA HOY TOTAL" value={total} big>
        <div className="mt-auto pt-4">
          <progress className={`bf-bar bf-budget-bar bf-budget-${tone}`} max={100} value={Math.min(100, Math.max(0, pct))} aria-label="Avance contra la meta del día" />
          <p className="mt-2 text-xs text-muted-foreground">Meta del día {budgetMoney(Number(hoy.meta_dia) || 0)} · {todayPercent(pct)}</p>
          <p className="mt-1 text-xs text-muted-foreground">Lo que falta del presupuesto de {month} ÷ {hoy.dias_restantes} días</p>
        </div>
      </TodayCard>
      <TodayCard label="ONLINE HOY" value={hoy.online_venta} note={`${hoy.online_pedidos.toLocaleString("es-CO")} pedidos`}>
        <p className="text-xs text-muted-foreground">{(Number(hoy.online_pedidos_min) || 0).toLocaleString("es-CO", { maximumFractionDigits: 1 })} pedidos/min · última hora</p>
        {delta !== null && <p className={`mt-auto pt-4 text-sm font-semibold ${delta >= 0 ? "text-success" : "text-destructive"}`}>{delta >= 0 ? "▲" : "▼"} {delta >= 0 ? "+" : "-"}{Math.abs(delta).toLocaleString("es-CO", { maximumFractionDigits: 1 })}% vs ayer a esta hora</p>}
      </TodayCard>
      <TodayCard label="TIENDAS HOY" value={hoy.tiendas_venta} note={`${hoy.tiendas_pedidos.toLocaleString("es-CO")} ventas`}>
        <p className="text-xs text-muted-foreground">{(Number(hoy.tiendas_pedidos_min) || 0).toLocaleString("es-CO", { maximumFractionDigits: 1 })} ventas/min · promedio desde las 10:00</p>
        <div className="mt-auto pt-4">
          {tiendasDelta !== null && <p className={`text-sm font-semibold ${tiendasDelta >= 0 ? "text-success" : "text-destructive"}`}>{bfDeltaLabel(tiendasDelta)} vs ayer a esta hora</p>}
          <p className="mt-1 text-xs text-muted-foreground">según facturas NetSuite · actualiza cada 10 min</p>
        </div>
      </TodayCard>
    </div>
    <TodayRanking rows={hoy.ranking_tiendas ?? []} />
  </section>;
}

const RANKING_CHIP_TONE = {
  success: "border-success/30 bg-success/10 text-success",
  destructive: "border-destructive/30 bg-destructive/10 text-destructive",
  muted: "border-border bg-muted text-muted-foreground",
} as const;

function TodayRanking({ rows }: { rows: { tienda: string; venta: number; pedidos: number; var_pct?: number | null }[] }) {
  const [all, setAll] = useState(false);
  const [risen, setRisen] = useState<Set<string>>(new Set());
  const prev = useRef<string[] | null>(null);
  const key = rows.map(r => r.tienda).join("|");
  useEffect(() => {
    const names = key ? key.split("|") : [];
    if (prev.current) {
      const up = risenStores(prev.current, names);
      if (up.size) { setRisen(up); const t = setTimeout(() => setRisen(new Set()), 1500); prev.current = names; return () => clearTimeout(t); }
    }
    prev.current = names;
  }, [key]);
  const shown = all ? rows : rows.slice(0, 10);
  const max = Math.max(1, ...rows.map(r => Number(r.venta) || 0));
  return <div className="mt-6">
    <h3 className="mb-4 text-sm font-semibold tracking-wide text-muted-foreground">RANKING TIENDAS HOY</h3>
    {rows.length ? <div className="space-y-5">{shown.map((r, i) => { const chip = bfRankingDeltaChip(r.var_pct); return <div key={r.tienda} className={`rounded-md px-2 py-1 transition-colors ${risen.has(r.tienda) ? "bf-kpi-flash" : ""}`}>
      <div className="flex items-start justify-between gap-3 text-sm"><span className="flex min-w-0 items-center gap-2 break-words"><span className="tabular-nums text-muted-foreground">{i + 1}.</span>{i === 0 && <Crown className="h-4 w-4 shrink-0 text-success" />}{r.tienda}</span><span className="flex shrink-0 items-center gap-2"><strong className="tabular-nums">{liveMoney(r.venta)}</strong><span title={chip.title} className={`whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-semibold tabular-nums ${RANKING_CHIP_TONE[chip.tone]}`}>{chip.label}</span></span></div>
      <progress className="bf-bar bf-bar-small mt-2" max={max} value={Math.max(0, Number(r.venta) || 0)} aria-label={r.tienda} />
      <p className="mt-1 text-xs text-muted-foreground">{(Number(r.pedidos) || 0).toLocaleString("es-CO")} ventas</p>
    </div>; })}</div> : <p className="text-sm text-muted-foreground">Aún no llegan ventas de tiendas hoy</p>}
    {rows.length > 10 && <button type="button" className="mt-4 text-sm font-semibold text-primary underline-offset-4 hover:underline" onClick={() => setAll(v => !v)}>{all ? "Ver menos" : "Ver todas"}</button>}
  </div>;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section className="bf-section"><h2>{title}</h2>{children}</section>;
}

function BarRows({ rows, units = false }: { rows: { name: string; value: number; note: string }[]; units?: boolean }) {
  const max = Math.max(1, ...rows.map(r => r.value));
  return rows.length ? <div className="space-y-5">{rows.map((row, index) => <div key={`${row.name}-${index}`}>
    <div className="flex items-start justify-between gap-3 text-sm"><span className="min-w-0 break-words">{row.name}</span><strong className="shrink-0 tabular-nums">{units ? row.value.toLocaleString("es-CO") : liveMoney(row.value)}</strong></div>
    <progress className="bf-bar bf-bar-small mt-2" max={max} value={Math.max(0, row.value)} aria-label={row.name} />
    <p className="mt-1 text-xs text-muted-foreground">{row.note}</p>
  </div>)}</div> : <p className="text-sm text-muted-foreground">Sin ventas registradas</p>;
}

function Remaining({ value }: { value: number }) {
  const remaining = useAnimatedAmount(value);
  return <span className="tabular-nums">{budgetMoney(remaining)}</span>;
}

const budgetPercent = (pct: number) => `${pct.toLocaleString("es-CO", { maximumFractionDigits: 1 })}%`;

function BudgetBar({ pct, expected, label, size = "general" }: { pct: number; expected: number; label: string; size?: "general" | "group" | "detail" }) {
  return <div className="bf-budget-track">
    <progress className={`bf-bar bf-budget-bar bf-budget-bar-${size} bf-budget-${budgetPace(pct, expected)}`} max={100} value={Math.min(100, Math.max(0, pct))} aria-label={label} />
    {size === "general" && <span className="bf-budget-expected" style={{ left: `${Math.min(100, Math.max(0, expected))}%` }} title={`Avance esperado: ${budgetPercent(expected)}`} aria-label={`Avance esperado: ${budgetPercent(expected)}`} />}
  </div>;
}

function BudgetDetail({ detail, expected }: { detail: BfBudgetAmount & { nombre: string }; expected: number }) {
  return <div className="bf-budget-detail">
    <span className="text-sm">{detail.nombre}</span>
    <BudgetBar pct={detail.pct} expected={expected} label={`Presupuesto ${detail.nombre}`} size="detail" />
    <span className="text-xs text-muted-foreground">{budgetPercent(detail.pct)} · faltan <Remaining value={detail.falta} /></span>
  </div>;
}

function BudgetGroup({ group, expected }: { group: BfBudgetGroup; expected: number }) {
  return <div className="bf-budget-group">
    <h3 className="text-sm font-semibold text-muted-foreground">{group.grupo.toLocaleUpperCase("es-CO")}</h3>
    <div className="mt-2 flex flex-wrap items-end justify-between gap-2">
      <strong className="text-2xl">Faltan <Remaining value={group.falta} /></strong>
      <strong className="text-2xl">{budgetPercent(group.pct)}</strong>
    </div>
    <div className="mt-3"><BudgetBar pct={group.pct} expected={expected} label={`Presupuesto ${group.grupo}`} size="group" /></div>
    <div className="mt-4 space-y-3">{group.detalle.map(detail => <BudgetDetail key={detail.nombre} detail={detail} expected={expected} />)}</div>
  </div>;
}

function Budget({ budget, now }: { budget: BfLiveData["presupuesto_bloques"]; now: number }) {
  const month = bogotaMonthLabel(now);
  const general = budget.general;
  const expected = expectedMonthProgress(now);
  return <section className="bf-budget">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-sm text-muted-foreground">GENERAL</p><h2 className="bf-budget-title">Faltan <span className="text-success"><Remaining value={general.falta} /></span></h2><p className="text-sm text-muted-foreground">para el presupuesto de {month}</p></div>
      <strong className="bf-percent text-success">{budgetPercent(general.pct)}</strong>
    </div>
    <div className="mt-5"><BudgetBar pct={general.pct} expected={expected} label={`Presupuesto general de ${month}`} /></div>
    <p className="mt-2 text-sm text-muted-foreground">Vendido {budgetMoney(general.vendido)} · Presupuesto {budgetMoney(general.presupuesto)}</p>
    {["Tiendas", "Ecommerce"].map(name => {
      const group = budget.grupos.find(item => item.grupo === name);
      return group ? <BudgetGroup key={name} group={group} expected={expected} /> : null;
    })}
  </section>;
}

function ProductImage({ image, name }: { image: string | null; name: string }) {
  const [failed, setFailed] = useState(false);
  return image && !failed ? <img src={productThumbnail(image)} alt={name} loading="lazy" className="bf-product-image" onError={() => setFailed(true)} /> : <div className="bf-product-image flex items-center justify-center bg-muted"><ImageOff className="h-5 w-5 text-muted-foreground" /></div>;
}

export function BfLiveBroadcast({ canConfigure = false }: { canConfigure?: boolean }) {
  const [eventosOpen, setEventosOpen] = useState(false);
  const { data, error, isPending, dataUpdatedAt, refetch, isFetching } = useQuery({
    queryKey: ["ventas-vivo"],
    queryFn: async () => {
      const result = await supabase.rpc("ventas_vivo");
      if (result.error) throw result.error;
      if (!result.data || typeof result.data !== "object" || Array.isArray(result.data)) throw new Error("ventas_vivo devolvió una respuesta vacía o inválida");
      return result.data as unknown as BfLiveData;
    },
    refetchInterval: query => vvRefreshInterval(query.state.data?.modo),
    refetchIntervalInBackground: true,
  });
  const screen = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(Date.now());
  const offset = useRef(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [muted, setMuted] = useState(true);
  const mutedRef = useRef(true);
  const audio = useRef<AudioContext | null>(null);
  const lastOrder = useRef<LiveOrder>();
  const [newOrder, setNewOrder] = useState<LiveOrder | null>(null);
  const toastTimer = useRef<number>();
  const [fullscreenError, setFullscreenError] = useState("");
  const chaching = useRef<HTMLAudioElement | null>(null);
  const [celebrating, setCelebrating] = useState<number | null>(null);
  const closeCelebration = useCallback(() => setCelebrating(null), []);
  const ventaTotal = data?.evento?.venta_neta;
  const isEvent = data?.modo === "evento" && Boolean(data?.evento_config);
  const config = isEvent ? data?.evento_config ?? null : null;
  const hitoStep = Number(config?.hito_celebracion) > 0 ? Number(config?.hito_celebracion) : 100_000_000;
  const eventSoundRef = useRef(false);
  eventSoundRef.current = vvSoundEnabled(data?.modo, config, true);
  useEffect(() => {
    if (!config || ventaTotal === undefined || ventaTotal === null) return;
    const key = vvMilestoneKey(config.id);
    const step = milestoneStep(readHito(key), ventaTotal, hitoStep);
    if (step.save !== null) writeHito(key, step.save);
    if (step.celebrate !== null) setCelebrating(step.celebrate);
  }, [ventaTotal, config?.id, hitoStep]);
  useEffect(() => { if (!isEvent) setCelebrating(null); }, [isEvent]);

  useEffect(() => {
    const parsed = Date.parse(data?.ahora ?? "");
    if (Number.isFinite(parsed)) offset.current = parsed - dataUpdatedAt;
    setNow(Date.now() + offset.current);
  }, [data?.ahora, dataUpdatedAt]);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now() + offset.current), 1000);
    const changed = () => setFullscreen(document.fullscreenElement === screen.current);
    document.addEventListener("fullscreenchange", changed);
    return () => { window.clearInterval(timer); document.removeEventListener("fullscreenchange", changed); };
  }, []);
  useEffect(() => {
    const first = data?.online_vivo?.ultimos_pedidos?.[0];
    if (isNewOrder(lastOrder.current, first) && first) {
      setNewOrder(first);
      window.clearTimeout(toastTimer.current);
      toastTimer.current = window.setTimeout(() => setNewOrder(null), 3000);
      if (!mutedRef.current && eventSoundRef.current && audio.current) {
        playOrderSound(chaching.current, audio.current);
      }
    }
    if (first) lastOrder.current = first;
  }, [dataUpdatedAt, data]);
  useEffect(() => () => { window.clearTimeout(toastTimer.current); void audio.current?.close(); }, []);

  async function toggleSound() {
    if (muted) {
      try {
        audio.current ??= new AudioContext(); await audio.current.resume();
        if (!chaching.current) { const el = new Audio("/bf/chaching.mp3"); el.preload = "auto"; el.volume = 0.8; el.load(); chaching.current = el; }
      }
      catch { setFullscreenError("No se pudo activar el sonido en este navegador."); return; }
    }
    mutedRef.current = !muted;
    setMuted(!muted);
  }
  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (screen.current?.requestFullscreen) await screen.current.requestFullscreen();
      else setFullscreenError("Este navegador no permite pantalla completa.");
    } catch { setFullscreenError("No se pudo abrir la pantalla completa."); }
  }

  const parts = countdown(config?.fin ?? data?.evento_fin ?? new Date(now).toISOString(), now);
  const goalPct = config ? vvEventGoalPct(data?.evento?.venta_neta ?? 0, config.meta) : null;
  const soundOn = vvSoundEnabled(data?.modo, config, !muted);
  const totalLabel = isEvent ? "total del evento" : "hoy";
  const endLabel = config ? new Date(config.fin).toLocaleString("es-CO", { timeZone: "America/Bogota", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).toLocaleUpperCase("es-CO") : "";
  const orders = data?.online_vivo?.ultimos_pedidos ?? [];
  const series = data?.online_vivo?.serie_60min ?? [];
  const maxPulse = Math.max(1, ...series.map(s => s.pedidos));
  const stores = data?.top_tiendas?.slice(0, 5) ?? [];
  const zones = data?.por_zona ?? [];
  const categories = data?.top_categorias?.slice(0, 5) ?? [];
  const channels = data?.evento?.por_canal ?? [];

  return <div ref={screen} className="bf-live min-h-screen w-full min-w-0 bg-background text-foreground tabular-nums">
    {isEvent && celebrating !== null && <Celebration hito={celebrating} step={hitoStep} sound={soundOn} onClose={closeCelebration} />}
    <div className="bf-content">
      <header className="bf-header">
        <div className="flex items-center gap-3"><SidebarTrigger className="text-foreground" /><span className="bf-live-dot" /><span className="text-sm font-bold text-destructive">EN VIVO</span></div>
        <h1>{config ? config.nombre : <>VENTAS EN VIVO <span>· MONASTERY</span></>}</h1>
        <div className="flex flex-wrap items-center gap-2">
          <time className="mr-2 text-sm text-muted-foreground">{bogotaTime(now, true)} <span className="text-xs">BOGOTÁ</span></time>
          {canConfigure && <Button variant="outline" size="sm" onClick={() => setEventosOpen(true)}><CalendarDays /><span>Eventos</span></Button>}
          {isEvent && <Tooltip><TooltipTrigger asChild><Button variant="outline" size="icon" onClick={toggleSound} aria-label={muted ? "Activar sonido" : "Silenciar sonido"} aria-pressed={!muted}>{muted ? <VolumeX /> : <Volume2 />}</Button></TooltipTrigger><TooltipContent>{muted ? "Activar sonido" : "Silenciar sonido"}</TooltipContent></Tooltip>}
          {isEvent && <Button variant="outline" size="sm" onClick={() => setCelebrating(salesMilestone(data?.evento?.venta_neta ?? 0, hitoStep) + 1)}><PartyPopper /><span>Probar celebración</span></Button>}
          <Button variant="outline" onClick={toggleFullscreen}>{fullscreen ? <Minimize /> : <Maximize />}<span>{fullscreen ? "Salir" : "Pantalla completa"}</span></Button>
        </div>
      </header>
      {isEvent && <section className="bf-countdown" aria-label="Cuenta regresiva del evento">
        <p className="text-xs text-muted-foreground">CIERRE DEL EVENTO · {endLabel}</p>
        <div className="bf-digits">{parts.map((part, index) => <div key={index} className="bf-time-part">
          {index > 0 && <span className="bf-colon">:</span>}<div><strong key={index === 3 ? part : index} className={index === 3 ? "bf-seconds" : ""}>{String(part).padStart(2, "0")}</strong><span className="bf-time-label">{["DÍAS", "HORAS", "MINUTOS", "SEGUNDOS"][index]}</span></div>
        </div>)}</div>
        {goalPct !== null && config && <div className="mx-auto mt-4 w-full max-w-3xl text-left">
          <div className="flex flex-wrap justify-between gap-2 text-sm"><span className="text-muted-foreground">Meta del evento</span><span><strong>{liveMoney(data?.evento?.venta_neta ?? 0)}</strong> / {budgetMoney(Number(config.meta) || 0)} · {todayPercent(goalPct)}</span></div>
          <progress className={`bf-bar bf-budget-bar mt-2 bf-budget-${goalPct >= 100 ? "success" : "warning"}`} max={100} value={Math.min(100, goalPct)} aria-label="Avance contra la meta del evento" />
        </div>}
      </section>}
      {fullscreenError && <p role="alert" className="mb-4 text-destructive">{fullscreenError}</p>}
      {error && <div role="alert" className="bf-error"><span>ventas_vivo: {error.message}</span><Button variant="outline" onClick={() => void refetch()} disabled={isFetching}>Reintentar</Button>{data && <span className="text-xs">Mostrando el último dato recibido · {bogotaTime(dataUpdatedAt)}</span>}</div>}
      {isPending && <div role="status" className="flex justify-center gap-3 py-16 text-muted-foreground"><Radio className="animate-pulse" />Conectando con las ventas…</div>}
      {data && <>
        {data.hoy && <Today hoy={data.hoy} now={now} />}
        <Budget budget={data.presupuesto_bloques} now={now} />
        <div className="bf-kpis">
          <Kpi label="Pedidos por minuto" value={data.online_vivo.pedidos_min_15} note="online · últimos 15 min" />
          <Kpi label="Artículos por minuto" value={data.online_vivo.articulos_min_15} note="online · últimos 15 min" />
          <Kpi label="Compradores" value={data.evento.compradores} note={totalLabel} />
          <Kpi label="Ticket promedio" value={data.evento.ticket_promedio} money />
          <Kpi label="Venta Online hoy" value={data.online_vivo.venta_hoy} money note={`${data.online_vivo.pedidos_hoy.toLocaleString("es-CO")} pedidos hoy`} />
          <Kpi label={isEvent ? "Venta total del evento" : "Venta total hoy"} value={data.evento.venta_neta} money note={`${data.evento.pedidos.toLocaleString("es-CO")} pedidos · ${data.evento.articulos.toLocaleString("es-CO")} artículos`} />
        </div>
        <section className="bf-pulse">
          <div className="flex flex-wrap justify-between gap-2"><h2 className="flex items-center gap-2 text-base"><Activity className="h-4 w-4 text-success" />Pulso Online · últimos 60 minutos</h2><span className="text-sm text-muted-foreground">Última hora <strong className="text-foreground">{liveMoney(data.online_vivo.venta_ultima_hora)}</strong></span></div>
          <div className="bf-pulse-bars" role="img" aria-label="Pedidos por minuto de los últimos 60 minutos">{series.map((point, index) => <div key={index} className="bf-pulse-track" title={`${bogotaTime(point.min)} · ${point.pedidos} pedidos`}><div className="bf-pulse-bar" style={{ height: `${Math.max(0, point.pedidos) / maxPulse * 100}%` }} /></div>)}</div>
          <div className="flex justify-between text-xs text-muted-foreground"><span>{series[0] ? bogotaTime(series[0].min) : "Hace 60 min"}</span><span>{maxPulse} pedidos/min máx.</span><span>Ahora</span></div>
        </section>
        <div className="bf-grid">
          <Section title="Ventas por zona"><BarRows rows={zones.map(z => ({ name: z.zona, value: z.venta, note: `${z.pedidos.toLocaleString("es-CO")} pedidos` }))} /></Section>
          <Section title="Tienda que más vende">
            {stores[0] ? <><div className="bf-winner"><Crown className="h-8 w-8 text-success" /><h3>{stores[0].tienda}</h3><strong>{liveMoney(stores[0].venta)}</strong><p className="text-sm text-muted-foreground">{stores[0].pedidos.toLocaleString("es-CO")} pedidos</p></div>
            <ol start={2} className="mt-5 space-y-4">{stores.slice(1).map((store, index) => <li key={store.tienda} className="flex items-start gap-3 text-sm"><span className="text-muted-foreground">{index + 2}</span><div className="min-w-0 flex-1"><span>{store.tienda}</span><p className="text-xs text-muted-foreground">{store.pedidos.toLocaleString("es-CO")} pedidos</p></div><strong>{liveMoney(store.venta)}</strong></li>)}</ol></> : <p className="text-sm text-muted-foreground">Sin ventas registradas</p>}
          </Section>
          <Section title="Top 5 productos"><ol className="space-y-4">{(data.top_productos ?? []).slice(0, 5).map((product, index) => <li key={`${product.producto}-${index}`} className="flex items-center gap-3"><span className="w-3 text-xs text-muted-foreground">{index + 1}</span><ProductImage image={product.imagen} name={product.producto} /><div className="min-w-0 flex-1"><p className="break-words text-sm font-semibold">{product.producto}</p><p className="mt-1 text-xs text-muted-foreground">{product.unidades.toLocaleString("es-CO")} unidades</p><strong className="text-sm">{liveMoney(product.venta)}</strong></div></li>)}</ol>{!data.top_productos?.length && <p className="text-sm text-muted-foreground">Sin ventas registradas</p>}</Section>
          <Section title="Top 5 categorías"><BarRows units rows={categories.map(c => ({ name: c.categoria, value: c.unidades, note: `${c.unidades.toLocaleString("es-CO")} unidades · ${liveMoney(c.venta)}` }))} /></Section>
          <div className="bf-channels"><Section title="Ventas por canal"><BarRows rows={channels.map(c => ({ name: c.canal, value: c.venta, note: `${c.pedidos.toLocaleString("es-CO")} pedidos` }))} /></Section></div>
        </div>
        <div className="bf-ticker" aria-label="Últimos pedidos"><div className="bf-ticker-label"><ShoppingCart className="h-4 w-4" />ÚLTIMOS PEDIDOS</div><div className="bf-ticker-window">{orders.length ? <div className="bf-ticker-track">{[0, 1].map(copy => <div className="bf-ticker-copy" key={copy} aria-hidden={copy === 1}>{orders.map((order, index) => <span key={index}>🛒 {bogotaTime(order.hora)} · <strong>{liveMoney(order.venta, false)}</strong> · {order.canal}</span>)}</div>)}</div> : <span className="px-4 text-sm text-muted-foreground">Esperando nuevos pedidos</span>}</div></div>
        <footer className="py-5 text-center text-xs text-muted-foreground">Tiendas físicas actualizadas hasta {bogotaTime(data.tiendas_actualizadas_hasta)} Bogotá. Pedidos/artículos por minuto: solo online.</footer>
      </>}
    </div>
    {canConfigure && <EventosDialog open={eventosOpen} onOpenChange={setEventosOpen} onChanged={() => void refetch()} />}
    {newOrder && <div role="status" className="bf-order-toast"><ShoppingCart className="h-7 w-7" /><div><p>¡Nuevo pedido!</p><strong>{liveMoney(newOrder.venta, false)}</strong></div></div>}
  </div>;
}

export default function BfLivePage() {
  // isPending: sin permisos cargados todavía no se decide el acceso (evita devolver al inicio por error).
  const { data: permissions, isPending: isLoading, error } = useUserPermissions();
  const { isAdmin, role, loading } = useUserRole();
  if (isLoading || loading) return <div className="p-8" role="status">Verificando permisos…</div>;
  if (error) return <div className="p-8 text-destructive" role="alert">{error.message}</div>;
  if (!canViewVentasVivo(permissions, isAdmin)) return <Navigate to="/" replace />;
  return <SidebarProvider><div className="flex min-h-screen w-full min-w-0"><AppSidebar /><main className="min-w-0 flex-1"><BfLiveBroadcast canConfigure={!esSoloTienda(role) && !esSoloLectura(role) && canConfigureVentasVivo(permissions, isAdmin)} /></main></div></SidebarProvider>;
}