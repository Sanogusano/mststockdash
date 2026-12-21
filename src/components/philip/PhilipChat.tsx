import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Check, Copy, MessageCircle, Plus, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { debeCambiarClave } from "@/lib/cambiar-clave";
import { cn } from "@/lib/utils";
import {
  SUGERENCIAS_PHILIP, clavePhilip, filasPhilip, guardarConversacionPhilip, historialPhilip, leerConversacionPhilip,
  leerRespuestaPhilip, nuevoIdPhilip, puedeUsarPhilip,
  type ConsultaPhilip, type MensajePhilip, type RespuestaPhilip,
} from "@/lib/philip";

/** Llama la función sin límite de tiempo propio: Philip puede tardar hasta un minuto. */
async function invocarPhilip(mensajes: { role: string; content: string }[]): Promise<RespuestaPhilip> {
  try {
    const { data, error } = await supabase.functions.invoke("philip", { body: { mensajes } });
    if (error) {
      let cuerpo: Record<string, unknown> = {};
      try {
        const c = await (error as { context?: { json?: () => Promise<unknown> } }).context?.json?.();
        if (c && typeof c === "object") cuerpo = c as Record<string, unknown>;
      } catch { /* respuesta sin JSON */ }
      return leerRespuestaPhilip({ ...cuerpo, ok: false, error: cuerpo.error ?? cuerpo.mensaje ?? cuerpo.message ?? error.message });
    }
    return leerRespuestaPhilip(data);
  } catch (e) {
    return { ok: false, texto: e instanceof Error ? e.message : "No se pudo contactar a Philip.", consultas: [] };
  }
}

function Markdown({ children }: { children: string }) {
  return (
    <div className="space-y-2 break-words text-sm leading-relaxed [&_li]:my-0.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          table: ({ children }) => (
            <div className="overflow-x-auto rounded-md border border-border">
              <table className="w-full border-collapse text-xs">{children}</table>
            </div>
          ),
          th: ({ children }) => <th className="whitespace-nowrap border-b border-border bg-muted px-2 py-1.5 text-left font-semibold">{children}</th>,
          td: ({ children }) => <td className="whitespace-nowrap border-b border-border/60 px-2 py-1.5 tabular-nums">{children}</td>,
          a: ({ children, href }) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary underline">{children}</a>,
          h1: ({ children }) => <h3 className="text-base font-semibold">{children}</h3>,
          h2: ({ children }) => <h3 className="text-sm font-semibold">{children}</h3>,
          h3: ({ children }) => <h4 className="text-sm font-semibold">{children}</h4>,
          pre: ({ children }) => <pre className="overflow-x-auto rounded-md bg-muted p-2 font-mono text-xs">{children}</pre>,
          code: ({ children }) => <code className="rounded bg-muted px-1 font-mono text-xs">{children}</code>,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}

function Calculo({ consultas }: { consultas: ConsultaPhilip[] }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <div className="min-w-0">
      <button
        type="button"
        aria-expanded={abierto}
        onClick={() => setAbierto(v => !v)}
        className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground"
      >
        Ver cómo lo calculé
      </button>
      {abierto && (
        consultas.length === 0 ? (
          <p className="mt-2 text-xs text-muted-foreground">Philip no registró consultas para esta respuesta.</p>
        ) : (
          <ol className="mt-2 space-y-2">
            {consultas.map((c, i) => (
              <li key={i} className="rounded-md border border-border bg-background p-2 text-xs">
                <p className="font-medium text-foreground">{i + 1}. {c.proposito}</p>
                <p className="mt-0.5 text-muted-foreground">{filasPhilip(c.filas)}</p>
                {c.error && <p className="mt-1 break-words text-destructive">Error: {c.error}</p>}
                {c.sql && (
                  <details className="mt-1.5">
                    <summary className="cursor-pointer text-muted-foreground hover:text-foreground">SQL</summary>
                    <pre className="mt-1 max-h-64 overflow-auto whitespace-pre-wrap break-words rounded bg-muted p-2 font-mono text-[11px] leading-snug">{c.sql}</pre>
                  </details>
                )}
              </li>
            ))}
          </ol>
        )
      )}
    </div>
  );
}

function Copiar({ texto }: { texto: string }) {
  const [copiado, setCopiado] = useState(false);
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch { /* el navegador no permitió copiar */ }
  };
  return (
    <button
      type="button"
      onClick={copiar}
      aria-label={copiado ? "Respuesta copiada" : "Copiar respuesta"}
      className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
    >
      {copiado ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      {copiado ? "Copiado" : "Copiar"}
    </button>
  );
}

function Burbuja({ m }: { m: MensajePhilip }) {
  if (m.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-sm bg-primary px-3.5 py-2 text-sm text-primary-foreground">{m.content}</div>
      </div>
    );
  }
  return (
    <div className="min-w-0 space-y-1.5">
      {m.error ? (
        <div role="alert" className="max-w-[92%] whitespace-pre-wrap break-words rounded-2xl rounded-bl-sm bg-muted px-3.5 py-2 text-sm text-muted-foreground">{m.content}</div>
      ) : (
        <div className="max-w-full rounded-2xl rounded-bl-sm border border-border bg-card px-3.5 py-2.5 text-card-foreground shadow-sm">
          <Markdown>{m.content}</Markdown>
        </div>
      )}
      {(!m.error || (m.consultas?.length ?? 0) > 0) && (
        <div className="flex items-start justify-between gap-3 px-1">
          <Calculo consultas={m.consultas ?? []} />
          {!m.error && <Copiar texto={m.content} />}
        </div>
      )}
    </div>
  );
}

