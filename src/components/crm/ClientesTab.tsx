import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Metrica } from "@/components/dashboard/TarjetasRed";
import { cn } from "@/lib/utils";
import { formatCOP } from "@/lib/catalogo";
import {
  NIVELES, ORDENES, RANGOS_DIAS, celularOculto, conteosRango, esDormido, filtrarClientes, iniciales, ordenarClientes,
  type ClienteCrm, type Nivel,
} from "@/lib/crm-tiendas";
import { useParamsUrl } from "@/components/ecommerce/cambios/useParamsUrl";
import { Aviso, ChipFiltro, ESTILO_NIVEL, EstadoVacio, WhatsappIcon } from "./comun";

export function ClientesTab({ clientes, total, cargando, error, saliendo, onElegir }: {
  clientes: ClienteCrm[]; total: number; cargando: boolean; error: string | null; saliendo: string | null; onElegir: (c: ClienteCrm) => void;
}) {
  const [sp, cambiar] = useParamsUrl();
  const f = { nivel: sp.get("nivel") ?? "todos", rango: sp.get("dias") ?? "todos", q: sp.get("q") ?? "" };
  const orden = sp.get("orden") ?? "prioridad";
  const conteos = conteosRango(clientes, f);
  const lista = ordenarClientes(filtrarClientes(clientes, f), orden);

  return (
    <div className="space-y-4">
      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input aria-label="Buscar por nombre" placeholder="Buscar por nombre" value={f.q} onChange={(e) => cambiar({ q: e.target.value || null })} className="h-11 pl-10 text-base" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Ordenar por</span>
            <Select value={orden} onValueChange={(v) => cambiar({ orden: v === "prioridad" ? null : v })}>
              <SelectTrigger aria-label="Ordenar por" className="h-11 w-56 text-base"><SelectValue /></SelectTrigger>
              <SelectContent>{ORDENES.map((o) => <SelectItem key={o.id} value={o.id}>{o.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted-foreground">Días sin comprar</span>
            <div role="radiogroup" aria-label="Días sin comprar" className="flex flex-wrap gap-2">
              {RANGOS_DIAS.map((r) => (
                <ChipFiltro key={r.id} activo={f.rango === r.id} onClick={() => cambiar({ dias: r.id === "todos" ? null : r.id })}>
                  {r.label} ({conteos[r.id] ?? 0})
                </ChipFiltro>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted-foreground">Nivel de bono</span>
            <div role="radiogroup" aria-label="Nivel de bono" className="flex flex-wrap gap-2">
              {NIVELES.map((n) => {
                const e = n.id === "todos" ? null : ESTILO_NIVEL[n.id as Nivel];
                return (
                  <ChipFiltro
                    key={n.id} activo={f.nivel === n.id} onClick={() => cambiar({ nivel: n.id === "todos" ? null : n.id })}
                    {...(e ? { clase: `${e.chip} hover:opacity-80`, claseActivo: `${e.activo} ring-1 ring-current` } : {})}
                  >{n.label}</ChipFiltro>
                );
              })}
            </div>
          </div>
        </div>
        {!cargando && !error && <p className="text-sm tabular-nums text-muted-foreground">Mostrando {lista.length} de {total} clientes</p>}
      </div>

      {error && <Aviso>{error}</Aviso>}
      {cargando && (
        <div aria-busy className="grid gap-3 lg:grid-cols-2">
          {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-64 rounded-xl" />)}
        </div>
      )}
      {!cargando && !error && lista.length === 0 && <EstadoVacio texto="No hay clientes en este filtro" />}
      {!cargando && !error && lista.length > 0 && (
        <ul className="grid gap-3 lg:grid-cols-2">
          {lista.map((c) => {
            const nivel = c.nivel_bono && ESTILO_NIVEL[c.nivel_bono] ? c.nivel_bono : null;
            const e = ESTILO_NIVEL[nivel ?? "bajo"];
            return (
              <li
                key={c.celular}
                className={cn("flex min-w-0 flex-col rounded-xl border border-t-[3px] border-slate-200 bg-white p-4 transition-all duration-300 hover:shadow-md",
                  e.top, saliendo === c.celular && "pointer-events-none scale-95 opacity-0")}
              >
                <div className="flex items-start gap-3">
                  <div aria-hidden className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-700">{iniciales(c.nombre)}</div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-lg font-semibold text-foreground">{c.nombre || "Sin nombre"}</p>
                    <p className="text-sm tabular-nums text-muted-foreground">{celularOculto(c.celular)}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    {nivel && <span className={cn("rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize", e.chip)}>{nivel}</span>}
                    {esDormido(c) && <span className="rounded-full border border-slate-200 px-2.5 py-0.5 text-xs text-slate-500">Dormido</span>}
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Metrica size="lg" label="Compras aquí" value={String(Number(c.compras_aqui) || 0)} />
                  <Metrica size="lg" label="Ticket promedio" value={formatCOP(c.ticket)} />
                  <Metrica size="lg" label="Días sin comprar" value={String(Number(c.dias_sin_compra) || 0)} />
                  <Metrica size="lg" label="Bono / Compra mínima" value={`${formatCOP(c.bono_sugerido)} / ${formatCOP(c.compra_minima)}`} />
                </div>
                <Button type="button" className="mt-4 h-12 w-full bg-slate-900 text-base text-white hover:bg-slate-800" onClick={() => onElegir(c)}>
                  <WhatsappIcon className="mr-2 h-5 w-5" />Preparar mensaje
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
