import { describe, expect, it } from "vitest";
import { BF_REFRESH_INTERVAL, bogotaDayLabel, bogotaMonthLabel, budgetMoney, budgetPace, expectedMonthProgress, canViewVentasVivo, canConfigureVentasVivo, vvRefreshInterval, vvSoundEnabled, vvEventGoalPct, vvMilestoneKey, countdown, isNewOrder, liveMoney, onlineVsYesterdayPct, todayPacePct, todayPaceTone, todayTotal, type BfToday } from "@/lib/bf-live";

const hoy = (over: Partial<BfToday> = {}): BfToday => ({
  tiendas_venta: 0, tiendas_pedidos: 0, online_venta: 0, online_pedidos: 0,
  online_ayer_misma_hora: 0, online_ayer: 0, tiendas_ayer: 0,
  dias_restantes: 0, ritmo_necesario_dia: 0, ...over,
});

describe("Black Friday Live rules", () => {
  it("uses the Bogota day divided by the days in the current month", () => {
    expect(expectedMonthProgress(Date.parse("2026-11-27T17:14:00Z"))).toBe(90);
    expect(expectedMonthProgress(Date.parse("2026-12-01T04:59:59Z"))).toBe(100);
    expect(expectedMonthProgress(Date.parse("2026-12-01T05:00:00Z"))).toBeCloseTo(100 / 31);
    expect(expectedMonthProgress(Date.parse("2024-02-29T17:00:00Z"))).toBe(100);
  });
  it("marks percentages at or above expected as green", () => {
    expect(budgetPace(90, 90)).toBe("success");
    expect(budgetPace(110, 90)).toBe("success");
  });
  it("marks percentages up to five points below expected as yellow", () => {
    expect(budgetPace(85, 90)).toBe("warning");
    expect(budgetPace(89.9, 90)).toBe("warning");
  });
  it("marks percentages more than five points below expected as red", () => {
    expect(budgetPace(84.9, 90)).toBe("destructive");
  });
  it("abbreviates all budget amounts in whole millions", () => {
    expect(budgetMoney(3341000000)).toBe("$3.341 M");
    expect(budgetMoney(116400000)).toBe("$116 M");
    expect(budgetMoney(0)).toBe("$0 M");
  });
  it("refreshes every 20 seconds", () => expect(BF_REFRESH_INTERVAL).toBe(20000));
  it("refreshes every 20 s in event mode and 60 s in normal mode", () => {
    expect(vvRefreshInterval("evento")).toBe(20000);
    expect(vvRefreshInterval("normal")).toBe(60000);
  });
  it("counts down to the given event end", () => {
    expect(countdown("2026-12-01T23:59:59-05:00", Date.parse("2026-12-01T23:59:58-05:00"))).toEqual([0, 0, 0, 1]);
  });
  it("shows Ventas en Vivo to admins or dashboards.ventas_vivo view only", () => {
    const permission = (module_key: string, granted = true, action_key = "view") => [{ module_key, granted, action_key, source: "role" }];
    expect(canViewVentasVivo(permission("dashboards.ventas_vivo"))).toBe(true);
    expect(canViewVentasVivo(permission("dashboards.resumen_ejecutivo"))).toBe(false);
    expect(canViewVentasVivo(permission("dashboards.ventas_vivo", false))).toBe(false);
    expect(canViewVentasVivo([], true)).toBe(true);
  });
  it("lets admins, ventas_vivo configurar or ecommerce.precios edit configure events", () => {
    const permission = (module_key: string, action_key: string) => [{ module_key, granted: true, action_key, source: "role" }];
    expect(canConfigureVentasVivo(permission("dashboards.ventas_vivo", "configurar"))).toBe(true);
    expect(canConfigureVentasVivo(permission("ecommerce.precios", "edit"))).toBe(true);
    expect(canConfigureVentasVivo(permission("dashboards.ventas_vivo", "view"))).toBe(false);
    expect(canConfigureVentasVivo([], true)).toBe(true);
  });
  it("plays sound only in event mode with sound enabled and speaker on", () => {
    const cfg = { id: 1, nombre: "BF", inicio: "", fin: "", meta: null, hito_celebracion: 1, sonido: true };
    expect(vvSoundEnabled("evento", cfg, true)).toBe(true);
    expect(vvSoundEnabled("evento", { ...cfg, sonido: false }, true)).toBe(false);
    expect(vvSoundEnabled("normal", cfg, true)).toBe(false);
    expect(vvSoundEnabled("evento", cfg, false)).toBe(false);
  });
  it("computes event goal progress only when there is a goal", () => {
    expect(vvEventGoalPct(50, 200)).toBe(25);
    expect(vvEventGoalPct(50, null)).toBeNull();
    expect(vvMilestoneKey(7)).toBe("vv_hito_7");
  });
  it("alerts only when the first order hour or amount changes, not on initial load", () => {
    const previous = { hora: "11:34", venta: 161345, canal: "Tienda online" };
    expect(isNewOrder(undefined, previous)).toBe(false);
    expect(isNewOrder(previous, { ...previous })).toBe(false);
    expect(isNewOrder(previous, { ...previous, hora: "11:35" })).toBe(true);
    expect(isNewOrder(previous, { ...previous, venta: 180000 })).toBe(true);
    expect(isNewOrder(previous, undefined)).toBe(false);
  });
  it("formats COP without fractional pesos and abbreviates large amounts", () => {
    expect(liveMoney(116400000)).toBe("$116,4 M");
    expect(liveMoney(3376000000)).toBe("$3.376 M");
    expect(liveMoney(161345.4, false)).toBe("$161.345");
  });
  it("adds stores and online for the section's total", () => {
    expect(todayTotal(hoy({ tiendas_venta: 120000000, online_venta: 45000000 }))).toBe(165000000);
    expect(todayTotal(hoy())).toBe(0);
  });
  it("measures the day against the required pace without dividing by zero", () => {
    expect(todayPacePct(50000000, 100000000)).toBe(50);
    expect(todayPacePct(120000000, 100000000)).toBe(120);
    expect(todayPacePct(50000000, 0)).toBe(0);
    expect(todayPacePct(-10, 100000000)).toBe(0);
  });
  it("turns the pace bar green only once the day's goal is reached", () => {
    expect(todayPaceTone(100)).toBe("success");
    expect(todayPaceTone(140)).toBe("success");
    expect(todayPaceTone(99.9)).toBe("warning");
    expect(todayPaceTone(0)).toBe("warning");
  });
  it("compares online with yesterday at the same hour, skipping a missing reference", () => {
    expect(onlineVsYesterdayPct(125000000, 100000000)).toBe(25);
    expect(onlineVsYesterdayPct(60000000, 100000000)).toBe(-40);
    expect(onlineVsYesterdayPct(100000000, 100000000)).toBe(0);
    expect(onlineVsYesterdayPct(100000000, 0)).toBeNull();
  });
  it("names the current Bogota month in Spanish lowercase across the month boundary", () => {
    expect(bogotaMonthLabel(Date.parse("2026-12-01T04:59:59Z"))).toBe("noviembre");
    expect(bogotaMonthLabel(Date.parse("2026-12-01T05:00:00Z"))).toBe("diciembre");
  });
  it("titles the section with the Bogota weekday, day and short month", () => {
    expect(bogotaDayLabel(Date.parse("2026-11-28T16:45:00Z"))).toBe("sábado 28 nov");
    expect(bogotaDayLabel(Date.parse("2026-11-28T04:59:00Z"))).toBe("viernes 27 nov");
    expect(bogotaDayLabel(Date.parse("2026-12-01T05:00:00Z"))).toBe("martes 1 dic");
  });
});
import { risenStores as _risen } from "@/lib/bf-live";
describe("risenStores", () => {
  it("flags only stores that moved up in the ranking", () => {
    expect([..._risen(["A", "B", "C"], ["B", "A", "C"])]).toEqual(["B"]);
    expect(_risen(["A", "B"], ["A", "B", "N"]).size).toBe(0);
  });
});
import { bfDeltaLabel, bfPercent, bfRankingDeltaChip, storeVsYesterdayPct } from "@/lib/bf-live";
describe("store comparison against yesterday at the same hour", () => {
  it("reads the variance the RPC reports", () => {
    expect(storeVsYesterdayPct({ var_pct: 12.5 })).toBe(12.5);
    expect(storeVsYesterdayPct({ var_pct: -8 })).toBe(-8);
  });
  it("has no comparison when the RPC reports null, an empty object or no object at all", () => {
    expect(storeVsYesterdayPct({ var_pct: null })).toBeNull();
    expect(storeVsYesterdayPct(null)).toBeNull();
    expect(storeVsYesterdayPct(undefined)).toBeNull();
    expect(storeVsYesterdayPct({} as { var_pct: number | null })).toBeNull();
  });
  it("formats the arrow text with Colombian separators", () => {
    expect(bfDeltaLabel(12.5)).toBe("▲ +12,5%");
    expect(bfDeltaLabel(-8)).toBe("▼ -8%");
    expect(bfDeltaLabel(0)).toBe("▲ +0%");
    expect(bfPercent(1234.56)).toBe("1.234,6%");
  });
});
describe("ranking delta chip", () => {
  it("marks rises green and falls red", () => {
    expect(bfRankingDeltaChip(12)).toEqual({ label: "▲ 12%", tone: "success" });
    expect(bfRankingDeltaChip(-5)).toEqual({ label: "▼ 5%", tone: "destructive" });
  });
  it("explains when the store had not sold at this hour yesterday", () => {
    const expected = { label: "sin dato ayer", tone: "muted", title: "Ayer a esta hora la tienda no tenía ventas; no hay con qué comparar." };
    expect(bfRankingDeltaChip(null)).toEqual(expected);
    expect(bfRankingDeltaChip(undefined)).toEqual(expected);
  });
});

import { bogotaInputToIso, isoToBogotaInput } from "@/lib/bf-live";
describe("event form Bogota dates", () => {
  it("round-trips Bogota local time", () => {
    expect(bogotaInputToIso("2026-11-27T09:00")).toBe("2026-11-27T09:00:00-05:00");
    expect(isoToBogotaInput("2026-11-27T14:00:00+00:00")).toBe("2026-11-27T09:00");
  });
});