function Panel({ userId }: { userId: string }) {
  const clave = clavePhilip(userId);
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState<MensajePhilip[]>(() => leerConversacionPhilip(clave));
  const [texto, setTexto] = useState("");
  const [pendiente, setPendiente] = useState(false);
  const turno = useRef(0);
  const fin = useRef<HTMLDivElement>(null);
  const caja = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { guardarConversacionPhilip(clave, mensajes); }, [clave, mensajes]);
  useEffect(() => { if (abierto) fin.current?.scrollIntoView?.({ block: "end" }); }, [abierto, mensajes, pendiente]);
  useEffect(() => { if (abierto) caja.current?.focus(); }, [abierto]);

  const enviar = async (contenido: string) => {
    const limpio = contenido.trim();
    if (!limpio || pendiente) return;
    const nuevos: MensajePhilip[] = [...mensajes, { id: nuevoIdPhilip(), role: "user", content: limpio }];
    setMensajes(nuevos);
    setTexto("");
    setPendiente(true);
    const mio = ++turno.current;
    const r = await invocarPhilip(historialPhilip(nuevos));
    if (mio !== turno.current) return; // se inició otra conversación mientras respondía
    setMensajes(prev => [...prev, { id: nuevoIdPhilip(), role: "assistant", content: r.texto, error: !r.ok, consultas: r.consultas }]);
    setPendiente(false);
  };

  const nueva = () => {
    turno.current++;
    setMensajes([]);
    setPendiente(false);
    setTexto("");
    caja.current?.focus();
  };

  if (!abierto) {
    return (
      <button
        type="button"
        onClick={() => setAbierto(true)}
        className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 print:hidden"
      >
        <MessageCircle className="h-4 w-4" />
        Philip
      </button>
    );
  }

  return (
    <aside
      role="dialog"
      aria-label="Philip, analista de datos de Selliq"
      onKeyDown={e => { if (e.key === "Escape") setAbierto(false); }}
      className="fixed inset-0 z-50 flex flex-col border-border bg-background shadow-2xl sm:left-auto sm:w-[420px] sm:border-l print:hidden"
    >
      <header className="flex items-center gap-2 border-b border-border px-4 py-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <MessageCircle className="h-4 w-4" />
        </div>
        <h2 className="min-w-0 flex-1 text-sm font-semibold leading-tight text-foreground">
          Philip <span className="font-normal text-muted-foreground">· Analista de datos de Selliq</span>
        </h2>
        <Button variant="ghost" size="sm" onClick={nueva} disabled={mensajes.length === 0 && !pendiente} className="h-8 shrink-0 gap-1 px-2 text-xs">
          <Plus className="h-3.5 w-3.5" />
          Nueva conversación
        </Button>
        <Button variant="ghost" size="icon" onClick={() => setAbierto(false)} aria-label="Cerrar Philip" className="h-8 w-8 shrink-0">
          <X className="h-4 w-4" />
        </Button>
      </header>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
        {mensajes.length === 0 && !pendiente && (
          <div className="space-y-3">
            <p className="text-sm text-foreground">Hola, soy Philip. Pregúntame por ventas, presupuestos, productos o descuentos y lo consulto en los datos de Selliq.</p>
            <div className="flex flex-wrap gap-2">
              {SUGERENCIAS_PHILIP.map(s => (
                <button
                  key={s}
                  type="button"
                  onClick={() => enviar(s)}
                  className="rounded-full border border-border bg-card px-3 py-1.5 text-left text-xs text-foreground transition-colors hover:bg-muted"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {mensajes.map(m => <Burbuja key={m.id} m={m} />)}
        {pendiente && (
          <div role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="flex gap-1" aria-hidden="true">
              {[0, 150, 300].map(d => (
                <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary" style={{ animationDelay: `${d}ms` }} />
              ))}
            </span>
            Philip está consultando los datos…
          </div>
        )}
        <div ref={fin} />
      </div>

      <form
        onSubmit={e => { e.preventDefault(); enviar(texto); }}
        className="flex items-end gap-2 border-t border-border p-3"
      >
        <Textarea
          ref={caja}
          value={texto}
          onChange={e => setTexto(e.target.value)}
          onKeyDown={e => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              enviar(texto);
            }
          }}
          rows={2}
          aria-label="Pregunta para Philip"
          placeholder="Escribe tu pregunta…"
          className={cn("max-h-40 min-h-[44px] flex-1 resize-none text-sm")}
        />
        <Button type="submit" disabled={pendiente || texto.trim() === ""} className="h-11 shrink-0 gap-1.5">
          <Send className="h-4 w-4" />
          Enviar
        </Button>
      </form>
    </aside>
  );
}

/** Chat flotante de Philip: solo existe para admin y gerencia con sesión lista. */
export function PhilipChat() {
  const { session } = useAuth();
  const role = session?.user?.app_metadata?.role as string | undefined;
  if (!session || !puedeUsarPhilip(role) || debeCambiarClave(session)) return null;
  return <Panel key={session.user.id} userId={session.user.id} />;
}
