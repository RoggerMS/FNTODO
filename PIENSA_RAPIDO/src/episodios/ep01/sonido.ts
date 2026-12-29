import { cue, serie, type Cue, type Silencio } from "../../sonido/mezcla";

const cama = (e: number, t: number, d: number, s: Cue["s"], v: number, f = 0.3) => cue(e, t, s, v, { d, fi: f, fo: f });

export const CUES: Cue[] = [
  // 1 gancho
  cama(1, 0, 5, "viento", 0.42, 0.05), cama(1, 0, 5, "musica", 0.16, 0.1),
  ...serie(1, 0, 5, 1, "tic", 0.32), ...serie(1, 0.1, 5, 0.62, "latido", 0.5), ...serie(1, 0.0, 5, 0.95, "jadeo", 0.16),
  cue(1, 0.0, "crujido", 0.4), cue(1, 0.3, "tornillos", 0.3), cue(1, 1.0, "golpe", 0.45), cue(1, 1.15, "whoosh", 0.25),
  cue(1, 2.3, "whoosh", 0.25), cue(1, 3.5, "crujido", 0.4), cue(1, 3.7, "cable", 0.15), cue(1, 4.2, "subida", 0.18, { d: 0.8, fo: 0.05 }),
  // 2 origen
  cue(2, 0, "whoosh", 0.4), cue(2, 0, "destello", 0.2), cama(2, 0.1, 7.4, "recuerdos", 0.16, 0.4), cama(2, 0, 7.5, "viento", 0.16),
  ...serie(2, 2.2, 3.9, 0.6, "paso", 0.25), cue(2, 4.25, "paso", 0.35), cue(2, 5.3, "telefono", 0.22), cue(2, 6.4, "whoosh", 0.18),
  cue(2, 6.6, "crujido", 0.2),
  // 3 accidente
  cue(3, 0, "trueno", 0.45), cama(3, 0, 7, "lluvia", 0.22, 0.1), cama(3, 0, 7, "viento", 0.45, 0.1), cama(3, 0, 4, "musica", 0.14, 0.1),
  cue(3, 0.3, "crujido", 0.45), cue(3, 0.5, "tornillos", 0.4), cue(3, 1.2, "cable", 0.25), cue(3, 2.15, "golpe", 0.6), cue(3, 2.15, "impacto", 0.4),
  cue(3, 2.2, "tornillos", 0.4), cue(3, 2.65, "trueno", 0.55), cue(3, 2.65, "destello", 0.25), cue(3, 3.1, "paso", 0.4), cue(3, 3.2, "paso", 0.3),
  ...serie(3, 3.6, 7, 0.8, "latido", 0.45), ...serie(3, 3.4, 7, 0.95, "jadeo", 0.2),
  // 4 sin escapatoria
  cama(4, 0, 6.5, "viento", 0.22), cama(4, 0, 6.5, "musica", 0.1),
  cue(4, 0.1, "telefono", 0.3), cue(4, 0.8, "telefono", 0.22), cue(4, 1.7, "telefono", 0.1), cue(4, 3.2, "paso", 0.3), cue(4, 3.5, "telefono", 0.2),
  cue(4, 4.6, "impacto", 0.25), cue(4, 4.7, "cable", 0.15), ...serie(4, 0.2, 4.6, 1.6, "respira", 0.15),
  // 5 falsa esperanza
  cama(5, 0, 8.2, "viento", 0.18, 0.5), cama(5, 0.2, 8, "calma", 0.14, 0.6), cue(5, 5.9, "whoosh", 0.12),
  // 6 algo extraño
  cama(6, 0, 8.3, "viento", 0.25), cama(6, 0.2, 6.1, "musica", 0.13, 0.5),
  cue(6, 0.6, "cable", 0.12), ...serie(6, 3.3, 4.5, 0.4, "jadeo", 0.08), cue(6, 4.6, "impacto", 0.35),
  ...serie(6, 4.7, 8.3, 0.75, "latido", 0.45), cue(6, 6.3, "subida", 0.2, { d: 2, fo: 0.02 }),
  // 7 revelación
  cue(7, 0.05, "camara", 0.3), cama(7, 0, 2.9, "viento", 0.12), cue(7, 1.4, "camara", 0.25),
  cama(7, 2.9, 2, "lluvia", 0.2, 0.02), cue(7, 2.9, "golpe", 0.5, { d: 1.6, fo: 0.02 }), cue(7, 3.2, "trueno", 0.4, { d: 1.7, fo: 0.02 }),
  cue(7, 2.95, "tornillos", 0.3, { d: 1.8, fo: 0.02 }),
  ...serie(7, 5.0, 9.3, 0.9, "latido", 0.55, { solo: true }), ...serie(7, 5.1, 6.3, 1.6, "respira", 0.25, { solo: true }),
  cue(7, 6.3, "destello", 0.12, { solo: true }), cue(7, 7.1, "destello", 0.1, { solo: true }), cue(7, 7.9, "impacto", 0.3, { solo: true }),
  // 8 final
  cama(8, 0, 5.6, "viento", 0.42, 0.05), cama(8, 2.6, 3, "musica", 0.16, 0.2),
  cue(8, 0.1, "crujido", 0.5), cue(8, 0.45, "golpe", 0.5), cue(8, 0.5, "tornillos", 0.35), cue(8, 0.65, "golpe", 0.3),
  ...serie(8, 1.45, 2.5, 0.35, "paso", 0.35), cue(8, 2.5, "whoosh", 0.2),
  ...serie(8, 2.7, 5.6, 0.62, "latido", 0.45), ...serie(8, 2.8, 5.6, 0.95, "jadeo", 0.14), cue(8, 4.0, "crujido", 0.3),
];

export const SILENCIOS: Silencio[] = [{ e: 7, a: 4.9, b: 9.3, k: 0 }, { e: 6, a: 4.3, b: 4.6, k: 0.2 }];
