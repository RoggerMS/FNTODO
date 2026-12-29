import React, { useMemo } from "react";
import { AbsoluteFill, Html5Audio } from "remotion";
import { Lienzo } from "../motor/Lienzo";
import type { Calidad } from "../efectos/post";
import { EPISODIOS } from "../episodios/indice";
import { Subtitulos } from "../subtitulos/Subtitulos";
import { recurso } from "./recurso";
import { cargarFuente } from "../subtitulos/fuente";

export type PropsEpisodio = { ep: string; calidad: Calidad; subtitulos: boolean };

export const cuadros = (ep: string, fps: number) => Math.round(EPISODIOS[ep].linea.dur * fps);

export const Composicion: React.FC<PropsEpisodio> = ({ ep, calidad, subtitulos }) => {
  cargarFuente();
  const D = EPISODIOS[ep];
  const motor = useMemo(() => D.crear(), [D]);
  const Capa = D.capa;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Lienzo ep={motor} calidad={calidad} />
      {Capa && <Capa />}
      {subtitulos && <Subtitulos frs={D.subtitulos} y={D.alturaSub} voces={D.voces} />}
      <Html5Audio src={recurso(`${ep}/mezcla.mp3`)} />
    </AbsoluteFill>
  );
};
