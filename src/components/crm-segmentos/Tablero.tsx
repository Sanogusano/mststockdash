import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { fmtVentaNeta } from "@/lib/venta-neta-format";
import { colorSegmento, fechaCrm, historialPorMes, numeroCrm, porcentajeSegmento, SEGMENTOS, type TableroSegmentos } from "@/lib/crm-segmentos";

const CELDAS = [
  { nombre: "No puedo perderlos", fila: "1 / span 2", columna: 1 },
  { nombre: "En riesgo", fila: "1 / span 2", columna: 2 },
  { nombre: "Campeones", fila: "1", columna: 3 },
  { nombre: "Leales", fila: "2", columna: 3 },
  { nombre: "Solo de paso", fila: "3", columna: 1 },
  { nombre: "Ocasionales", fila: "3", columna: 2 },
  { nombre: "Prometedores", fila: "3", columna: 3 },
];
export function EtiquetaSegmento({ segmento }: { segmento: string }) {
  return <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium"><span className="h-2 w-2 rounded-full" style={{ background: colorSegmento(segmento) }} />{segmento}</span>;
}
export function MapaSegmentos({ data, abrir }: { data: TableroSegmentos; abrir: (s: string) => void }) {
  const total = data.segmentos.reduce((n, s) => n + Number(s.clientes), 0);
  return <Card><CardHeader><CardTitle className="text-base">Mapa de segmentos</CardTitle><p className="text-sm text-muted-foreground">Selecciona un segmento para ver sus clientes · {numeroCrm(total)} clientes en total</p></CardHeader>
    <CardContent className="overflow-x-auto"><div className="min-w-[560px]">
      <div className="mb-2 text-xs font-medium text-muted-foreground">Valor actual</div>
      <div className="flex gap-3"><div className="grid w-12 shrink-0 grid-rows-3 items-center text-xs text-muted-foreground"><span>Alto</span><span>Medio</span><span>Bajo</span></div>
        <div className="grid flex-1 grid-cols-3 grid-rows-3 gap-2">
          {CELDAS.map((c) => { const s = data.segmentos.find((s) => s.segmento === c.nombre); const color = colorSegmento(c.nombre);
            return <button key={c.nombre} type="button" aria-label={`Ver segmento ${c.nombre}`} onClick={() => abrir(c.nombre)} className="flex min-h-32 flex-col items-start justify-center rounded-lg border border-border border-t-4 p-3 text-left transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" style={{ gridRow: c.fila, gridColumn: c.columna, borderTopColor: color, backgroundColor: `${color}0a` }}>
              <span className="text-sm font-semibold" style={{ color }}>{c.nombre}</span>
              <span className="mt-2 text-xl font-semibold tabular-nums">{numeroCrm(s?.clientes ?? 0)} <span className="text-xs font-normal text-muted-foreground">· {porcentajeSegmento(Number(s?.clientes ?? 0), total)}</span></span>
              <span className="mt-1 text-xs text-muted-foreground">Venta 12 m: {fmtVentaNeta(Number(s?.valor_12m ?? 0))}</span>
              <span className="mt-1 text-xs text-muted-foreground">{numeroCrm(s?.suscritos ?? 0)} suscritos</span>
            </button>;
          })}
        </div>
      </div><div className="ml-[60px] mt-2 grid grid-cols-3 text-center text-xs text-muted-foreground"><span>Bajo</span><span>Medio</span><span>Alto</span></div><p className="mt-2 text-center text-xs font-medium text-muted-foreground">Valor potencial</p>
    </div></CardContent></Card>;
}
export function EvolucionSegmentos({ data }: { data: TableroSegmentos }) {
  const historial = historialPorMes(data.historial);
  const segmentos = [...new Set([...SEGMENTOS, ...data.historial.map((h) => h.segmento)])];
  return <Card className="min-w-0"><CardHeader><CardTitle className="text-base">Evolución de clientes</CardTitle></CardHeader><CardContent>
    {!historial.length ? <p className="text-sm text-muted-foreground">Sin historial disponible.</p> : <div className="h-80 w-full" role="img" aria-label="Clientes por segmento y mes"><ResponsiveContainer width="100%" height="100%"><BarChart data={historial} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
      <CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="mes" tickFormatter={(s) => fechaCrm(s).replace(/^\d+ /, "")} tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
      <Tooltip labelFormatter={(s) => fechaCrm(String(s))} formatter={(n: number, s: string) => [numeroCrm(n), s]} /><Legend wrapperStyle={{ fontSize: 11 }} />
      {segmentos.map((s) => <Bar key={s} dataKey={s} stackId="clientes" isAnimationActive={false} fill={colorSegmento(s)} />)}
    </BarChart></ResponsiveContainer></div>}
  </CardContent></Card>;
}
export function MovimientosSegmentos({ data }: { data: TableroSegmentos }) {
  const movimientos = [...data.movimientos].sort((a, b) => Number(b.clientes) - Number(a.clientes));
  return <Card><CardHeader><CardTitle className="text-base">Movimientos del mes</CardTitle><p className="text-xs text-muted-foreground">{fechaCrm(data.mes)}</p></CardHeader><CardContent>
    {!movimientos.length ? <p className="text-sm text-muted-foreground">Sin movimientos este mes.</p> : <Table><TableHeader><TableRow><TableHead>Desde</TableHead><TableHead>Hacia</TableHead><TableHead className="text-right">Clientes</TableHead></TableRow></TableHeader><TableBody>{movimientos.map((m, i) => <TableRow key={`${m.desde}-${m.hacia}-${i}`}><TableCell><EtiquetaSegmento segmento={m.desde} /></TableCell><TableCell><EtiquetaSegmento segmento={m.hacia} /></TableCell><TableCell className="text-right tabular-nums">{numeroCrm(m.clientes)}</TableCell></TableRow>)}</TableBody></Table>}
  </CardContent></Card>;
}
