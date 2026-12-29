import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { aDiseno, aReal, escenaEn } from "../../motor/linea";
import { Altitud, Cuenta, Grabacion, Opcion, Pregunta, Rotulo } from "../../ui/hud";
import { fragmentos, type Destacado } from "../../subtitulos/fragmentos";
import { LINEA } from "./tiempo";

export const DESTACADOS: Destacado[] = [
  { frase: "piensa rápido", color: "rojo" }, { frase: "600 metros", color: "amarillo" }, { frase: "sin señal", color: "rojo" },
  { frase: "algo extraño", color: "amarillo" }, { frase: "estabas solo", color: "rojo" }, { frase: "antena", color: "amarillo" },
  { frase: "plataforma", color: "amarillo" }, { frase: "tormenta", color: "rojo" }, { frase: "única salida", color: "rojo" },
  { frase: "nadie", color: "amarillo" }, { frase: "amanecer", color: "amarillo" }, { frase: "agua", color: "amarillo" },
  { frase: "sombra", color: "rojo" }, { frase: "aterrador", color: "rojo" }, { frase: "cayó", color: "rojo" }, { frase: "confía en mí", color: "amarillo" },
];
export const FRAGMENTOS = fragmentos(LINEA, DESTACADOS);

/** En primeros planos los subtítulos bajan para no tapar rostros, sin salir de la zona segura. */
const BAJOS: [number, number, number][] = [[2, 4.65, 5.3], [3, 4.6, 7], [4, 0, 3.1], [5, 2.6, 5.9], [6, 0, 1.6], [6, 6.4, 8.3], [7, 1.4, 2.9]];
export const alturaSub = (t: number) => {
  const e = escenaEn(LINEA, t), d = aDiseno(e, t);
  return BAJOS.some(([n, a, b]) => n === e.n && d >= a && d < b) ? 0.74 : 0.68;
};

export const CapaEp01: React.FC = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const t = frame / fps, e = escenaEn(LINEA, t), d = aDiseno(e, t);
  const ant = LINEA.frases.find((f) => f.id === "s1b")!;
  const palabra = (w: string) => ant.inicio + (ant.palabras.find((p) => p.t.toLowerCase().includes(w))?.a ?? 0);
  const ta = t - palabra("sujetas"), tp = t - palabra("saltas");
  switch (e.n) {
    case 1: return (<>
      <Cuenta t={d} />
      {ta >= 0 && d < 2.5 && <Opcion u={ta} letra="A" texto="Sujetar la antena" color="amarillo" y={0.33} />}
      {tp >= 0 && d >= 2.7 && <Opcion u={Math.min(tp, d - 2.7)} letra="B" texto="Saltar abajo" color="rojo" y={0.3} lado={-1} />}
    </>);
    case 2: return <Altitud u={d - 0.15} metros={600} dur={2.0} />;
    case 3: return <Rotulo u={d - 3.3} dur={1.25} texto="Sin escapatoria" />;
    case 7: return d >= 2.9 && d < 4.9 ? <Grabacion u={d - 2.9} texto="REC 16:08" /> : null;
    case 8: {
      const ini = aReal(e, 4.3), fin = e.fin - 0.05;
      return <Pregunta u={t - ini} dur={fin - ini} texto="¿Qué harías tú?" />;
    }
    default: return null;
  }
};
