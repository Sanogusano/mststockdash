import { createContext, Fragment, useContext, useEffect, useState } from "react";
import { format, differenceInCalendarDays, startOfMonth, subMonths, endOfMonth, subDays, subWeeks, subYears } from "date-fns";
import { es } from "date-fns/locale";
import { CalendarIcon, ChevronDown, GitCompareArrows, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";
import type { DateRange } from "react-day-picker";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export const THIS_MONTH_SENTINEL = -1;
export const CUSTOM_SENTINEL = -2;
export const PREV_MONTH_SENTINEL = -3;
export const YESTERDAY_SENTINEL = -4;

/** Returns true when the filter value requires explicit date-range RPCs instead of dias_atras */
export function needsDateRange(value: number): boolean {
  return value === THIS_MONTH_SENTINEL || value === PREV_MONTH_SENTINEL || value === CUSTOM_SENTINEL || value === YESTERDAY_SENTINEL;
}

/** Format a Date as "YYYY-MM-DD" using LOCAL components (avoids UTC shift). */
export function toDateStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function localDateStr(d: Date): string {
  return toDateStr(d);
}

export function resolveDays(value: number): number {
  if (value === THIS_MONTH_SENTINEL) {
    return Math.max(new Date().getDate() - 1, 1);
  }
  if (value === PREV_MONTH_SENTINEL) {
    const now = new Date();
    const prevStart = startOfMonth(subMonths(now, 1));
    const prevEnd = endOfMonth(subMonths(now, 1));
    return differenceInCalendarDays(prevEnd, prevStart) + 1;
  }
  if (value === YESTERDAY_SENTINEL) {
    return 1;
  }
  if (value === CUSTOM_SENTINEL) {
    return 30;
  }
  return value;
}

/** 
 * Returns the end date as 'YYYY-MM-DD' string when the filter needs a bounded query.
 * Returns null for filters where the natural upper bound is "today" (no bounding needed).
 */
export function getFilterEndDate(value: number): string | null {
  if (value === PREV_MONTH_SENTINEL) {
    const prevEnd = endOfMonth(subMonths(new Date(), 1));
    return toDateStr(prevEnd);
  }
  if (value === YESTERDAY_SENTINEL) {
    const yesterday = subDays(new Date(), 1);
    return toDateStr(yesterday);
  }
  return null;
}

/**
 * Única fuente de verdad para los parámetros de fecha de las RPCs (dias_atras + p_hasta).
 * Semántica del backend (_col_date_boundary / _col_upper_boundary):
 *   ventana = [p_hasta - dias_atras, p_hasta] — días completos, TZ Bogotá.
 * Rango personalizado: dias_atras = (to - from), p_hasta = to  →  ventana = [from, to].
 * Sin rango: comportamiento idéntico al actual (presets y sentinelas intactos).
 */
export function buildRpcDateParams(
  value: number,
  customFrom?: Date,
  customTo?: Date
): { dias_atras: number; p_hasta: string | null } {
  const hasCustom = !!(customFrom && customTo);
  // Sentinelas de rango (Ayer, Mes Anterior, Este Mes) y rango custom:
  // derivar SIEMPRE de getDateRange para que la ventana sea exacta.
  // Corrige el off-by-one de "Ayer" (sumaba 2 días) y "Mes Anterior" (31 días).
  if (hasCustom || needsDateRange(value)) {
    const { from, to } = getDateRange(hasCustom ? CUSTOM_SENTINEL : value, customFrom, customTo);
    return {
      dias_atras: Math.max(differenceInCalendarDays(to, from), 0),
      p_hasta: toDateStr(to),
    };
  }
  return { dias_atras: resolveDays(value), p_hasta: getFilterEndDate(value) };
}

/** Returns the actual date range for a given filter value */
export function getDateRange(value: number, customFrom?: Date, customTo?: Date): { from: Date; to: Date } {
  const now = new Date();

  if (value === CUSTOM_SENTINEL && customFrom) {
    return { from: customFrom, to: customTo ?? now };
  }

  if (value === THIS_MONTH_SENTINEL) {
    const from = startOfMonth(now);
    return { from, to: now };
  }

  if (value === PREV_MONTH_SENTINEL) {
    const prevStart = startOfMonth(subMonths(now, 1));
    const prevEnd = endOfMonth(subMonths(now, 1));
    return { from: prevStart, to: prevEnd };
  }

  if (value === YESTERDAY_SENTINEL) {
    const yesterday = subDays(now, 1);
    return { from: yesterday, to: yesterday };
  }

  const effectiveDays = value;
  const from = new Date(now.getFullYear(), now.getMonth(), now.getDate() - effectiveDays);
  return { from, to: now };
}

/** Comparison period types */
export type ComparisonPeriod = "previous" | "day" | "week" | "month" | "year1" | "year2" | "custom";

export const COMPARISON_OPTIONS: { value: ComparisonPeriod; label: string }[] = [
  { value: "previous", label: "Periodo Anterior" },
  { value: "day", label: "Día Anterior" },
  { value: "week", label: "Semana Anterior" },
  { value: "month", label: "Mes Anterior" },
];

export function getComparisonOptions(from: Date): typeof COMPARISON_OPTIONS {
  const year = from.getFullYear();
  return [
    ...COMPARISON_OPTIONS,
    { value: "year1", label: `Mismo periodo ${year - 1}` },
    { value: "year2", label: `Mismo periodo ${year - 2}` },
    { value: "custom", label: "Personalizado…" },
  ];
}

/** Resolves the comparison date range based on the current selection and comparison period */
export function resolveComparisonRange(
  filterValue: number,
  comparisonPeriod: ComparisonPeriod,
  customFrom?: Date,
  customTo?: Date,
  compFrom?: Date,
  compTo?: Date
): { from: Date; to: Date } {
  const { from: currentFrom, to: currentTo } = getDateRange(filterValue, customFrom, customTo);
  const rangeDays = differenceInCalendarDays(currentTo, currentFrom);

  if (comparisonPeriod === "custom" && compFrom && compTo) {
    return { from: compFrom, to: compTo };
  }

  if (comparisonPeriod === "previous" || comparisonPeriod === "custom") {
    const prevTo = new Date(currentFrom.getFullYear(), currentFrom.getMonth(), currentFrom.getDate() - 1);
    const prevFrom = new Date(prevTo.getFullYear(), prevTo.getMonth(), prevTo.getDate() - rangeDays);
    return { from: prevFrom, to: prevTo };
  }

  if (comparisonPeriod === "day") {
    return { from: subDays(currentFrom, 1), to: subDays(currentTo, 1) };
  }

  if (comparisonPeriod === "week") {
    return { from: subWeeks(currentFrom, 1), to: subWeeks(currentTo, 1) };
  }

  if (comparisonPeriod === "year1" || comparisonPeriod === "year2") {
    const years = comparisonPeriod === "year1" ? 1 : 2;
    return { from: subYears(currentFrom, years), to: subYears(currentTo, years) };
  }

  // month
  return { from: subMonths(currentFrom, 1), to: subMonths(currentTo, 1) };
}

/** Resolves comparison days for the backend RPC (dias_atras for comparison period) */
export function resolveComparisonDays(
  filterValue: number,
  comparisonPeriod: ComparisonPeriod,
  customFrom?: Date,
  customTo?: Date,
  compFrom?: Date,
  compTo?: Date
): number {
  const { from } = resolveComparisonRange(filterValue, comparisonPeriod, customFrom, customTo, compFrom, compTo);
  const now = new Date();
  return Math.max(differenceInCalendarDays(now, from), 1);
}

interface Preset {
  label: string;
  value: number;
}

const dayPresets: Preset[] = [
  { label: "Hoy", value: 0 },
  { label: "Ayer", value: YESTERDAY_SENTINEL },
  { label: "Última Semana", value: 7 },
  { label: "15 Días", value: 15 },
  { label: "30 Días", value: 30 },
  { label: "90 Días", value: 90 },
  { label: "120 Días", value: 120 },
  { label: "180 Días", value: 180 },
];
const monthPresets: Preset[] = [
  { label: "Este Mes", value: THIS_MONTH_SENTINEL },
  { label: "Mes Anterior", value: PREV_MONTH_SENTINEL },
];
const presetGroups: Preset[][] = [dayPresets, monthPresets];
const presets: Preset[] = [...dayPresets, ...monthPresets];

const MIN_DATE = new Date(2024, 0, 1);
const isOutOfBounds = (date: Date) => date > new Date() || date < MIN_DATE;

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const CALENDAR_FORMATTERS = {
  formatCaption: (month: Date) => capitalize(format(month, "LLLL yyyy", { locale: es })),
  formatWeekdayName: (weekday: Date) => capitalize(format(weekday, "cccccc", { locale: es })),
};

const CALENDAR_LABELS = {
  labelPrevious: () => "Ir al mes anterior",
  labelNext: () => "Ir al mes siguiente",
};

const CALENDAR_CLASS_NAMES = {
  caption_label: "text-sm font-semibold",
  day_today: "border border-primary/30",
  day_range_start: "day-range-start bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground rounded-l-md",
  day_range_end: "day-range-end bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground rounded-r-md",
  day_range_middle: "aria-selected:bg-primary/10 aria-selected:text-primary hover:bg-primary/10 hover:text-primary rounded-none",
  cell: "h-9 w-9 text-center text-sm p-0 relative [&:has([aria-selected].day-range-end)]:rounded-r-md [&:has([aria-selected].day-outside)]:bg-primary/5 [&:has([aria-selected])]:bg-primary/10 first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
};

export function formatDraftRangeSummary(range: DateRange | undefined): string {
  if (!range?.from || !range.to) return "Elige la fecha final";
  const days = differenceInCalendarDays(range.to, range.from) + 1;
  return `Del ${format(range.from, "d MMM yyyy", { locale: es })} al ${format(range.to, "d MMM yyyy", { locale: es })} (${days} ${days === 1 ? "día" : "días"})`;
}

function YearChips({ visibleMonth, onChange }: { visibleMonth: Date; onChange: (year: number) => void }) {
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: currentYear - MIN_DATE.getFullYear() + 1 }, (_, index) => MIN_DATE.getFullYear() + index);
  return (
    <div className="flex flex-wrap gap-1 px-3 pb-1 pt-2" role="group" aria-label="Selección rápida de año">
      {years.map((year) => (
        <button
          key={year}
          type="button"
          aria-pressed={visibleMonth.getFullYear() === year}
          onClick={() => onChange(year)}
          className={cn(
            "min-w-12 rounded-md px-2.5 py-1 text-xs transition-colors",
            visibleMonth.getFullYear() === year
              ? "bg-primary/10 text-primary font-medium"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          {year}
        </button>
      ))}
    </div>
  );
}

/** "1–24 nov 2025", "8–31 oct", "28 oct – 3 nov" (year only when not current year). */
export function formatComparisonRange(from: Date, to: Date): string {
  const curYear = new Date().getFullYear();
  const sameYear = from.getFullYear() === to.getFullYear();
  const yearSuffix = (d: Date) => (d.getFullYear() !== curYear ? ` ${d.getFullYear()}` : "");
  if (sameYear && from.getMonth() === to.getMonth()) {
    const m = format(to, "MMM", { locale: es });
    if (from.getDate() === to.getDate()) return `${from.getDate()} ${m}${yearSuffix(to)}`;
    return `${from.getDate()}–${to.getDate()} ${m}${yearSuffix(to)}`;
  }
  const a = format(from, "d MMM", { locale: es }) + (sameYear ? "" : yearSuffix(from) || ` ${from.getFullYear()}`);
  return `${a} – ${format(to, "d MMM", { locale: es })}${yearSuffix(to)}`;
}

/** Label shown in KPI cards instead of "vs ant." — provided by pages that own a TimeFilter. */
export const ComparisonLabelContext = createContext<string>("vs ant.");
export const useComparisonLabel = () => useContext(ComparisonLabelContext);

export function getComparisonLabel(
  filterValue: number,
  comparisonPeriod: ComparisonPeriod,
  customFrom?: Date,
  customTo?: Date,
  compFrom?: Date,
  compTo?: Date
): string {
  const { from, to } = resolveComparisonRange(customFrom ? CUSTOM_SENTINEL : filterValue, comparisonPeriod, customFrom, customTo, compFrom, compTo);
  return `vs ${formatComparisonRange(from, to)}`;
}

function useIsMobile() {
  const [m, setM] = useState(() => typeof window !== "undefined" && window.innerWidth < 640);
  useEffect(() => {
    const on = () => setM(window.innerWidth < 640);
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return m;
}

function formatRange(from: Date, to: Date): string {
  const showYear = from.getFullYear() !== new Date().getFullYear();
  const fmt = (d: Date) => format(d, showYear ? "d MMM yyyy" : "d MMM", { locale: es });
  return `${fmt(from)} – ${fmt(to)}`;
}

export function getPresetLabel(value: number): string | undefined {
  return presets.find((p) => p.value === value)?.label;
}

interface TimeFilterProps {
  value: number;
  onChange: (days: number) => void;
  comparisonPeriod?: ComparisonPeriod;
  onComparisonChange?: (period: ComparisonPeriod) => void;
  customFrom?: Date;
  customTo?: Date;
  onCustomRangeChange?: (from: Date, to: Date) => void;
  compCustomFrom?: Date;
  compCustomTo?: Date;
  onCompCustomRangeChange?: (from: Date, to: Date) => void;
}

export function TimeFilter({ value, onChange, comparisonPeriod, onComparisonChange, customFrom: externalFrom, customTo: externalTo, onCustomRangeChange, compCustomFrom, compCustomTo, onCompCustomRangeChange }: TimeFilterProps) {
  const [compCalendar, setCompCalendar] = useState(false);
  const [compDraft, setCompDraft] = useState<DateRange | undefined>();
  const [compMonth, setCompMonth] = useState<Date>(() => startOfMonth(new Date()));
  const [internalFrom, setInternalFrom] = useState<Date | undefined>();
  const [internalTo, setInternalTo] = useState<Date | undefined>();
  const [menuOpen, setMenuOpen] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [rangeDraft, setRangeDraft] = useState<DateRange | undefined>();
  const [rangeMonth, setRangeMonth] = useState<Date>(() => startOfMonth(new Date()));
  const isMobile = useIsMobile();
  const [compOpen, setCompOpen] = useState(false);

  const customFrom = externalFrom ?? internalFrom;
  const customTo = externalTo ?? internalTo;
  const isCustom = !!customFrom;
  const presetLabel = !isCustom ? getPresetLabel(value) : undefined;
  const { from, to } = getDateRange(isCustom ? CUSTOM_SENTINEL : value, customFrom, customTo);

  const handlePresetClick = (preset: Preset) => {
    setInternalFrom(undefined);
    setInternalTo(undefined);
    setShowCalendar(false);
    onChange(preset.value);
    setMenuOpen(false);
  };

  const handleCustomClick = () => {
    const draft = isCustom ? { from: customFrom, to: customTo ?? customFrom } : undefined;
    const baseMonth = draft?.from
      ? (isMobile ? draft.from : subMonths(draft.to ?? draft.from, 1))
      : (isMobile ? new Date() : subMonths(new Date(), 1));
    setRangeDraft(draft);
    setRangeMonth(startOfMonth(baseMonth));
    setShowCalendar(true);
  };

  const applyRange = () => {
    if (!rangeDraft?.from || !rangeDraft?.to) return;
    setInternalFrom(rangeDraft.from);
    setInternalTo(rangeDraft.to);
    onCustomRangeChange?.(rangeDraft.from, rangeDraft.to);
    setShowCalendar(false);
    setMenuOpen(false);
  };

  const handleOpenChange = (open: boolean) => {
    setMenuOpen(open);
    if (!open) setShowCalendar(false);
  };

  const displayLabel = isCustom
    ? `${format(customFrom!, "d MMM", { locale: es })} – ${customTo ? format(customTo, "d MMM", { locale: es }) : "Hoy"}`
    : presetLabel || "Seleccionar";

  const comparisonOptions = getComparisonOptions(from);
  const compLabel = comparisonPeriod === "year1" || comparisonPeriod === "year2"
    ? `vs ${from.getFullYear() - (comparisonPeriod === "year1" ? 1 : 2)}`
    : comparisonPeriod === "custom"
    ? "Personalizado"
    : comparisonPeriod
    ? comparisonOptions.find(o => o.value === comparisonPeriod)?.label ?? "vs Anterior"
    : "vs Anterior";

  const compRange = comparisonPeriod
    ? resolveComparisonRange(isCustom ? CUSTOM_SENTINEL : value, comparisonPeriod, customFrom, customTo, compCustomFrom, compCustomTo)
    : null;

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* Main date selector */}
      <Popover open={menuOpen} onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild>
          <button
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-primary/30 bg-primary/10 hover:bg-primary/20 text-sm font-medium text-primary transition-colors"
          >
            <CalendarIcon className="h-3.5 w-3.5 text-muted-foreground" />
            <span>{displayLabel}</span>
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="end">
          {showCalendar ? (
            <div className="p-2">
              <p className="px-3 pt-1 text-xs font-semibold text-foreground">📅 Rango personalizado</p>
              <YearChips
                visibleMonth={rangeMonth}
                onChange={(year) => setRangeMonth((month) => new Date(year, month.getMonth(), 1))}
              />
              <Calendar
                mode="range"
                selected={rangeDraft}
                onSelect={setRangeDraft}
                month={rangeMonth}
                onMonthChange={setRangeMonth}
                numberOfMonths={isMobile ? 1 : 2}
                locale={es}
                weekStartsOn={1}
                formatters={CALENDAR_FORMATTERS}
                labels={CALENDAR_LABELS}
                classNames={CALENDAR_CLASS_NAMES}
                fromYear={2024}
                toYear={new Date().getFullYear()}
                fromDate={MIN_DATE}
                toDate={new Date()}
                disabled={isOutOfBounds}
                initialFocus
                className={cn("p-3 pointer-events-auto")}
              />
              <p className="px-3 pb-2 text-xs text-muted-foreground" aria-live="polite">
                {formatDraftRangeSummary(rangeDraft)}
              </p>
              <div className="flex justify-end gap-2 px-3 pb-2">
                <button onClick={() => setShowCalendar(false)} className="px-3 py-1.5 text-xs rounded-md text-muted-foreground hover:bg-muted">Cancelar</button>
                <button
                  disabled={!rangeDraft?.from || !rangeDraft?.to}
                  onClick={applyRange}
                  className="px-3 py-1.5 text-xs rounded-md bg-primary text-primary-foreground font-medium disabled:opacity-50"
                >
                  Aplicar
                </button>
              </div>
            </div>
          ) : (
            <div className="py-1 min-w-[180px]">
              {presetGroups.map((group, gi) => (
                <Fragment key={gi}>
                {gi > 0 && <div className="h-px bg-border my-1" />}
                {group.map((preset) => (
                <button
                  key={preset.value}
                  onClick={() => handlePresetClick(preset)}
                  className={cn(
                    "w-full text-left px-4 py-2 text-sm transition-colors",
                    value === preset.value && !isCustom
                      ? "bg-primary/10 text-primary font-medium"
                      : "text-foreground hover:bg-muted"
                  )}
                >
                  {preset.label}
                </button>
                ))}
                </Fragment>
              ))}
              <div className="h-px bg-border my-1" />
              <button
                onClick={handleCustomClick}
                className={cn(
                  "w-full text-left px-4 py-2 text-sm transition-colors flex items-center gap-2",
                  isCustom
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-foreground hover:bg-muted"
                )}
              >
                <CalendarIcon className="h-3.5 w-3.5" />
                Rango Personalizado
              </button>
            </div>
          )}
        </PopoverContent>
      </Popover>

      {/* Comparison period selector */}
      {onComparisonChange && (
        <Popover open={compOpen} onOpenChange={(o) => { setCompOpen(o); if (!o) setCompCalendar(false); }}>
          <PopoverTrigger asChild>
            <button
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-muted-foreground/20 bg-muted/30 hover:bg-muted/50 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              <GitCompareArrows className="h-3 w-3" />
              <span>{compLabel}</span>
              <ChevronDown className="h-3 w-3" />
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            {compCalendar ? (
              <div className="p-2">
                <p className="px-3 pt-1 text-xs font-semibold text-foreground">📅 Rango de comparación</p>
                <YearChips
                  visibleMonth={compMonth}
                  onChange={(year) => setCompMonth((month) => new Date(year, month.getMonth(), 1))}
                />
                <div className="flex flex-wrap gap-1 px-3 pb-1">
                  {(["year1", "year2"] as const).map((period) => (
                    <button
                      key={period}
                      type="button"
                      onClick={() => {
                        const range = resolveComparisonRange(isCustom ? CUSTOM_SENTINEL : value, period, customFrom, customTo);
                        setCompDraft(range);
                        setCompMonth(startOfMonth(range.from));
                      }}
                      className="rounded-md px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      Mismo periodo {from.getFullYear() - (period === "year1" ? 1 : 2)}
                    </button>
                  ))}
                </div>
                <Calendar
                  mode="range"
                  selected={compDraft}
                  onSelect={setCompDraft}
                  month={compMonth}
                  onMonthChange={setCompMonth}
                  numberOfMonths={isMobile ? 1 : 2}
                  locale={es}
                  weekStartsOn={1}
                  formatters={CALENDAR_FORMATTERS}
                  labels={CALENDAR_LABELS}
                  classNames={CALENDAR_CLASS_NAMES}
                  fromYear={2024}
                  toYear={new Date().getFullYear()}
                  fromDate={MIN_DATE}
                  toDate={new Date()}
                  disabled={isOutOfBounds}
                  initialFocus
                  className={cn("p-3 pointer-events-auto")}
                />
                <p className="px-3 pb-2 text-xs text-muted-foreground" aria-live="polite">
                  {formatDraftRangeSummary(compDraft)}
                </p>
                <div className="flex justify-end gap-2 px-3 pb-2">
                  <button onClick={() => setCompCalendar(false)} className="px-3 py-1.5 text-xs rounded-md text-muted-foreground hover:bg-muted">Cancelar</button>
                  <button
                    disabled={!compDraft?.from || !compDraft?.to}
                    onClick={() => {
                      if (!compDraft?.from || !compDraft?.to) return;
                      onCompCustomRangeChange?.(compDraft.from, compDraft.to);
                      onComparisonChange("custom");
                      setCompCalendar(false);
                      setCompOpen(false);
                    }}
                    className="px-3 py-1.5 text-xs rounded-md bg-primary text-primary-foreground font-medium disabled:opacity-50"
                  >
                    Aplicar
                  </button>
                </div>
              </div>
            ) : (
            <div className="py-1 min-w-[180px]">
              {comparisonOptions.map((opt) => (
                <Fragment key={opt.value}>
                {opt.value === "year1" && (
                  <>
                    <div className="h-px bg-border my-1" />
                    <p className="px-4 py-2 text-xs text-muted-foreground">Año anterior</p>
                  </>
                )}
                {opt.value === "custom" && <div className="h-px bg-border my-1" />}
                <button
                  key={opt.value}
                  onClick={() => {
                    if (opt.value === "custom") {
                      const draft = compCustomFrom && compCustomTo ? { from: compCustomFrom, to: compCustomTo } : undefined;
                      const baseMonth = draft?.from ?? (isMobile ? new Date() : subMonths(new Date(), 1));
                      setCompDraft(draft);
                      setCompMonth(startOfMonth(baseMonth));
                      setCompCalendar(true);
                      return;
                    }
                    onComparisonChange(opt.value);
                    setCompOpen(false);
                  }}
                  className={cn(
                    "w-full text-left px-4 py-2 text-sm transition-colors",
                    comparisonPeriod === opt.value
                      ? "bg-primary/10 text-primary font-medium"
                      : "text-foreground hover:bg-muted"
                  )}
                >
                  {opt.label}
                </button>
                </Fragment>
              ))}
            </div>
            )}
          </PopoverContent>
        </Popover>
      )}

      {onComparisonChange && comparisonPeriod === "custom" && compRange && (
        <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 pl-2.5 pr-1 py-0.5 text-xs font-medium text-primary whitespace-nowrap">
          {formatComparisonRange(compRange.from, compRange.to)}
          <button
            type="button"
            aria-label={`Volver a Mismo periodo ${from.getFullYear() - 1}`}
            onClick={() => onComparisonChange("year1")}
            className="rounded-full p-0.5 hover:bg-primary/20"
          >
            <X className="h-3 w-3" />
          </button>
        </span>
      )}

      {/* Date range display */}
      <div className="flex flex-col">
        <span className="text-[10px] sm:text-xs text-muted-foreground whitespace-nowrap">
          {formatRange(from, to)}
        </span>
        {compRange && (
          <span className="text-[9px] sm:text-[10px] text-muted-foreground/60 whitespace-nowrap">
            vs {comparisonPeriod === "custom" && compCustomFrom && compCustomTo
              ? `${format(compRange.from, "d MMM yyyy", { locale: es })} – ${format(compRange.to, "d MMM yyyy", { locale: es })}`
              : formatRange(compRange.from, compRange.to)}
          </span>
        )}
      </div>
    </div>
  );
}
