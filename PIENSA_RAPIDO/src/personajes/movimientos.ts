import * as THREE from "three";
import { M } from "./esqueleto";
import { poseBase, qMano, type Pose } from "./personaje";
import { expr } from "./expresiones";
import { clamp, fbm1, lerp, ruido, suave, V, type V3 } from "../motor/mate";

/** Convierte coordenadas locales del cuerpo (x izquierda, y arriba, z delante) a mundo. */
export class Cuerpo {
  P: Pose;
  m: THREE.Matrix4;
  q: THREE.Quaternion;
  constructor(pos: V3 | THREE.Vector3, yaw: number, marco?: THREE.Object3D) {
    this.P = poseBase(pos, yaw);
    this.q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0));
    this.m = new THREE.Matrix4().compose(this.P.pos, this.q, V(1, 1, 1));
    if (marco) { marco.updateWorldMatrix(true, false); this.m.premultiply(marco.matrixWorld); this.q.premultiply(marco.getWorldQuaternion(new THREE.Quaternion())); }
    this.P.pies = [0, 1].map((i) => ({ p: this.w((i ? -1 : 1) * 0.11, M.tobillo, 0) }));
    this.P.manos = [0, 1].map((i) => ({ p: this.w((i ? -1 : 1) * 0.25, 0.86, 0.03), agarre: 0.25 }));
  }
  w(x: number, y: number, z: number) { return V(x, y, z).applyMatrix4(this.m); }
  dir(x: number, y: number, z: number) { return V(x, y, z).applyQuaternion(this.q).normalize(); }
  cara(a: string, b?: string, t = 0) { this.P.cara = expr(a, b, t); return this; }
  /** Mano en coordenadas locales. `dedos` y `dorso` también locales. */
  mano(i: number, x: number, y: number, z: number, agarre = 0.3, dedos?: V3, dorso?: V3) {
    this.P.manos[i] = { p: this.w(x, y, z), agarre, q: dedos && dorso ? qMano(this.dir(...dedos), this.dir(...dorso), i) : undefined };
    return this;
  }
  manoMundo(i: number, p: THREE.Vector3, agarre = 0.8, dedos?: THREE.Vector3, dorso?: THREE.Vector3) {
    this.P.manos[i] = { p: p.clone(), agarre, q: dedos && dorso ? qMano(dedos, dorso, i) : undefined };
    return this;
  }
  pie(i: number, x: number, y: number, z: number, pitch = 0, yaw?: number) { this.P.pies[i] = { p: this.w(x, y + M.tobillo, z), pitch, yaw }; return this; }
  mira(x: number, y: number, z: number) { this.P.mira = this.w(x, y, z); return this; }
  fin() { return this.P; }
}

const sg = (i: number) => (i ? -1 : 1);

/** De pie con transferencia de peso y respiración. */
export function dePie(c: Cuerpo, t: number, s = 0) {
  const P = c.P, k = Math.sin(t * 0.9 + s * 2);
  P.cadera.set(k * 0.018, -0.02 + Math.sin(t * 1.8 + s) * 0.003, 0);
  P.pelvisLado = k * 0.03; P.lado = -k * 0.04;
  P.inclin = 0.04 + fbm1(t * 0.5, s) * 0.02;
  P.giro = fbm1(t * 0.4, s + 5) * 0.05;
  for (const i of [0, 1]) {
    c.pie(i, sg(i) * 0.12, 0, i ? -0.03 : 0.03);
    c.mano(i, sg(i) * 0.25 + k * 0.01, 0.86 + (sg(i) * k) * 0.005, 0.04 + ruido(t * 0.7, s + i) * 0.02, 0.25, [0, -1, 0.1], [sg(i), 0, 0]);
  }
  return c;
}

