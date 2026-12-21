import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  CUSTOM_SENTINEL,
  THIS_MONTH_SENTINEL,
  TimeFilter,
  formatDraftRangeSummary,
  toDateStr,
} from "@/components/dashboard/TimeFilter";

describe("calendario en español", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 21, 12));
    window.innerWidth = 1280;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("resume el rango con días inclusivos y pide la fecha final", () => {
    expect(formatDraftRangeSummary({ from: new Date(2025, 10, 1) })).toBe("Elige la fecha final");
    expect(formatDraftRangeSummary({ from: new Date(2025, 10, 1), to: new Date(2025, 10, 21) })).toBe(
      "Del 1 nov 2025 al 21 nov 2025 (21 días)",
    );
    expect(formatDraftRangeSummary({ from: new Date(2025, 10, 1), to: new Date(2025, 10, 1) })).toBe(
      "Del 1 nov 2025 al 1 nov 2025 (1 día)",
    );
  });

  it("salta de año sin selectores duplicados y aplica el mismo rango elegido", () => {
    const onCustomRangeChange = vi.fn();
    render(<TimeFilter value={THIS_MONTH_SENTINEL} onChange={vi.fn()} onCustomRangeChange={onCustomRangeChange} />);

    fireEvent.click(screen.getByRole("button", { name: "Este Mes" }));
    fireEvent.click(screen.getByRole("button", { name: "Rango Personalizado" }));

    expect(screen.getByText("📅 Rango personalizado")).toBeInTheDocument();
    expect(screen.getByText("Elige la fecha final")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Aplicar" })).toBeDisabled();
    expect(screen.queryByText(/Month:|Year:/)).not.toBeInTheDocument();
    expect(screen.getAllByText("Lu")).toHaveLength(2);
    expect(screen.getAllByText("Do")).toHaveLength(2);

    const year2025 = screen.getByRole("button", { name: "2025" });
    fireEvent.click(year2025);
    expect(year2025).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Octubre 2025")).toBeInTheDocument();
    expect(screen.getByText("Noviembre 2025")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Ir al mes anterior" })).toHaveLength(1);
    expect(screen.getAllByRole("button", { name: "Ir al mes siguiente" })).toHaveLength(1);

    const november = screen.getByRole("grid", { name: "Noviembre 2025" });
    fireEvent.click(within(november).getByRole("gridcell", { name: "3" }));
    expect(screen.getByText("Elige la fecha final")).toBeInTheDocument();
    fireEvent.click(within(november).getByRole("gridcell", { name: "21" }));
    expect(screen.getByText("Del 3 nov 2025 al 21 nov 2025 (19 días)")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Aplicar" }));
    expect(onCustomRangeChange).toHaveBeenCalledTimes(1);
    const [from, to] = onCustomRangeChange.mock.calls[0];
    expect([toDateStr(from), toDateStr(to)]).toEqual(["2025-11-03", "2025-11-21"]);
  });

  it.each([
    { label: "Mismo periodo 2025", from: "2025-11-01", to: "2025-11-21" },
    { label: "Mismo periodo 2024", from: "2024-11-01", to: "2024-11-21" },
  ])("prepara $label y solo lo envía al aplicar", ({ label, from, to }) => {
    const onCompCustomRangeChange = vi.fn();
    const onComparisonChange = vi.fn();
    render(
      <TimeFilter
        value={CUSTOM_SENTINEL}
        onChange={vi.fn()}
        customFrom={new Date(2026, 10, 1)}
        customTo={new Date(2026, 10, 21)}
        comparisonPeriod="previous"
        onComparisonChange={onComparisonChange}
        onCompCustomRangeChange={onCompCustomRangeChange}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Periodo Anterior" }));
    fireEvent.click(screen.getByRole("button", { name: "Personalizado…" }));
    expect(screen.getByText("📅 Rango de comparación")).toBeInTheDocument();
    expect(screen.queryByText(/Month:|Year:/)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: label }));
    expect(screen.getByText(`Del 1 nov ${from.slice(0, 4)} al 21 nov ${to.slice(0, 4)} (21 días)`)).toBeInTheDocument();
    expect(onCompCustomRangeChange).not.toHaveBeenCalled();
    expect(onComparisonChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Aplicar" }));
    expect(onCompCustomRangeChange).toHaveBeenCalledTimes(1);
    const [appliedFrom, appliedTo] = onCompCustomRangeChange.mock.calls[0];
    expect([toDateStr(appliedFrom), toDateStr(appliedTo)]).toEqual([from, to]);
    expect(onComparisonChange).toHaveBeenCalledWith("custom");
  });

  it("muestra un solo mes en pantalla móvil", () => {
    window.innerWidth = 390;
    render(<TimeFilter value={THIS_MONTH_SENTINEL} onChange={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Este Mes" }));
    fireEvent.click(screen.getByRole("button", { name: "Rango Personalizado" }));

    expect(screen.getByText("Noviembre 2026")).toBeInTheDocument();
    expect(screen.queryByText("Diciembre 2026")).not.toBeInTheDocument();
    expect(screen.getAllByText("Lu")).toHaveLength(1);
  });
});
