import { construirLinea, type VozLinea } from "../../motor/linea";
import { planificarMezcla } from "../../sonido/mezcla";
import guion from "./guion.json";
import voz from "./voz.json";
import { ESCENAS, REF_VOZ } from "./config";
import { CUES, SILENCIOS } from "./sonido";

export const LINEA = construirLinea(ESCENAS, guion.lineas, voz as unknown as Record<string, VozLinea>, REF_VOZ);
export const mezcla = () => planificarMezcla(LINEA, "ep01", CUES, SILENCIOS);
