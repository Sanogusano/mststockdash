import type { ReactNode } from "react";

/** Métrica compacta sobre fondo slate, con la cifra en tipografía tabular. */
export function Metrica({ label, value, neg, pos, size = "sm" }: { label: string; value: string; neg?: boolean; pos?: boolean; size?: "sm" | "lg" }) {
  const color = neg ? "text-rose-600" : pos ? "text-emerald-600" : "text-foreground";
  const lg = size === "lg";
  return (
    <div className={`rounded-md bg-slate-50 ${lg ? "p-3" : "p-2"}`}>
      <div className={`${lg ? "text-xs" : "text-[10px]"} text-muted-foreground leading-tight`}>{label}</div>
      <div className={`${lg ? "text-base" : "text-sm"} font-medium tabular-nums mt-1 ${color}`}>{value}</div>
    </div>
  );
}

/** Tarjeta de red (nivel 1) */
export function CardRed({
  titulo, valor, detalle, tono, icon: Icon,
}: {
  titulo: string; valor: string; detalle?: ReactNode;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  tono: "neutral" | "rose" | "amber" | "emerald"; icon: any;
}) {
  const tonos = {
    neutral: "bg-slate-50 border-slate-200 text-slate-700",
    rose: "bg-rose-50 border-rose-200 text-rose-700",
    amber: "bg-amber-50 border-amber-200 text-amber-700",
    emerald: "bg-emerald-50 border-emerald-200 text-emerald-700",
  }[tono];
  return (
    <div className={`rounded-xl border p-4 ${tonos}`}>
      <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider font-medium opacity-80">
        <Icon className="h-3.5 w-3.5" />
        {titulo}
      </div>
      <div className="mt-2 text-2xl font-semibold tabular-nums text-foreground">{valor}</div>
      {detalle && <div className="mt-1 text-xs text-muted-foreground">{detalle}</div>}
    </div>
  );
}
