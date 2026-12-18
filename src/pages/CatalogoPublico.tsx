import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { CheckCircle2, Minus, Plus, ShoppingBag, SlidersHorizontal, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Checkbox } from "@/components/ui/checkbox";
import { useIsMobile } from "@/hooks/use-mobile";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  FILTROS_VACIOS, RANGOS_PRECIO, UMBRAL_FILTROS, emailValido, filtrarProductos, nFiltros, mensajePedidoRegistrado,
  normalizarCelular, opcionesFiltros, waNumero, type FiltrosPublicos, type OrdenPublico, type PedidoRegistrado,
} from "@/lib/catalogo-publico";
import {
  agregarProductoAlPedido, restaurarCarrito,
  cambiarCantidadPedido,
  formatCOP,
  totalPedido,
  unidadesPedido,
  type PedidoItem,
} from "@/lib/catalogo";
import { imagenReducida } from "@/lib/catalogo-export";
import logo from "@/assets/monastery-logo-white.png";

type Talla = { sku: string; talla: string; disponible: number; ultimas: boolean };
type Prod = {
  product_id: string; nombre: string; color: string | null; color_hex?: string | null; imagen: string | null; precio: number; precio_antes: number | null;
  pct_descuento: number | null; categoria?: string | null; genero?: string | null; disponible: number; agotado: boolean; ultimas_unidades: boolean; vendidas_24h: number; vendidas_7d: number; tallas: Talla[];
};
type Resp = { estado: "activo" | "vencido" | "no_existe"; titulo?: string; expira_en?: string; whatsapp?: string; stock_origen?: string | null; productos?: Prod[]; total?: number; agotados?: number };

const WEB = "https://monasterycouture.com";
const waUrl = (num: string | undefined, txt: string) => `https://wa.me/${waNumero(num)}?text=${encodeURIComponent(txt)}`;

function leerPedidoLocal(slug: string): PedidoItem[] {
  try {
    const valor = JSON.parse(localStorage.getItem(`pedido_catalogo_${slug}`) ?? "[]");
    return Array.isArray(valor) ? valor as PedidoItem[] : [];
  } catch {
    return [];
  }
}

