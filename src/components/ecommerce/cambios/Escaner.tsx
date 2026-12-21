import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import { Camera, Flashlight, FlashlightOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { DetectorCodigos } from "@/lib/detector-codigos";
import { AVISO_FRANJA, ERROR_FOTO_GUIA, mensajeErrorCamara, textoDiagnostico } from "@/lib/recibir-paquetes";

const CAMARA_TRASERA: MediaTrackConstraints = {
  facingMode: { ideal: "environment" },
  width: { ideal: 1920 },
  height: { ideal: 1080 },
};
const PAUSA_LECTURA_MS = 150;
const ESPERA_AVISO_MS = 10_000;

type Props = {
  onCodigo: (codigo: string) => void;
  onError: (mensaje: string) => void;
  onFotoError: (mensaje: string) => void;
};

/** Cámara trasera que lee guías (códigos de barras y QR) sobre el cuadro completo, en vivo o desde una foto. */
export function Escaner({ onCodigo, onError, onFotoError }: Props) {
  const alLeer = useRef(onCodigo);
  const alFallar = useRef(onError);
  const alFallarFoto = useRef(onFotoError);
  const video = useRef<HTMLVideoElement>(null);
  const flujo = useRef<MediaStream | null>(null);
  const detector = useRef<DetectorCodigos | null>(null);
  const activo = useRef(false);
  const leido = useRef(false);
  const procesandoFoto = useRef(false);
  const entradaFoto = useRef<HTMLInputElement>(null);
  const [listo, setListo] = useState(false);
  const [lento, setLento] = useState(false);
  const [resolucion, setResolucion] = useState<{ ancho: number; alto: number } | null>(null);
  const [leyendoFoto, setLeyendoFoto] = useState(false);
  const [soportaLinterna, setSoportaLinterna] = useState(false);
  const [linternaEncendida, setLinternaEncendida] = useState(false);
  const [errorLinterna, setErrorLinterna] = useState<string | null>(null);
  alLeer.current = onCodigo;
  alFallar.current = onError;
  alFallarFoto.current = onFotoError;

  const detener = useCallback(() => {
    try {
      flujo.current?.getTracks().forEach((pista) => pista.stop());
      if (video.current) video.current.srcObject = null;
    } catch { /* la cámara ya estaba detenida */ }
    flujo.current = null;
  }, []);

  const entregar = useCallback((texto: string) => {
    if (leido.current || !activo.current) return;
    leido.current = true;
    try { navigator.vibrate?.(100); } catch { /* sin vibración */ }
    detener();
    alLeer.current(texto);
  }, [detener]);

  useEffect(() => {
    let cancelado = false;
    let temporizador: number | undefined;
    activo.current = true;
    leido.current = false;
    const avisoLento = window.setTimeout(() => { if (!cancelado) setLento(true); }, ESPERA_AVISO_MS);

    const ciclo = async () => {
      if (cancelado || leido.current) return;
      const v = video.current;
      try {
        if (v && detector.current && !procesandoFoto.current && v.readyState >= 2) {
          const hallados = await detector.current.detect(v);
          const codigo = hallados.find((h) => h.rawValue)?.rawValue;
          if (codigo && !cancelado && !procesandoFoto.current) {
            entregar(codigo);
            return;
          }
        }
      } catch { /* cuadro que no se pudo analizar */ }
      if (!cancelado && !leido.current) temporizador = window.setTimeout(ciclo, PAUSA_LECTURA_MS);
    };

    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          alFallar.current(mensajeErrorCamara({ name: "NotSupportedError" }));
          return;
        }
        const cargaDetector = import("@/lib/detector-codigos").then((m) => m.crearDetector());
        cargaDetector.catch(() => { /* se informa más abajo */ });
        const s = await navigator.mediaDevices.getUserMedia({ video: CAMARA_TRASERA });
        if (cancelado) {
          s.getTracks().forEach((pista) => pista.stop());
          return;
        }
        flujo.current = s;
        const v = video.current;
        if (v) {
          v.srcObject = s;
          try { await v.play(); } catch { /* autoPlay ya lo inició o el navegador lo pospuso */ }
        }
        if (cancelado) return;
        const pista = s.getVideoTracks()[0];
        const ajustes = pista?.getSettings?.() ?? {};
        const ancho = ajustes.width ?? v?.videoWidth;
        const alto = ajustes.height ?? v?.videoHeight;
        if (ancho && alto) setResolucion({ ancho, alto });
        try {
          const capacidades = (pista?.getCapabilities?.() ?? {}) as MediaTrackCapabilities & { torch?: boolean };
          setSoportaLinterna(capacidades.torch === true);
        } catch { /* este navegador no expone las capacidades de la cámara */ }
        detector.current = await cargaDetector;
        if (cancelado) return;
        setListo(true);
        void ciclo();
      } catch (e) {
        if (!cancelado) {
          detener();
          alFallar.current(mensajeErrorCamara(e));
        }
      }
    })();

    return () => {
      cancelado = true;
      activo.current = false;
      window.clearTimeout(temporizador);
      window.clearTimeout(avisoLento);
      detener();
    };
  }, [detener, entregar]);

  const leerFoto = async (evento: ChangeEvent<HTMLInputElement>) => {
    const archivo = evento.target.files?.[0];
    evento.target.value = "";
    if (!archivo || leido.current || procesandoFoto.current) return;
    procesandoFoto.current = true;
    setLeyendoFoto(true);
    let imagen: ImageBitmap | null = null;
    try {
      if (!detector.current) throw new Error("Lector de fotos no disponible");
      try { imagen = await createImageBitmap(archivo); } catch { /* se intenta con el archivo original */ }
      const hallados = await detector.current.detect(imagen ?? archivo);
      const codigo = hallados.find((h) => h.rawValue)?.rawValue;
      if (!codigo) throw new Error("Sin código");
      entregar(codigo);
    } catch {
      if (activo.current && !leido.current) alFallarFoto.current(ERROR_FOTO_GUIA);
    } finally {
      try { imagen?.close(); } catch { /* imagen ya liberada */ }
      procesandoFoto.current = false;
      if (activo.current) setLeyendoFoto(false);
    }
  };

  const alternarLinterna = async () => {
    const pista = flujo.current?.getVideoTracks()[0];
    if (!pista) return;
    const encender = !linternaEncendida;
    setErrorLinterna(null);
    try {
      await pista.applyConstraints({ advanced: [{ torch: encender } as MediaTrackConstraintSet] });
      if (activo.current) setLinternaEncendida(encender);
    } catch {
      if (activo.current) setErrorLinterna("No pudimos cambiar la linterna en este dispositivo.");
    }
  };

  return (
    <div className="space-y-3">
      <div data-testid="lector-guias" className="relative w-full overflow-hidden rounded-lg bg-black">
        <video
          ref={video}
          playsInline
          muted
          autoPlay
          className="block min-h-[220px] w-full object-cover"
          onLoadedMetadata={(e) => {
            const v = e.currentTarget;
            if (v.videoWidth && v.videoHeight) setResolucion((r) => r ?? { ancho: v.videoWidth, alto: v.videoHeight });
          }}
        />
        <div
          data-testid="franja-guia"
          aria-hidden="true"
          className="pointer-events-none absolute left-[5%] top-[35%] h-[30%] w-[90%] rounded-md border-2 border-white shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]"
        />
        <p className="pointer-events-none absolute inset-x-0 top-[calc(65%+0.5rem)] px-3 text-center text-sm font-medium text-white drop-shadow">
          {AVISO_FRANJA}
        </p>
      </div>
      <p data-testid="diagnostico-lector" aria-live="polite" className="text-center text-xs text-muted-foreground">
        {textoDiagnostico(resolucion?.ancho, resolucion?.alto, lento)}
      </p>
      {soportaLinterna && (
        <Button type="button" variant="secondary" className="h-12 w-full text-base" onClick={alternarLinterna}>
          {linternaEncendida ? <FlashlightOff className="h-5 w-5" /> : <Flashlight className="h-5 w-5" />}
          {linternaEncendida ? "Apagar linterna" : "Encender linterna"}
        </Button>
      )}
      {errorLinterna && <p role="alert" className="text-center text-sm text-muted-foreground">{errorLinterna}</p>}
      <input
        ref={entradaFoto}
        type="file"
        accept="image/*"
        capture="environment"
        aria-label="Seleccionar foto de la guía"
        className="hidden"
        onChange={leerFoto}
      />
      <Button
        type="button"
        variant="outline"
        className="h-14 w-full text-base"
        disabled={!listo || leyendoFoto}
        onClick={() => entradaFoto.current?.click()}
      >
        {leyendoFoto ? <Loader2 className="h-5 w-5 animate-spin" /> : <Camera className="h-5 w-5" />}
        {leyendoFoto ? "Leyendo la foto…" : "Tomar foto de la guía"}
      </Button>
    </div>
  );
}
