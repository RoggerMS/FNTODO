import type React from "react";
import type { Episodio } from "../motor/mundo";
import type { Linea } from "../motor/linea";
import type { Fragmento } from "../subtitulos/fragmentos";
import { crearEp01 } from "./ep01/episodio";
import { LINEA } from "./ep01/tiempo";
import { CapaEp01, FRAGMENTOS, alturaSub } from "./ep01/capa";

export type DefEpisodio = {
  id: string; titulo: string; linea: Linea; crear: () => Episodio;
  capa?: React.FC; subtitulos: Fragmento[]; alturaSub?: (t: number) => number; voces?: Record<string, string>;
};

export const EPISODIOS: Record<string, DefEpisodio> = {
  ep01: { id: "ep01", titulo: "¿Sobrevivirías a 600 metros de altura?", linea: LINEA, crear: crearEp01, capa: CapaEp01, subtitulos: FRAGMENTOS, alturaSub, voces: { companero: "#ffc58a" } },
};