/** Caminar: el pie de apoyo permanece fijo en el mundo. distancia recorrida d sobre el eje z local. */
export function caminar(origen: V3, yaw: number, d: number, t: number, marco?: THREE.Object3D, paso = 0.62) {
  const fx = Math.sin(yaw), fz = Math.cos(yaw);
  const pos = V(origen[0] + fx * d, origen[1], origen[2] + fz * d);
  const c = new Cuerpo(pos, yaw, marco), P = c.P;
  const ciclo = paso * 2, fase = d / ciclo;
  for (const i of [0, 1]) {
    const f = fase + (i ? 0.5 : 0);
    const n = Math.floor(f), u = f - n;
    // durante 0..0.6 apoyo fijo; 0.6..1 avance
    const apoyo = 0.6;
    let avance: number, alto = 0, pitch = 0;
    if (u < apoyo) { avance = n * ciclo; pitch = suave(u, 0.4, 0.6) * 0.35; }
    else { const k = (u - apoyo) / (1 - apoyo); avance = (n + suave(k, 0, 1)) * ciclo; alto = Math.sin(k * Math.PI) * 0.09; pitch = lerp(0.35, -0.25, k) * (1 - k * 0.8); }
    const pieMundo = avance - (i ? 0.5 : 0) * ciclo + ciclo * 0.3;
    c.pie(i, sg(i) * 0.1, alto + Math.max(0, pitch) * 0.06, pieMundo - d, pitch, sg(i) * 0.05);
    const sw = Math.cos((f) * Math.PI * 2);
    c.mano(i, sg(i) * 0.24, 0.88 + Math.abs(sw) * 0.03, -sw * 0.2, 0.3, [0, -1, 0.2], [sg(i), 0, 0]);
  }
  const ang = fase * Math.PI * 2;
  P.cadera.set(Math.sin(ang) * 0.02, -0.05 - Math.cos(ang * 2) * 0.015, 0);
  P.giro = -Math.sin(ang) * 0.12; P.inclin = 0.1; P.pelvisLado = Math.sin(ang) * 0.04;
  return c;
}

/** Escalada coordinada. La persona mira hacia +z local, donde está la escalera.
 * Cada extremidad se ancla a un peldaño fijo en el mundo. */
export function escalar(base: V3, yaw: number, subida: number, t: number, marco?: THREE.Object3D, pelda = 0.3, dist = 0.36) {
  const paso = pelda * 2;
  // el cuerpo sube con un leve escalonamiento
  const n0 = subida / paso;
  const y = base[1] + subida + Math.sin(n0 * Math.PI * 4) * 0.015;
  const c = new Cuerpo([base[0], y, base[2]], yaw, marco), P = c.P;
  const fwo = V(Math.sin(yaw), 0, Math.cos(yaw));
  const rx = V(Math.cos(yaw), 0, -Math.sin(yaw));
  const world = (x: number, yy: number, z: number) => {
    const v = V(base[0], base[1] + yy, base[2]).addScaledVector(rx, x).addScaledVector(fwo, z);
    return marco ? v.applyMatrix4(marco.matrixWorld) : v;
  };
  // cada extremidad se apoya en un peldaño fijo y salta dos peldaños por ciclo
  const ancla = (alt: number, off: number) => {
    const f = n0 + off, n = Math.floor(f), u = f - n, sujeta = 0.7;
    const start = Math.round((n * paso - off * paso + alt + paso * 0.35) / pelda) * pelda;
    if (u < sujeta) return { y: start, fuera: 0 };
    const k = suave((u - sujeta) / (1 - sujeta), 0, 1);
    return { y: start + k * paso, fuera: Math.sin(k * Math.PI) * 0.07 };
  };
  for (const i of [0, 1]) {
    const a = ancla(0.15, i ? 0.5 : 0);
    P.pies[i] = { p: world(sg(i) * 0.1, a.y + M.tobillo + 0.015, dist - 0.12 - a.fuera), pitch: 0.05, yaw: sg(i) * 0.05, polo: c.dir(sg(i) * 0.2, 0.2, 1) };
    const b = ancla(1.45, i ? 0 : 0.5);
    const q = qMano(c.dir(0, 0.7, 0.7), c.dir(0, 0.7, -0.7), i);
    const punto = world(sg(i) * 0.14, b.y, dist - b.fuera);
    const wrist = punto.clone().sub(V(i ? 0.03 : -0.03, -0.07, 0.005).applyQuaternion(q));
    P.manos[i] = { p: wrist, q, agarre: b.fuera > 0.005 ? 0.35 : 0.8, polo: c.dir(sg(i), -1, -0.2) };
  }

  P.cadera.set(Math.sin(n0 * Math.PI * 2) * 0.025, -0.02, 0.0); P.sinContacto = true;
  P.inclin = 0.12; P.giro = Math.sin(n0 * Math.PI * 2) * 0.1; P.lado = Math.sin(n0 * Math.PI * 2) * 0.05;
  return c;
}

