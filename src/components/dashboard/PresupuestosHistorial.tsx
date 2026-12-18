import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { History, ListChecks, Scale } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  MESES_PRESUPUESTO,
  diferenciaPresupuesto,
  fechaHistorialBogota,
  filtrarHistorialPresupuestos,
  formatoDiferenciaCOP,
  periodoActualBogota,
  resumenHistorialPresupuestos,
  type PresupuestoHistorialRow,
  type TipoHistorialFiltro,
} from "@/lib/presupuestos-historial";
import { fmtCOP } from "@/lib/finanzas-format";
import { cn } from "@/lib/utils";

const COLUMNAS = "id, accion, tipo, nombre_identificador, anio, mes, monto_anterior, monto_nuevo, motivo, cambiado_por_email, cambiado_en";
const TIPOS: TipoHistorialFiltro[] = ["todos", "tienda", "canal", "vendedor"];

function colorDiferencia(valor: number) {
  if (valor > 0) return "text-success";
  if (valor < 0) return "text-destructive";
  return "text-muted-foreground";
}

function estiloAccion(accion: string) {
  if (accion === "crear") return "border-success/30 bg-success/10 text-success";
  if (accion === "eliminar") return "border-destructive/30 bg-destructive/10 text-destructive";
  return "border-primary/20 bg-primary/5 text-primary";
}

