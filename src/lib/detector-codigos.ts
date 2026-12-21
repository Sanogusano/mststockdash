import { BarcodeDetector, prepareZXingModule } from "barcode-detector/ponyfill";
import wasmUrl from "zxing-wasm/reader/zxing_reader.wasm?url";
import { FORMATOS_DETECTOR } from "@/lib/recibir-paquetes";

export type DetectorCodigos = BarcodeDetector;

let preparado = false;

/** Detector de códigos (ZXing en WebAssembly) servido desde la propia app, sin depender de un servidor externo. */
export function crearDetector(): DetectorCodigos {
  if (!preparado) {
    prepareZXingModule({
      overrides: { locateFile: (ruta: string, prefijo: string) => (ruta.endsWith(".wasm") ? wasmUrl : prefijo + ruta) },
    });
    preparado = true;
  }
  return new BarcodeDetector({ formats: [...FORMATOS_DETECTOR] });
}