/** Sentado en el suelo con las rodillas levantadas. */
export function sentado(c: Cuerpo, t: number, s = 0, rodillas = 1) {
  const P = c.P;
  P.cadera.set(0, -M.cadera + 0.15, 0);
  P.pelvisInclin = -0.3; P.inclin = lerp(0.0, 0.25, rodillas) + Math.sin(t * 1.1 + s) * 0.02; P.giro = 0; P.lado = 0;
  for (const i of [0, 1]) {
    c.pie(i, sg(i) * 0.14, 0, lerp(0.78, 0.42, rodillas), 0, sg(i) * 0.2);
    P.pies[i].polo = c.dir(sg(i) * 0.25, 1, 0.4);
    c.mano(i, sg(i) * lerp(0.27, 0.16, rodillas), lerp(0.12, 0.48, rodillas), lerp(0.05, 0.3, rodillas), lerp(0.15, 0.4, rodillas), [-sg(i) * 0.4 * rodillas, -0.7, 0.7], [sg(i) * 0.6, 0.8, 0]);
    P.manos[i].polo = c.dir(sg(i), -0.2, -0.5);
  }
  return c;
}

/** Agachado en cuclillas. */
export function agachado(c: Cuerpo, k: number) {
  c.P.cadera.y -= 0.35 * k; c.P.cadera.z -= 0.08 * k; c.P.inclin += 0.35 * k;
  return c;
}

/** Pérdida de equilibrio: brazos abiertos que giran. */
export function desequilibrio(c: Cuerpo, t: number, k: number, s = 0) {
  const P = c.P;
  P.cadera.x += Math.sin(t * 5 + s) * 0.08 * k; P.cadera.y -= 0.08 * k;
  P.lado += Math.sin(t * 4.3 + s) * 0.25 * k; P.inclin -= 0.12 * k;
  for (const i of [0, 1]) {
    const a = t * 9 + i * 2.5;
    const m = c.w(sg(i) * 0.55, 1.35 + Math.sin(a) * 0.18, 0.1 + Math.cos(a) * 0.18);
    P.manos[i].p.lerp(m, clamp(k)); P.manos[i].agarre = lerp(P.manos[i].agarre, 0, k); if (k > 0.3) P.manos[i].q = undefined;
  }
  return c;
}

/** Coloca un objeto en la palma. */
export function enMano(o: THREE.Object3D, palma: THREE.Vector3, mano: THREE.Object3D, offset: V3 = [0, 0, 0], rot: V3 = [0, 0, 0]) {
  const q = mano.getWorldQuaternion(new THREE.Quaternion());
  const off = V(...offset).applyQuaternion(q);
  o.position.copy(palma).add(off);
  o.quaternion.copy(q).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
  if (o.parent) { o.parent.updateWorldMatrix(true, false); o.parent.worldToLocal(o.position); o.quaternion.premultiply(o.parent.getWorldQuaternion(new THREE.Quaternion()).invert()); }
}