export function restante(ms: number) {
  const t = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
  return `${h}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <FranjaLogo />
      <div className="mx-auto max-w-xl px-3 pb-10">{children}
        <p className="mt-8 text-center text-xs text-muted-foreground">Precios y disponibilidad sujetos a cambio</p>
      </div>
    </div>
  );
}
/** Franja negra superior con el logo oficial blanco, centrado. */
const FranjaLogo = () => (
  <div className="bg-black py-4">
    <div className="flex justify-center"><img src={logo} alt="MONASTERY" className="h-12 w-auto object-contain sm:h-14" /></div>
  </div>
);

export default function CatalogoPublicoPage() {
  const { slug = "" } = useParams();
  const [d, setD] = useState<Resp | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [ahora, setAhora] = useState(Date.now());
  const [pedido, setPedido] = useState<PedidoItem[]>(() => leerPedidoLocal(slug));
  const [pedidoAbierto, setPedidoAbierto] = useState(false);
  const [filtros, setFiltros] = useState<FiltrosPublicos>(FILTROS_VACIOS);
  const [formAbierto, setFormAbierto] = useState(false);
  const [enviado, setEnviado] = useState<{ r: PedidoRegistrado; url: string } | null>(null);
  const [sp] = useSearchParams();
  const token = sp.get("r");
  const [dest, setDest] = useState<Destinatario | null>(null);
  const listoGuardar = useRef(false);

  // Enlace personal: abre el destinatario y restaura su carrito (una vez cargado el catálogo).
  useEffect(() => {
    if (!token || !d?.productos) return;
    let vivo = true;
    supabase.rpc("catalogo_destinatario_abrir", { p_slug: slug, p_token: token }).then(({ data }) => {
      if (!vivo) return;
      const x = data as unknown as Destinatario | null;
      setDest(x);
      if (x && !x.pedido_enviado && x.carrito?.length) {
        const r = restaurarCarrito(x.carrito, d.productos ?? []);
        if (r.length) setPedido(r);
      }
      listoGuardar.current = true;
    }, () => { listoGuardar.current = true; });
    return () => { vivo = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, slug, d]);
  useEffect(() => {
    if (!token || !listoGuardar.current) return;
    const t = setTimeout(() => {
      supabase.rpc("catalogo_carrito_guardar", { p_slug: slug, p_token: token, p_items: pedido.map((i) => ({ sku: i.sku, cantidad: i.cantidad })) })
        .then(() => undefined, () => undefined);
    }, 1500);
    return () => clearTimeout(t);
  }, [pedido, token, slug]);

  useEffect(() => {
    document.title = "Catálogo Monastery";
    supabase.rpc("catalogo_publico", { p_slug: slug }).then(({ data, error }) => {
      if (error) setErr(error.message); else setD(data as unknown as Resp);
    });
  }, [slug]);
  useEffect(() => { const t = setInterval(() => setAhora(Date.now()), 1000); return () => clearInterval(t); }, []);
  useEffect(() => {
    try { localStorage.setItem(`pedido_catalogo_${slug}`, JSON.stringify(pedido)); } catch { /* El pedido sigue disponible durante esta visita. */ }
  }, [pedido, slug]);

  const todos = useMemo(() => d?.productos ?? [], [d]);
  const conFiltros = todos.length > UMBRAL_FILTROS;
  const opciones = useMemo(() => opcionesFiltros(todos), [todos]);
  const productos = useMemo(() => filtrarProductos(todos, conFiltros ? filtros : FILTROS_VACIOS), [todos, filtros, conFiltros]);
  const disponibilidad = useMemo(() => new Map(
    (d?.productos ?? []).flatMap((p) => p.tallas.map((t) => [t.sku, Number(t.disponible) || 0] as const)),
  ), [d]);

  const agregar = (p: Prod, talla: Talla) => {
    const resultado = agregarProductoAlPedido(pedido, p, talla);
    if (!resultado.agregado) {
      toast.error("No hay más unidades de esa talla");
      return false;
    }
    setPedido(resultado.pedido);
    toast.success("Agregado al pedido");
    return true;
  };
  const cambiarCantidad = (item: PedidoItem, delta: number) => {
    const disponible = disponibilidad.get(item.sku) ?? 0;
    if (delta > 0 && item.cantidad >= disponible) {
      toast.error("No hay más unidades de esa talla");
      return;
    }
    setPedido((actual) => cambiarCantidadPedido(actual, item.sku, delta, disponible));
  };
  const eliminar = (sku: string) => {
    const siguiente = pedido.filter((item) => item.sku !== sku);
    setPedido(siguiente);
    if (!siguiente.length) setPedidoAbierto(false);
  };

  if (err) return <Shell><p className="text-center text-sm text-destructive">{err}</p></Shell>;
  if (!d) return <Shell><p className="text-center text-sm text-muted-foreground">Cargando catálogo…</p></Shell>;

  if (d.estado === "no_existe") return (
    <Shell>
      <div className="mt-16 space-y-4 text-center">
        <h1 className="text-xl font-semibold">Este catálogo no existe</h1>
        <Button asChild variant="outline"><a href={WEB}>Ir a monasterycouture.com</a></Button>
      </div>
    </Shell>
  );
  const vencidoPorReloj = d.expira_en ? new Date(d.expira_en).getTime() <= ahora : false;
  if (d.estado === "vencido" || vencidoPorReloj) return (
    <Shell>
      <div className="mt-16 space-y-4 text-center">
        <h1 className="text-lg font-semibold">Este catálogo ya venció. Muchos de estos productos ya no están disponibles o cambiaron de precio.</h1>
        <div className="flex flex-col gap-2">
          <Button asChild className="bg-success text-success-foreground hover:bg-success/90">
            <a href={waUrl(d.whatsapp, "Hola, abrí un catálogo vencido y quiero ver qué hay disponible")} target="_blank" rel="noreferrer">Escríbenos por WhatsApp</a>
          </Button>
          <Button asChild variant="outline"><a href={WEB}>Ir a monasterycouture.com</a></Button>
        </div>
      </div>
    </Shell>
  );

  const ms = new Date(d.expira_en!).getTime() - ahora;
  const total = totalPedido(pedido);
  const enviarPedido = () => { setPedidoAbierto(false); setFormAbierto(true); };
  const registrado = (r: PedidoRegistrado, cliente: string) => {
    supabase.rpc("catalogo_publico_clic", { p_slug: slug }).then(() => undefined, () => undefined);
    const url = waUrl(r.whatsapp || d.whatsapp, mensajePedidoRegistrado(r, cliente));
    setEnviado({ r, url });
    setFormAbierto(false);
    setPedido([]);
    if (Number(r.ajustados) > 0) {
      toast.warning("Algunas tallas tenían menos unidades disponibles; ajustamos las cantidades.");
    }
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <FranjaLogo />
      <div className={cn("sticky top-0 z-10 px-3 py-2 text-center text-sm font-medium", ms < 6 * 3600e3 ? "bg-destructive text-destructive-foreground" : "bg-foreground text-background")}>
        Este catálogo vence en {restante(ms)}
      </div>
      {d.stock_origen === "showroom" && (
        <p className="border-b border-border bg-muted px-3 py-2.5 text-center text-sm font-medium text-foreground">
          Disponible en Showroom Monastery · Aparta y recoge en tienda
        </p>
      )}
      <div className="mx-auto max-w-xl px-3 pb-10">
        {d.titulo && <h1 className="mb-3 text-center text-base font-semibold">{d.titulo}</h1>}
        {dest?.nombre && <p className="mb-3 text-center text-sm text-muted-foreground">Hola {dest.nombre}, esta selección es para ti</p>}
        {dest?.pedido_enviado && !enviado && (
          <p className="mb-3 rounded-md border border-success bg-success/10 px-3 py-2 text-center text-xs">Ya enviaste el pedido {dest.pedido_enviado}. Puedes armar uno nuevo.</p>
        )}
        {(d.agotados ?? 0) > 0 && (
          <p className="mb-3 rounded-md border border-border bg-muted px-3 py-2 text-center text-xs text-muted-foreground">
            {d.agotados} productos de este catálogo ya se agotaron.
          </p>
        )}
        {enviado && (
          <div className="mb-3 rounded-lg border border-success bg-success/10 p-3 text-center">
            <p className="flex items-center justify-center gap-2 text-sm font-semibold"><CheckCircle2 className="h-4 w-4 text-success" />Pedido {enviado.r.consecutivo} enviado</p>
            <Button asChild size="sm" className="mt-2 bg-success text-success-foreground hover:bg-success/90">
              <a href={enviado.url} target="_blank" rel="noreferrer">Abrir WhatsApp de nuevo</a>
            </Button>
          </div>
        )}
        {conFiltros && <BarraFiltros f={filtros} setF={setFiltros} opciones={opciones} todos={todos} total={productos.length} />}
        {conFiltros && productos.length === 0 && <p className="py-10 text-center text-sm text-muted-foreground">No hay productos con esos filtros</p>}
        <div className={cn("grid grid-cols-2 gap-3", pedido.length > 0 && "pb-24")}>
          {productos.map((p) => <Tarjeta key={p.product_id} p={p} onAgregar={(talla) => agregar(p, talla)} />)}
        </div>
        <p className="mt-8 text-center text-xs text-muted-foreground">Precios y disponibilidad sujetos a cambio</p>
      </div>

      {pedido.length > 0 && (
        <>
          <button
            type="button"
            onClick={() => setPedidoAbierto(true)}
            className="fixed inset-x-0 bottom-0 z-40 flex min-h-14 items-center justify-center gap-2 bg-foreground px-4 py-3 text-sm font-semibold text-background shadow-lg"
          >
            <ShoppingBag className="h-5 w-5" />
            Ver pedido ({unidadesPedido(pedido)} productos) · {formatCOP(total)}
          </button>
          <Sheet open={pedidoAbierto} onOpenChange={setPedidoAbierto}>
            <SheetContent side="bottom" className="mx-auto max-h-[85vh] w-full max-w-xl overflow-y-auto p-4 sm:p-6">
              <SheetHeader>
                <SheetTitle>Tu pedido</SheetTitle>
                <SheetDescription className="sr-only">Revisa los productos y las cantidades de tu pedido.</SheetDescription>
              </SheetHeader>
              <div className="divide-y divide-border">
                {pedido.map((item) => {
                  const disponible = disponibilidad.get(item.sku) ?? 0;
                  return (
                    <div key={item.sku} className="flex gap-3 py-4">
                      {item.imagen ? (
                        <img src={imagenReducida(item.imagen)} alt={item.nombre} className="h-20 w-16 shrink-0 rounded object-cover" />
                      ) : <div className="h-20 w-16 shrink-0 rounded bg-muted" />}
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold leading-tight">{item.nombre}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{[item.color, `Talla ${item.talla}`].filter(Boolean).join(" · ")}</p>
                        <p className="mt-1 text-sm font-medium">{formatCOP(item.precio)} c/u</p>
                        <div className="mt-2 flex items-center gap-2">
                          <Button type="button" variant="outline" size="icon" className="h-8 w-8" disabled={item.cantidad <= 1} onClick={() => cambiarCantidad(item, -1)} aria-label={`Quitar una unidad de ${item.nombre}`}>
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="w-6 text-center text-sm font-semibold">{item.cantidad}</span>
                          <Button type="button" variant="outline" size="icon" className="h-8 w-8" disabled={item.cantidad >= disponible} onClick={() => cambiarCantidad(item, 1)} aria-label={`Agregar una unidad de ${item.nombre}`}>
                            <Plus className="h-4 w-4" />
                          </Button>
                          <Button type="button" variant="ghost" size="icon" className="ml-auto h-8 w-8 text-destructive" onClick={() => eliminar(item.sku)} aria-label={`Eliminar ${item.nombre}`}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-between border-t border-border py-4 text-base font-bold">
                <span>Total</span><span>{formatCOP(total)}</span>
              </div>
              <Button className="w-full bg-success text-success-foreground hover:bg-success/90" size="lg" onClick={enviarPedido}>
                Enviar pedido
              </Button>
              <Button variant="outline" className="mt-2 w-full" onClick={() => setPedidoAbierto(false)}>Seguir comprando</Button>
            </SheetContent>
          </Sheet>
        </>
      )}
      <FormularioPedido abierto={formAbierto} onOpenChange={setFormAbierto} slug={slug} pedido={pedido} onRegistrado={registrado} token={token} dest={dest} />
    </div>
  );
}

type Destinatario = { nombre: string | null; celular_mask: string | null; carrito: { sku: string; cantidad: number }[] | null; pedido_enviado: string | null };

function FormularioPedido({ abierto, onOpenChange, slug, pedido, onRegistrado, token, dest }: {
  abierto: boolean; onOpenChange: (v: boolean) => void; slug: string; pedido: PedidoItem[];
  onRegistrado: (r: PedidoRegistrado, cliente: string) => void; token: string | null; dest: Destinatario | null;
}) {
  const [nombre, setNombre] = useState("");
  const [cambiarCel, setCambiarCel] = useState(false);
  const usaMask = !!(token && dest?.celular_mask && !cambiarCel);
  useEffect(() => { if (dest?.nombre) setNombre((v) => v || dest.nombre!); }, [dest]);
  const [email, setEmail] = useState("");
  const [cel, setCel] = useState("");
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [enviando, setEnviando] = useState(false);
  const confirmar = async () => {
    const n = nombre.trim().slice(0, 120);
    const celular = normalizarCelular(cel);
    const e: Record<string, string> = {};
    if (!n) e.nombre = "Escribe tu nombre completo";
    if (!emailValido(email) || email.length > 255) e.email = "Escribe un correo válido";
    if (!usaMask && !celular) e.cel = "Celular de 10 dígitos que empiece por 3";
    setErrores(e);
    if (Object.keys(e).length || (!usaMask && !celular) || enviando) return;
    setEnviando(true);
    const { data, error } = await supabase.rpc("catalogo_pedido_registrar", {
      p_slug: slug, p_nombre: n, p_email: email.trim(), p_celular: usaMask ? "" : celular!,
      p_items: pedido.map((i) => ({ sku: i.sku, cantidad: i.cantidad })),
      ...(token ? { p_token: token } : {}),
    });
    setEnviando(false);
    if (error) { toast.error(error.message); return; }
    onRegistrado(data as unknown as PedidoRegistrado, n);
  };
  return (
    <Dialog open={abierto} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Enviar pedido</DialogTitle>
          <DialogDescription>Una asesora te contactará por WhatsApp para confirmar la dirección y el método de pago.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1"><Label htmlFor="pp-nombre">Nombre completo</Label>
            <Input id="pp-nombre" value={nombre} maxLength={120} onChange={(ev) => setNombre(ev.target.value)} autoComplete="name" />
            {errores.nombre && <p className="text-xs text-destructive">{errores.nombre}</p>}</div>
          <div className="space-y-1"><Label htmlFor="pp-email">Correo</Label>
            <Input id="pp-email" type="email" value={email} maxLength={255} onChange={(ev) => setEmail(ev.target.value)} autoComplete="email" />
            {errores.email && <p className="text-xs text-destructive">{errores.email}</p>}</div>
          {usaMask ? (
            <p className="text-sm">Celular: {dest!.celular_mask}{" "}
              <button type="button" className="text-primary underline" onClick={() => { setCambiarCel(true); setCel(""); }}>Cambiar</button></p>
          ) : <div className="space-y-1"><Label htmlFor="pp-cel">Celular</Label>
            <Input id="pp-cel" type="tel" inputMode="tel" value={cel} maxLength={20} placeholder="300 123 4567" onChange={(ev) => setCel(ev.target.value)} autoComplete="tel" />
            {errores.cel && <p className="text-xs text-destructive">{errores.cel}</p>}</div>}
        </div>
        <DialogFooter>
          <Button className="w-full bg-success text-success-foreground hover:bg-success/90" disabled={enviando} onClick={confirmar}>
            {enviando ? "Enviando…" : "Confirmar pedido"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

type Opciones = ReturnType<typeof opcionesFiltros>;
type ClaveFiltro = "categorias" | "tallas" | "colores" | "precios";
const CLARO = /^#?(f|e|d)[0-9a-f](f|e|d)[0-9a-f](f|e|d)[0-9a-f]$/i;

function BarraFiltros({ f, setF, opciones, todos, total }: {
  f: FiltrosPublicos; setF: (f: FiltrosPublicos) => void; opciones: Opciones; todos: Prod[]; total: number;
}) {
  const [abierto, setAbierto] = useState(false);
  const [borrador, setBorrador] = useState<FiltrosPublicos>(f);
  const movil = useIsMobile();
  const n = nFiltros(f);
  const nBorrador = useMemo(() => filtrarProductos(todos, borrador).length, [todos, borrador]);
  const abrir = () => { setBorrador(f); setAbierto(true); };
  const toggle = (k: ClaveFiltro, v: string) => {
    const arr = borrador[k] as string[];
    setBorrador({ ...borrador, [k]: arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v] });
  };
  const quitar = (k: ClaveFiltro, v: string) => setF({ ...f, [k]: (f[k] as string[]).filter((x) => x !== v) });
  const etiquetaPrecio = (id: string) => RANGOS_PRECIO.find((r) => r.id === id)?.label ?? id;
  const activos: { k: ClaveFiltro; v: string; label: string }[] = [
    ...f.categorias.map((v) => ({ k: "categorias" as const, v, label: v })),
    ...f.tallas.map((v) => ({ k: "tallas" as const, v, label: `Talla ${v}` })),
    ...f.colores.map((v) => ({ k: "colores" as const, v, label: v })),
    ...f.precios.map((v) => ({ k: "precios" as const, v, label: etiquetaPrecio(v) })),
  ];
  const sel = (k: ClaveFiltro) => (borrador[k] as string[]).length;
  const tituloSeccion = (t: string, k: ClaveFiltro) => <span>{t}{sel(k) > 0 && <span className="ml-1.5 text-xs font-normal text-muted-foreground">({sel(k)})</span>}</span>;

  return (
    <div className="sticky top-9 z-[5] -mx-3 mb-3 border-b border-border bg-background/95 px-3 py-2 backdrop-blur">
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={abrir}>
          <SlidersHorizontal className="mr-1 h-4 w-4" />Filtrar{n > 0 ? ` · ${n}` : ""}
        </Button>
        <select aria-label="Orden" value={f.orden} onChange={(e) => setF({ ...f, orden: e.target.value as OrdenPublico })}
          className="h-9 rounded-md border border-input bg-background px-2 text-sm">
          <option value="vendidos">Más vendidos</option>
          <option value="precio">Menor precio</option>
          <option value="descuento">Mayor descuento</option>
        </select>
        <span className="ml-auto whitespace-nowrap text-xs text-muted-foreground">{total} productos</span>
      </div>
      {activos.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {activos.map((a) => (
            <button key={a.k + a.v} type="button" onClick={() => quitar(a.k, a.v)} aria-label={`Quitar ${a.label}`}
              className="inline-flex items-center gap-1 rounded-full border border-foreground px-2.5 py-0.5 text-xs">
              {a.label}<X className="h-3 w-3" />
            </button>
          ))}
          <button type="button" className="ml-1 text-xs font-medium underline" onClick={() => setF({ ...FILTROS_VACIOS, orden: f.orden })}>Limpiar</button>
        </div>
      )}

      <Sheet open={abierto} onOpenChange={setAbierto}>
        <SheetContent side={movil ? "bottom" : "right"}
          className={cn("flex flex-col gap-0 p-0", movil ? "h-[90vh] rounded-t-xl" : "w-[380px] sm:max-w-[380px]")}>
          <SheetHeader className="border-b border-border px-4 py-3 text-left">
            <SheetTitle>Filtrar</SheetTitle>
            <SheetDescription className="sr-only">Elige los filtros del catálogo.</SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-4">
            <Accordion type="multiple" defaultValue={["categorias"]}>
              {opciones.categorias.length > 0 && (
                <AccordionItem value="categorias">
                  <AccordionTrigger className="text-sm">{tituloSeccion("Categoría", "categorias")}</AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-0.5">
                      {opciones.categorias.map((o) => (
                        <label key={o.v} className="flex cursor-pointer items-center gap-3 rounded px-1 py-1.5 text-sm hover:bg-muted">
                          <Checkbox checked={borrador.categorias.includes(o.v)} onCheckedChange={() => toggle("categorias", o.v)} />
                          <span className="flex-1">{o.v}</span>
                          <span className="text-xs text-muted-foreground">{o.n}</span>
                        </label>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              )}
              {opciones.tallas.length > 0 && (
                <AccordionItem value="tallas">
                  <AccordionTrigger className="text-sm">{tituloSeccion("Talla", "tallas")}</AccordionTrigger>
                  <AccordionContent>
                    <div className="flex flex-wrap gap-2">
                      {opciones.tallas.map((t) => {
                        const on = borrador.tallas.includes(t);
                        return (
                          <button key={t} type="button" aria-pressed={on} onClick={() => toggle("tallas", t)}
                            className={cn("h-10 min-w-10 rounded border px-2 text-sm", on ? "border-foreground bg-foreground text-background" : "border-border")}>
                            {t}
                          </button>
                        );
                      })}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              )}
              {opciones.colores.length > 0 && (
                <AccordionItem value="colores">
                  <AccordionTrigger className="text-sm">{tituloSeccion("Color", "colores")}</AccordionTrigger>
                  <AccordionContent>
                    <div className="grid grid-cols-4 gap-x-2 gap-y-3">
                      {opciones.colores.map((o) => {
                        const on = borrador.colores.includes(o.v);
                        const claro = !o.hex || CLARO.test(o.hex) || o.hex.toUpperCase() === "#FFFFFF";
                        return (
                          <button key={o.v} type="button" aria-pressed={on} onClick={() => toggle("colores", o.v)} className="flex flex-col items-center gap-1 text-[11px]">
                            <span className={cn("rounded-full p-0.5 ring-offset-background", on ? "ring-2 ring-foreground ring-offset-1" : "")}>
                              <span className={cn("block h-7 w-7 rounded-full", claro ? "border border-border" : "")}
                                style={{ background: o.hex ?? "hsl(var(--muted))" }} />
                            </span>
                            <span className={cn("text-center leading-tight", on && "font-semibold")}>{o.v}</span>
                          </button>
                        );
                      })}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              )}
              {opciones.precios.length > 0 && (
                <AccordionItem value="precios">
                  <AccordionTrigger className="text-sm">{tituloSeccion("Precio", "precios")}</AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-0.5">
                      {opciones.precios.map((o) => (
                        <label key={o.v} className="flex cursor-pointer items-center gap-3 rounded px-1 py-1.5 text-sm hover:bg-muted">
                          <Checkbox checked={borrador.precios.includes(o.v)} onCheckedChange={() => toggle("precios", o.v)} />
                          <span className="flex-1">{o.label}</span>
                          <span className="text-xs text-muted-foreground">{o.n}</span>
                        </label>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              )}
            </Accordion>
          </div>
          <div className="flex items-center gap-3 border-t border-border px-4 py-3">
            <button type="button" className="text-sm font-medium underline" onClick={() => setBorrador({ ...FILTROS_VACIOS, orden: f.orden })}>Limpiar</button>
            <Button className="flex-1" onClick={() => { setF({ ...borrador, orden: f.orden }); setAbierto(false); }}>
              Ver {nBorrador} productos
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

function Tarjeta({ p, onAgregar }: { p: Prod; onAgregar: (talla: Talla) => boolean }) {
  const [talla, setTalla] = useState<Talla | null>(null);
  const pct = Math.round(Number(p.pct_descuento) || 0);
  const antes = p.precio_antes && Number(p.precio_antes) > Number(p.precio) ? p.precio_antes : null;
  const agregar = () => {
    if (!talla) return;
    if (onAgregar(talla)) setTalla(null);
  };
  return (
    <div className={cn("flex flex-col overflow-hidden rounded-lg border border-border bg-card", p.agotado && "opacity-60 grayscale")}>
      <div className="relative aspect-[4/5] bg-muted">
        {p.imagen && <img src={imagenReducida(p.imagen)} alt={p.nombre} loading="lazy" className="h-full w-full object-cover" />}
        {pct > 0 && !p.agotado && <span className="absolute left-2 top-2 rounded bg-destructive px-1.5 py-0.5 text-xs font-bold text-destructive-foreground">-{pct}%</span>}
        {p.agotado && <span className="absolute inset-0 m-auto h-fit w-fit -rotate-12 rounded border-2 border-foreground px-3 py-1 text-sm font-bold tracking-widest text-foreground bg-background/80">AGOTADO</span>}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-2">
        <p className="text-sm font-semibold leading-tight">{p.nombre}</p>
        {p.color && <p className="text-xs text-muted-foreground">{p.color}</p>}
        <div className="flex items-baseline gap-1.5">
          <span className="text-lg font-bold">{formatCOP(p.precio)}</span>
          {antes && <span className="text-xs text-muted-foreground line-through">{formatCOP(antes)}</span>}
        </div>
        {!p.agotado && p.vendidas_24h > 0 && <p className="text-[11px] font-medium text-destructive">🔥 {p.vendidas_24h} vendidas en las últimas 24 h</p>}
        {!p.agotado && p.ultimas_unidades && <p className="text-[11px] font-medium text-warning-foreground">¡Últimas {p.disponible} unidades!</p>}
        {!p.agotado && (
          <>
            <div className="mt-1 flex flex-wrap gap-1">
              {p.tallas.map((t) => {
                const off = !(t.disponible > 0);
                return (
                  <button key={t.sku} disabled={off} onClick={() => setTalla(t)}
                    className={cn("rounded border px-1.5 py-0.5 text-xs",
                      off ? "border-border text-muted-foreground line-through" : talla?.sku === t.sku ? "border-foreground bg-foreground text-background" : "border-border")}>
                    {t.talla}{!off && t.ultimas ? <span className="ml-1 text-[10px]">quedan {t.disponible}</span> : null}
                  </button>
                );
              })}
            </div>
            <Button size="sm" disabled={!talla} onClick={agregar} className="mt-auto bg-success text-success-foreground hover:bg-success/90">
              {talla ? "Agregar al pedido" : "Elige tu talla"}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