/** Con `tienda` (rol tienda) solo se consultan los cambios del presupuesto de esa tienda. */
export function PresupuestosHistorial({ tienda }: { tienda?: { nombre: string } } = {}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const actual = useMemo(() => periodoActualBogota(), []);
  const anioParam = Number(searchParams.get("historial_anio"));
  const mesParam = Number(searchParams.get("historial_mes"));
  const tipoParam = searchParams.get("historial_tipo") as TipoHistorialFiltro | null;
  const anio = Number.isInteger(anioParam) && anioParam > 0 ? anioParam : actual.anio;
  const mes = Number.isInteger(mesParam) && mesParam >= 1 && mesParam <= 12 ? mesParam : actual.mes;
  const tipo: TipoHistorialFiltro = tienda ? "tienda" : tipoParam && TIPOS.includes(tipoParam) ? tipoParam : "todos";

  const { data: rows = [], isLoading, error } = useQuery({
    queryKey: ["presupuestos-historial", tienda?.nombre ?? null],
    queryFn: async () => {
      let consulta = supabase.from("presupuestos_historial").select(COLUMNAS);
      if (tienda) consulta = consulta.eq("tipo", "tienda").eq("nombre_identificador", tienda.nombre);
      const { data, error: queryError } = await consulta.order("cambiado_en", { ascending: false });
      if (queryError) throw queryError;
      return (data ?? []) as PresupuestoHistorialRow[];
    },
  });

  const anios = useMemo(() => Array.from(new Set([
    anio,
    ...rows.map((row) => Number(row.anio)).filter((value) => Number.isInteger(value) && value > 0),
  ])).sort((a, b) => b - a), [anio, rows]);

  const filtradas = useMemo(
    () => filtrarHistorialPresupuestos(rows, { anio, mes, tipo }),
    [rows, anio, mes, tipo],
  );
  const resumen = useMemo(() => resumenHistorialPresupuestos(filtradas), [filtradas]);
  const periodo = `${MESES_PRESUPUESTO[mes - 1]} ${anio}`;

  const cambiarFiltro = (campo: string, valor: string) => {
    setSearchParams((previos) => {
      const siguientes = new URLSearchParams(previos);
      siguientes.set(campo, valor);
      return siguientes;
    }, { replace: true });
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-lg">
            <History className="h-5 w-5 text-primary" />
            Historial de cambios
          </CardTitle>
          <p className="text-sm text-muted-foreground">Consulta los ajustes de presupuesto. Solo lectura.</p>
        </CardHeader>
        <CardContent className={cn("grid gap-4", tienda ? "sm:grid-cols-2" : "sm:grid-cols-3")}>
          <div className="space-y-2">
            <Label htmlFor="historial-anio">Año</Label>
            <Select value={String(anio)} onValueChange={(valor) => cambiarFiltro("historial_anio", valor)}>
              <SelectTrigger id="historial-anio"><SelectValue placeholder="Selecciona el año" /></SelectTrigger>
              <SelectContent>
                {anios.map((opcion) => <SelectItem key={opcion} value={String(opcion)}>{opcion}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="historial-mes">Mes</Label>
            <Select value={String(mes)} onValueChange={(valor) => cambiarFiltro("historial_mes", valor)}>
              <SelectTrigger id="historial-mes"><SelectValue placeholder="Selecciona el mes" /></SelectTrigger>
              <SelectContent>
                {MESES_PRESUPUESTO.map((nombre, indice) => (
                  <SelectItem key={nombre} value={String(indice + 1)}>{nombre}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {!tienda && (
          <div className="space-y-2">
            <Label htmlFor="historial-tipo">Tipo</Label>
            <Select value={tipo} onValueChange={(valor) => cambiarFiltro("historial_tipo", valor)}>
              <SelectTrigger id="historial-tipo"><SelectValue placeholder="Selecciona el tipo" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos los tipos</SelectItem>
                <SelectItem value="tienda">Tienda</SelectItem>
                <SelectItem value="canal">Canal</SelectItem>
                <SelectItem value="vendedor">Vendedor</SelectItem>
              </SelectContent>
            </Select>
          </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="rounded-lg bg-primary/10 p-3 text-primary"><ListChecks className="h-5 w-5" /></div>
            <div>
              <p className="text-sm text-muted-foreground">Cambios en {periodo}</p>
              <p className="text-2xl font-semibold tabular-nums">{isLoading ? "—" : resumen.cambios}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="rounded-lg bg-primary/10 p-3 text-primary"><Scale className="h-5 w-5" /></div>
            <div>
              <p className="text-sm text-muted-foreground">Diferencia neta de {periodo}</p>
              <p className={cn("text-2xl font-semibold tabular-nums", colorDiferencia(resumen.diferenciaNeta))}>
                {isLoading ? "—" : formatoDiferenciaCOP(resumen.diferenciaNeta)}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <p className="py-10 text-center text-sm text-muted-foreground">Cargando historial de cambios...</p>
          ) : error ? (
            <p className="px-6 py-10 text-center text-sm text-destructive">
              No se pudo cargar el historial: {error instanceof Error ? error.message : String(error)}
            </p>
          ) : filtradas.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">No hay cambios para {periodo} con los filtros seleccionados.</p>
          ) : (
            <Table className="min-w-[1180px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Tienda/Canal</TableHead>
                  <TableHead>Acción</TableHead>
                  <TableHead className="text-right">Antes</TableHead>
                  <TableHead className="text-right">Después</TableHead>
                  <TableHead className="text-right">Diferencia</TableHead>
                  <TableHead>Quién</TableHead>
                  <TableHead>Motivo</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtradas.map((row) => {
                  const diferencia = diferenciaPresupuesto(row);
                  return (
                    <TableRow key={row.id}>
                      <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                        <time dateTime={row.cambiado_en}>{fechaHistorialBogota(row.cambiado_en)}</time>
                      </TableCell>
                      <TableCell className="font-medium">{row.nombre_identificador || "—"}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={cn("capitalize", estiloAccion(row.accion))}>{row.accion}</Badge>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-right tabular-nums">
                        {row.monto_anterior === null ? "—" : fmtCOP(row.monto_anterior)}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-right tabular-nums">
                        {row.monto_nuevo === null ? "—" : fmtCOP(row.monto_nuevo)}
                      </TableCell>
                      <TableCell className={cn("whitespace-nowrap text-right font-semibold tabular-nums", colorDiferencia(diferencia))}>
                        {formatoDiferenciaCOP(diferencia)}
                      </TableCell>
                      <TableCell className="max-w-[220px] break-words text-xs">{row.cambiado_por_email?.trim() || "Sistema"}</TableCell>
                      <TableCell className="min-w-[280px] max-w-[420px] whitespace-normal text-xs text-muted-foreground">{row.motivo?.trim() || "—"}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
