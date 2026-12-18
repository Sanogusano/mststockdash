import { fmtCOP } from "@/lib/finanzas-format";

export const MESES_PRESUPUESTO = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

export type TipoHistorialFiltro = "todos" | "tienda" | "canal" | "vendedor";

export type PresupuestoHistorialRow = {
  id: number;
  accion: string;
  tipo: string | null;
  nombre_identificador: string | null;
  anio: number | null;
  mes: number | null;
  monto_anterior: number | null;
  monto_nuevo: number | null;
  motivo: string | null;
  cambiado_por_email: string | null;
  cambiado_en: string;
};

export function diferenciaPresupuesto(row: Pick<PresupuestoHistorialRow, "monto_anterior" | "monto_nuevo">) {
  return Number(row.monto_nuevo ?? 0) - Number(row.monto_anterior ?? 0);
}

export function filtrarHistorialPresupuestos(
  rows: PresupuestoHistorialRow[],
  filtros: { anio: number; mes: number; tipo: TipoHistorialFiltro },
) {
  return rows.filter((row) =>
    Number(row.anio) === filtros.anio
    && Number(row.mes) === filtros.mes
    && (filtros.tipo === "todos" || row.tipo === filtros.tipo));
}

export function resumenHistorialPresupuestos(rows: PresupuestoHistorialRow[]) {
  return {
    cambios: rows.length,
    diferenciaNeta: rows.reduce((total, row) => total + diferenciaPresupuesto(row), 0),
  };
}

export function formatoDiferenciaCOP(valor: number) {
  const signo = valor > 0 ? "+" : valor < 0 ? "-" : "";
  return `${signo}${fmtCOP(Math.abs(valor))}`;
}

export function periodoActualBogota() {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Bogota",
    year: "numeric",
    month: "numeric",
  }).formatToParts(new Date());
  const valor = (tipo: "year" | "month") => Number(partes.find((parte) => parte.type === tipo)?.value);
  return { anio: valor("year"), mes: valor("month") };
}

export function fechaHistorialBogota(valor: string) {
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return "—";
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: "America/Bogota",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(fecha);
}
