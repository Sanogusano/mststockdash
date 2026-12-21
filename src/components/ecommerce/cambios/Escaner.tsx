import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import { Camera, Flashlight, FlashlightOff, Loader2 } from "lucide-react";
import type { Html5Qrcode } from "html5-qrcode";
import { Button } from "@/components/ui/button";
import { ERROR_FOTO_GUIA, FORMATOS_ESCANER, mensajeErrorCamara } from "@/lib/recibir-paquetes";

const ID = "lector-guias";
const ID_FOTO = "lector-guias-foto";
const CAMARA_TRASERA: MediaTrackConstraints = {
  facingMode: "environment",
  width: { ideal: 1920 },
  height: { ideal: 1080 },
};

type Props = {
  onCodigo: (codigo: string) => void;
  onError: (mensaje: string) => void;
  onFotoError: (mensaje: string) => void;
};

/** Cámara trasera que lee guías (CODE_128, CODE_39, ITF y QR), en vivo o desde una foto. */
export function Escaner({ onCodigo, onError, onFotoError }: Props) {
  const alLeer = useRef(onCodigo);
  const alFallar = useRef(onError);
  const alFallarFoto = useRef(onFotoError);
  const lector = useRef<Html5Qrcode | null>(null);
  const lectorFoto = useRef<Html5Qrcode | null>(null);
  const activo = useRef(false);
  const leido = useRef(false);
  const procesandoFoto = useRef(false);
  const entradaFoto = useRef<HTMLInputElement>(null);
  const [listo, setListo] = useState(false);
  const [leyendoFoto, setLeyendoFoto] = useState(false);
  const [soportaLinterna, setSoportaLinterna] = useState(false);
  const [linternaEncendida, setLinternaEncendida] = useState(false);
  const [errorLinterna, setErrorLinterna] = useState<string | null>(null);
  alLeer.current = onCodigo;
  alFallar.current = onError;
  alFallarFoto.current = onFotoError;

  const detener = useCallback(async () => {
    try {
      if (lector.current?.isScanning) await lector.current.stop();
      lector.current?.clear();
      lectorFoto.current?.clear();
    } catch { /* la cámara ya estaba detenida */ }
  }, []);

  const entregar = useCallback(async (texto: string) => {
    if (leido.current || !activo.current) return;
    leido.current = true;
    try { navigator.vibrate?.(100); } catch { /* sin vibración */ }
    await detener();
    if (activo.current) alLeer.current(texto);
  }, [detener]);

  useEffect(() => {
    let cancelado = false;
    activo.current = true;
    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          alFallar.current(mensajeErrorCamara({ name: "NotSupportedError" }));
          return;
        }
        const { Html5Qrcode, Html5QrcodeSupportedFormats } = await import("html5-qrcode");
        if (cancelado) return;
        const opciones = {
          formatsToSupport: FORMATOS_ESCANER.map((f) => Html5QrcodeSupportedFormats[f]),
          experimentalFeatures: { useBarCodeDetectorIfSupported: true },
          verbose: false,
        };
        const l = new Html5Qrcode(ID, opciones);
        lector.current = l;
        lectorFoto.current = new Html5Qrcode(ID_FOTO, opciones);
        await l.start(
          CAMARA_TRASERA,
          {
            fps: 15,
            videoConstraints: CAMARA_TRASERA,
            qrbox: (w: number, h: number) => ({ width: Math.max(50, Math.floor(w * 0.95)), height: Math.max(50, Math.floor(h * 0.35)) }),
          },
          (texto: string) => {
            if (!procesandoFoto.current) void entregar(texto);
          },
          () => { /* cuadro sin código */ },
        );
        if (cancelado) {
          await detener();
          return;
        }
        setListo(true);
        try {
          const capacidades = l.getRunningTrackCapabilities() as MediaTrackCapabilities & { torch?: boolean };
          setSoportaLinterna(capacidades.torch === true);
        } catch { /* este navegador no expone las capacidades de la cámara */ }
      } catch (e) {
        if (!cancelado) alFallar.current(mensajeErrorCamara(e));
      }
    })();
    return () => {
      cancelado = true;
      activo.current = false;
      void detener();
    };
  }, [detener, entregar]);

  const leerFoto = async (evento: ChangeEvent<HTMLInputElement>) => {
    const archivo = evento.target.files?.[0];
    evento.target.value = "";
    if (!archivo || leido.current || procesandoFoto.current) return;
    procesandoFoto.current = true;
    setLeyendoFoto(true);
    try {
      if (!lectorFoto.current) throw new Error("Lector de fotos no disponible");
      const texto = await lectorFoto.current.scanFile(archivo, false);
      await entregar(texto);
    } catch {
      if (activo.current && !leido.current) alFallarFoto.current(ERROR_FOTO_GUIA);
    } finally {
      procesandoFoto.current = false;
      if (activo.current) setLeyendoFoto(false);
      try { lectorFoto.current?.clear(); } catch { /* el lector ya se limpió */ }
    }
  };

  const alternarLinterna = async () => {
    if (!lector.current?.isScanning) return;
    const encender = !linternaEncendida;
    setErrorLinterna(null);
    try {
      await lector.current.applyVideoConstraints({ advanced: [{ torch: encender } as MediaTrackConstraintSet] });
      if (activo.current) setLinternaEncendida(encender);
    } catch {
      if (activo.current) setErrorLinterna("No pudimos cambiar la linterna en este dispositivo.");
    }
  };

  return (
    <div className="space-y-3">
      <div id={ID} data-testid="lector-guias" className="min-h-[220px] w-full overflow-hidden rounded-lg bg-black" />
      <div id={ID_FOTO} className="hidden" aria-hidden="true" />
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
