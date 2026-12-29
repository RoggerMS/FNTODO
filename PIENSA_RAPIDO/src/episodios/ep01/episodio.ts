import type { Episodio } from "../../motor/mundo";
import { PROTAGONISTA, COMPANERO } from "../../personajes/elenco";
import { aDiseno, boca, escenaEn } from "../../motor/linea";
import { Escenario } from "./mundo";
import { ESCENA_FN } from "./escenas";
import { LINEA } from "./tiempo";

export function crearEp01(): Episodio {
  let S: Escenario;
  return {
    elenco: { yo: PROTAGONISTA, amigo: COMPANERO },
    construir(m) { S = new Escenario(m); },
    animar(_m, c, t) {
      const e = escenaEn(LINEA, t);
      S.reset();
      ESCENA_FN[e.n - 1]({ S, c, t: aDiseno(e, t), habla: boca(LINEA, "companero", t) });
      S.terminar(c);
    },
  };
}
