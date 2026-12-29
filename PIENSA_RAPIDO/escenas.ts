import * as THREE from "three";
import type { Cuadro } from "../../motor/mundo";
import { AMBIENTES, mezclar } from "../../luz/luz";
import { toma, travelling, orbita, dollyZoom, impacto } from "../../camara/camara";
import { Cuerpo, dePie, caminar, escalar, sentado, desequilibrio, agachado } from "../../personajes/movimientos";
import { qMano } from "../../personajes/personaje";
import { ALTO, ANTENA, BAJA, CUB, ESC } from "../../escenarios/torre";
import { ambas, claves, clavesV, fbm1, lerp, lt, lv, pulso, rango, sale, suave, V, v3, type V3 } from "../../motor/mate";
import { caidaRigida, balistica } from "../../fisica/fisica";
import { D, pernosEn, type Escenario } from "./mundo";

export type Ctx = { S: Escenario; c: Cuadro; t: number; habla: number };
type A = "yo" | "amigo";

const Dw = (S: Escenario, x: number, y: number, z: number) => S.torre.w(x, y, z);
const A3 = (v: THREE.Vector3): V3 => [v.x, v.y, v.z];
function sobre(S: Escenario, k: A, x: number, z: number, yaw: number) {
  S.m.enMarco(k, S.torre.cubierta);
  return new Cuerpo([x, 0, z], yaw, S.torre.cubierta);
}
function colocar(o: THREE.Object3D, p: THREE.Vector3, rot: V3 = [0, 0, 0]) { o.visible = true; o.position.copy(p); o.rotation.set(...rot); }
function hacia(o: THREE.Object3D, p: THREE.Vector3, obj: THREE.Vector3, arriba = V(0, 1, 0)) {
  o.visible = true; o.position.copy(p);
  o.quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(obj, p, arriba));
}

/** Lleva la palma al punto p y, tras resolver el esqueleto, apoya el objeto en la palma real. */
function sostener(ctx: Ctx, k: A, b: Cuerpo, i: number, o: THREE.Object3D, p: THREE.Vector3, dedos: THREE.Vector3, dorso: THREE.Vector3,
  orient: (o: THREE.Object3D, p: THREE.Vector3) => void, sep: V3, agarre = 0.7) {
  const q = qMano(dedos, dorso, i);
  const off = V(i ? 0.03 : -0.03, -0.07, 0.005).applyQuaternion(q);
  const s = v3(sep);
  b.P.manos[i] = { p: p.clone().sub(s).sub(off), q, agarre };
  orient(o, p.clone());
  const actor = ctx.S.m.actores[k];
  ctx.c.despues.push(() => orient(o, actor.palma(i).add(s)));
}
/** Agarra un teléfono por detrás con la pantalla hacia `frente`. */
function telefono(ctx: Ctx, k: A, b: Cuerpo, tel: THREE.Object3D, p: THREE.Vector3, frente: THREE.Vector3, i = 1) {
  const n = frente.clone().sub(p).normalize();
  const lado = new THREE.Vector3().crossVectors(V(0, 1, 0), n).normalize();
  const arriba = new THREE.Vector3().crossVectors(n, lado).normalize();
  const sg = i ? 1 : -1;
  const dedos = arriba.clone().addScaledVector(lado, sg * 0.8).normalize();
  const dorso = n.clone().negate();
  const sep = n.clone().multiplyScalar(0.03).addScaledVector(arriba, 0.04).addScaledVector(lado, sg * 0.005);
  sostener(ctx, k, b, i, tel, p, dedos, dorso, (o, q) => hacia(o, q, q.clone().add(n)), A3(sep), 0.12);
}
function botella(ctx: Ctx, k: A, b: Cuerpo, i: number, p: THREE.Vector3) {
  const sg = i ? -1 : 1;
  const dorso = b.dir(sg, 0, 0.3);
  const sep = dorso.clone().multiplyScalar(-0.022);
  sostener(ctx, k, b, i, ctx.S.botella.raiz, p, b.dir(-sg * 0.4, 0.1, 1), dorso, (o, q) => colocar(o, q, [0, 0.4, 0]), A3(sep), 0.65);
}

const PERNOS1 = pernosEn(30, 1, D(2.6, -0.05, 1.2), 2.0, -0.4, 3.8, 1.2);
const PERNOS3 = pernosEn(40, 3, D(ESC.x, -0.8, ESC.z), 1.2, 0.2, 3.2, 1.4);
const PERNOS8 = pernosEn(24, 8, D(1.8, -0.5, 1.5), 2.5, 0.3, 3.5);

const ambiente = (c: Cuadro, a: string, b?: string, k = 0) => { c.amb = b ? mezclar(a, b, k) : AMBIENTES[a]; };
const luzCub = (c: Cuadro, x = 0.6, y = 0.8, z = 0) => { c.centro = v3(D(x, y, z)); c.radioSombra = 4.5; };
const noche = (c: Cuadro, S?: Escenario) => {
  if (S) S.m.luz.rellenoK = 1.5;
  ambiente(c, "noche"); c.fin.exposicion = 1.7; c.fin.vineta = 0.45; c.fin.sombras.setRGB(0.85, 0.95, 1.2); c.fin.luces.setRGB(1.0, 1.02, 1.1); c.fin.saturacion = 1.0;
};
function fp(ctx: Ctx, k: A, brazos = false, piernas = true) { const a = ctx.S.m.actores[k]; a.brazosFP = brazos; ctx.c.despues.push(() => { a.primeraPersona(true); if (!piernas) a.muslo.forEach((m) => (m.visible = false)); }); }

/* ---------- 1. Gancho ---------- */
const GANCHO: V3 = [2.42, 1.3, Math.PI * 0.42];
export function gancho(ctx: Ctx) {
  const { S, c, t } = ctx, T = S.torre;
  noche(c, S); luzCub(c, 1.5, 0.5, 1); c.viento = 1; c.amb = { ...c.amb, niebla: 0.0004 };
  T.escalera.visible = false; T.baranda.visible = false;
  const incl = 0.06 + suave(t, 0.1, 4.5) * 0.14 + impacto(t, 1.0) * 0.03;
  T.inclinar(incl, Math.sin(t * 31) * 0.003);
  T.soporte.rotation.x = 0.4 + t * 0.08;
  S.soltar(PERNOS1, t, 1.2);
  const tp = t - 0.9;
  T.placaSuelta.position.set(2.35, 0.01, 0.7);
  if (tp > 0) caidaRigida(T.placaSuelta, V(2.35, 0.01, 0.7), V(1.3, 0.8, 0.1), V(5, 2, 7), tp, 0.6);
  const yo = sobre(S, "yo", GANCHO[0], GANCHO[1], GANCHO[2]);
  yo.P.cadera.set(0, -0.1, -0.15);
  yo.P.pelvisInclin = 0.1; yo.P.inclin = 0.1;
  yo.pie(0, 0.14, 0, 0.12 - impacto(t, 1.0) * 0.1); yo.pie(1, -0.13, 0, -0.02);
  yo.P.temblor = 1; yo.P.respir = 1;
  c.poses.yo = yo.fin();
  const ojos = yo.w(0, 1.38 - impacto(t, 1.0) * 0.08, 0.28);
  const ant = v3(D(ANTENA[0], 1.2, ANTENA[2])), baja = v3(D(BAJA[0], BAJA[1], BAJA[2]));
  const d0 = (x: V3) => A3(v3(x).sub(ojos).normalize());
  const dd = (x: THREE.Vector3, o: V3 = [0, 0, 0]) => A3(x.clone().add(v3(o)).sub(ojos).normalize());
  // Giro de cabeza en dos ejes: primero levanta la vista y después gira. Si se interpola el vector
  // directo, la cámara pasa mirando a los pies y se ve el cuerpo hueco (en primera persona no hay torso).
  const abajo0 = d0(A3(yo.w(0, -0.6, 1.3))), abajo1 = d0(A3(yo.w(0, -3.2, 1.6))), abajo2 = d0(A3(yo.w(0.1, -3.1, 1.6)));
  const claveDir: [number, V3][] = [[0, abajo0], [0.7, abajo1], [1.15, abajo2],
    [1.65, dd(ant)], [2.3, dd(ant, [0, 0.3, 0])],
    [2.9, dd(baja, [0, 0.9, 0])], [4.3, dd(baja, [0.2, 0.6, 0])], [5, dd(baja, [0.1, 0.3, 0])]];
  let previo = 0;
  const ang = claveDir.map(([k, d], i) => {
    const n = v3(d).normalize();
    let g = Math.atan2(n.x, n.z);
    if (i) g -= Math.round((g - previo) / (Math.PI * 2)) * Math.PI * 2; // giro por el lado corto
    previo = g;
    return { k, g, e: Math.asin(n.y) };
  });
  // en el giro rápido la elevación se adelanta y el giro horizontal se retrasa
  const elev = claves(t, ang.map((a, i): [number, number] => [i === 3 ? 1.42 : a.k, a.e]));
  const rumbo = claves(t, ang.flatMap((a, i): [number, number][] => i === 2 ? [[a.k, a.g], [1.32, a.g]] : [[a.k, a.g]]));
  const mira = V(Math.sin(rumbo) * Math.cos(elev), Math.sin(elev), Math.cos(rumbo) * Math.cos(elev));
  const fov = claves(t, [[0, 96], [0.7, 86], [1.65, 70], [2.9, 74], [5, 82]]);
  const dist = t > 1.4 && t < 2.6 ? ojos.distanceTo(ant) : t >= 2.6 ? ojos.distanceTo(baja) : 1.6;
  c.toma = toma(ojos, ojos.clone().addScaledVector(mira, dist), fov, { mano: 1.6, temblor: 0.35 + impacto(t, 1.0, 2) + impacto(t, 3.6, 0.8), giro: Math.sin(t * 2.2) * 0.05 + 0.03, near: 0.04 });
  fp(ctx, "yo");
  S.manoFP(c, t < 2.6 ? pulso(t, 1.55, 1.9, 2.25, 2.6) : pulso(t, 3.1, 3.6, 4.6, 5.0) * 0.8);
  c.fin.desenfoqueMov = pulso(t, 1.15, 1.3, 1.5, 1.65) + pulso(t, 2.3, 2.45, 2.7, 2.9);
  S.m.luz.extra.position.set(...D(-2.4, 1.3, -2.0)); S.m.luz.extra.intensity = 0.6 + Math.sin(c.tAnim * 6) * 0.4;
  S.polvoNivel = 0.2;
}

/* ---------- 2. Origen ---------- */
const ESC_X = ESC.x, ESC_Z = ESC.z + CUB.centroZ;
function escalador(y: number, sub: number, t: number) {
  // alinea la base con los peldaños de la escalera
  const y0 = ALTO - Math.round((ALTO - y) / 0.3) * 0.3;
  return escalar([ESC_X, y0, ESC_Z + 0.36], Math.PI, sub, t);
}

export function origen(ctx: Ctx) {
  const { S, c, t } = ctx;
  ambiente(c, "dia"); c.viento = 0.35; c.fin.exposicion = 0.95;
  c.fin.flash = 1 - suave(t, 0, 0.35); c.fin.desenfoqueMov = (1 - suave(t, 0, 0.5)) * 1.5;
  c.fin.viejo = (1 - suave(t, 0.1, 1.2)) * 0.4;
  const s = t * 0.5;
  if (t < 2.2) {
    const k = ambas(rango(t, 0, 2.2));
    const ang = 2.4 + k * 1.5, r = lerp(120, 11, k), y = lerp(5, ALTO - 10, Math.pow(k, 1.1));
    c.toma = toma([Math.sin(ang) * r, y, Math.cos(ang) * r], V(0, lerp(120, ALTO - 5, k), 0), lerp(68, 58, k), { mano: 0.2, giro: Math.sin(k * 3) * 0.05 });
    c.centro = V(0, Math.min(ALTO, y + 10), 0); c.radioSombra = lerp(30, 8, k);
    c.poses.yo = escalador(ALTO - 6.6, s, t).cara("confiada").fin();
    c.poses.amigo = escalador(ALTO - 9.0, s + 0.2, t).cara("alegre").fin();
    return;
  }
  if (t < 3.9) {
    const u = t - 2.2;
    const yo = escalador(ALTO - 6.6, s, t).cara("confiada", "preocupada", suave(u, 0.4, 1.2));
    const am = escalador(ALTO - 9.0, s + 0.2, t).cara("alegre");
    yo.mira(-0.6, lerp(2.5, -4, suave(u, 0.3, 1.1)), -1.2);
    am.mira(-0.4, 4, -0.6);
    c.poses.yo = yo.fin(); c.poses.amigo = am.fin();
    c.centro = am.w(0, 2, 0); c.radioSombra = 4;
    const k = u / 1.7;
    c.toma = toma(am.w(lerp(-1.9, -1.5, k), lerp(0.6, 1.3, k), lerp(-1.9, -2.3, k)), am.w(0, 1.9, 0.2), 70, { mano: 0.6, near: 0.05 });
    return;
  }
  if (t < 5.3) {
    // choque de puños con las pulseras rojas iguales
    const u = t - 3.9;
    const a = dePie(sobre(S, "yo", 1.2, -0.8, Math.PI / 2), t, 1);
    const b = dePie(sobre(S, "amigo", 2.0, -0.8, -Math.PI / 2), t, 2);
    const k = pulso(u, 0.0, 0.35, 1.05, 1.4);
    const choque = Dw(S, 1.6, 1.22 + impacto(u, 0.35) * 0.04, -0.8);
    for (const p of [a, b]) {
      const rest = p.P.manos[1];
      const q = qMano(p.dir(0, 0.05, 1), p.dir(-0.4, 1, 0), 1);
      const fist = choque.clone().addScaledVector(p.dir(0, 0, 1), -0.07).addScaledVector(p.dir(1, 0, 0), 0.02);
      p.P.manos[1] = { p: rest.p.clone().lerp(fist, k), q: rest.q!.clone().slerp(q, k), agarre: lerp(0.25, 1, k), polo: p.dir(-1, -1, -0.2) };
      p.P.inclin += 0.08 * k;
    }
    a.P.mira = b.w(0, 1.58, 0); b.P.mira = a.w(0, 1.58, 0);
    a.cara("confiada", "alegre", k * 0.7); b.cara("alegre");
    b.P.habla = Math.max(0, Math.sin(u * 12)) * 0.5 * k;
    c.poses.yo = a.fin(); c.poses.amigo = b.fin();
    luzCub(c, 1.6, 1.2, -0.8);
    if (u < 0.75) c.toma = travelling(u, 0.75, [D(1.6, 1.4, 1.6), D(1.6, 1.25, -0.8)], [D(1.7, 1.4, 1.3), D(1.6, 1.25, -0.8)], [58, 56], sale, { dof: 0.4, near: 0.05 });
    else { const v = (u - 0.75) / 0.65; c.toma = toma(choque.clone().add(V(lerp(0.1, -0.05, v), 0.3, lerp(0.8, 0.7, v))), choque, 45, { dof: 1.2, near: 0.02 }); }
    return;
  }
  const u = t - 5.3;
  const b = dePie(sobre(S, "amigo", -0.3, -1.2, 0.9), t, 3);
  const a = dePie(sobre(S, "yo", 2.2, 0.1, Math.PI / 2), t, 2);
  const tp = b.w(-0.2, 1.62 + Math.sin(u * 3) * 0.02, 0.42);
  S.tel2.mostrar("camara", t);
  telefono(ctx, "amigo", b, S.tel2.raiz, tp, b.w(0.4, 1.6, 0.0));
  b.mano(0, 0.28, 1.25 + Math.sin(u * 5) * 0.04, 0.3, 0.8, [0.1, 0.6, 1], [0.6, 0.6, 0]); b.P.manos[0].polo = b.dir(1, -1, 0);
  b.P.giro = 0.2 + Math.sin(u * 2) * 0.12; b.P.habla = Math.max(0, Math.sin(u * 11)) * 0.6;
  b.P.mira = tp.clone(); b.cara("alegre");
  a.cara("preocupada", "miedo", suave(u, 0.5, 1.6) * 0.5);
  a.P.mira = v3(D(6, -20, -0.2)); a.P.inclin = lerp(0.05, 0.3, suave(u, 0, 1.2)); a.P.cadera.z = -0.08; a.P.cadera.y = -0.06; a.P.hombros = 0.5;
  a.mano(0, 0.38, 0.95, 0.12, 0.05, [0.4, -0.5, 1], [0, 1, 0]); a.mano(1, -0.38, 0.95, 0.12, 0.05, [-0.4, -0.5, 1], [0, 1, 0]);
  c.poses.yo = a.fin(); c.poses.amigo = b.fin();
  luzCub(c, 1, 1, -0.4); c.radioSombra = 5;
  if (u < 1.15) {
    c.toma = toma(b.w(lerp(1.3, 1.15, u / 1.15), 1.6, lerp(2.0, 1.8, u / 1.15)), b.w(-0.05, 1.3, 0.2), 50, { dof: 0.5, mano: 0.6, near: 0.03 });
  } else {
    const k = ambas(rango(u, 1.15, 2.2));
    c.poses.amigo = undefined;
    c.toma = toma(lt(D(0.9, 1.9, 2.0), D(1.3, 2.7, 1.9), k), lt(D(2.3, 1.1, 0.1), D(3.2, -1.5, -0.4), k), lerp(56, 68, k), { near: 0.05 });
  }
}

/* ---------- 3. Accidente ---------- */
function rayo(t: number, a: number) { const x = t - a; return x < 0 || x > 0.45 ? 0 : (Math.sin(x * 40 + 1) > 0 ? 1 : 0.35) * (1 - x / 0.45); }
function tormenta(S: Escenario, c: Cuadro, t: number) {
  ambiente(c, "tormenta"); c.viento = 1.2; S.lluviaNivel = 1; S.polvoNivel = 0.25;
  c.fin.saturacion = 0.8; c.fin.exposicion = 1.25; c.fin.sombras.setRGB(0.85, 0.95, 1.15); c.fin.vineta = 0.45;
  S.m.luz.rayo = Math.max(rayo(t, 0.5), rayo(t, 1.9)) * 0.7;
  S.torre.escalera.visible = true;
}
/** Arrodillado sobre una rodilla con las manos en el suelo. */
function arrodillado(b: Cuerpo, t: number) {
  const P = b.P;
  P.cadera.set(0, -0.48 + Math.sin(t * 7) * 0.008, -0.05);
  P.inclin = 0.55; P.pelvisInclin = 0.1;
  b.pie(0, 0.15, 0, 0.3); P.pies[0].polo = b.dir(0.2, 0.5, 1);
  b.pie(1, -0.12, 0.02, -0.42, 1.4); P.pies[1].polo = b.dir(-0.1, -0.8, 1);
  b.mano(0, 0.16, 0.5, 0.3, 0.4, [0, -0.4, 1], [0.3, 1, 0]); P.manos[0].polo = b.dir(1, 0, -0.3);
  b.mano(1, -0.16, 0.42, 0.22, 0.4, [0, -0.8, 0.6], [-1, 0.3, 0.2]); P.manos[1].polo = b.dir(-1, 0, -0.5);
  return b;
}
function mover(b: Cuerpo, d: THREE.Vector3) { b.P.pos.add(d); for (const q of [...b.P.manos, ...b.P.pies]) q.p.add(d); }

/** El amigo colgando dentro del hueco: una mano agarrada por `yo` y la otra en el borde. `sube` = 0..1. */
function colgando(S: Escenario, t: number, sube: number) {
  const x = 0.75, z = 0.7, y = lerp(-1.72, -1.5, sube) + Math.sin(t * 2.6) * 0.012 * (1 - sube);
  const b = new Cuerpo(v3(Dw(S, x, y, z).toArray() as V3), Math.PI), P = b.P;
  const balanceo = Math.sin(t * 3.1) * 0.07 * (1 - sube * 0.6);
  for (const i of [0, 1]) {
    const s = i ? -1 : 1;
    b.pie(i, s * 0.11, 0.1 + (i ? sube * 0.3 : 0), 0.02 + balanceo + (i ? sube * 0.22 : -0.06), 0.5);
    P.pies[i].polo = b.dir(s * 0.2, 0, 1);
  }
  const q = qMano(b.dir(0, 0.8, 0.6), b.dir(0, 0.6, -0.8), 0);
  P.manos[0] = { p: agarreW(S, sube), q, agarre: 0.9, polo: b.dir(1, -0.6, -0.2) };
  P.manos[1] = { p: Dw(S, 1.11, 0.05, 0.68), q: qMano(V(1, 0.1, 0), V(0, 1, 0), 1), agarre: 0.75, polo: b.dir(-0.6, -1, -0.3) };
  P.inclin = lerp(0.02, 0.16, sube); P.sinContacto = true; P.viento = 1; P.respir = 1;
  return b;
}
const agarreW = (S: Escenario, sube: number) => Dw(S, 0.55, lerp(0.02, 0.15, sube), lerp(0.48, 0.42, sube));
/** `yo` echado al borde del hueco, con la derecha sujetando el brazo del amigo y la izquierda apoyada. */
function sujetando(S: Escenario, t: number, tira: number) {
  const yo = sobre(S, "yo", 0.62, -0.25, 0), P = yo.P;
  P.cadera.set(0, lerp(-0.69, -0.62, tira), lerp(0.02, -0.04, tira));
  P.inclin = lerp(1.38, 1.18, tira); P.pelvisInclin = 0.15;
  for (const i of [0, 1]) { const s = i ? -1 : 1; yo.pie(i, s * 0.17, 0.02, -0.5, 1.4); P.pies[i].polo = yo.dir(s * 0.15, -0.6, 1); }
  const q = qMano(yo.dir(0, -0.6, 0.8), yo.dir(-0.2, 0.8, 0.6), 1);
  const palma = agarreW(S, tira).add(V(0, 0.01, 0));
  P.manos[1] = { p: palma.sub(V(-0.03, -0.07, 0.005).applyQuaternion(q)), q, agarre: 1, polo: yo.dir(-1, 0.2, -0.2) };
  P.manos[0] = { p: Dw(S, 0.97, 0.05, 0.07), q: qMano(yo.dir(0.2, 0, 1), yo.dir(0, 1, 0), 0), agarre: 0.6, polo: yo.dir(1, 0.3, -0.3) };
  P.temblor = 0.5; P.respir = 1; P.viento = 1.1;
  P.mira = Dw(S, 0.7, -0.45, 0.7);
  return yo;
}
/** Mezcla de dos poses (misma orientación). */
function fundir(a: Cuerpo, b: Cuerpo, k: number) {
  const P = a.P, Q = b.P;
  P.pos.lerp(Q.pos, k); P.cadera.lerp(Q.cadera, k);
  P.inclin = lerp(P.inclin, Q.inclin, k); P.pelvisInclin = lerp(P.pelvisInclin, Q.pelvisInclin, k);
  P.lado = lerp(P.lado, Q.lado, k); P.giro = lerp(P.giro, Q.giro, k);
  for (const i of [0, 1]) {
    const m = P.manos[i], n = Q.manos[i], f = P.pies[i], g = Q.pies[i];
    m.p.lerp(n.p, k); m.agarre = lerp(m.agarre, n.agarre, k);
    if (n.q) m.q = m.q ? m.q.clone().slerp(n.q, k) : n.q.clone();
    if (k > 0.5) { m.polo = n.polo; f.polo = g.polo; }
    f.p.lerp(g.p, k); f.pitch = lerp(f.pitch ?? 0, g.pitch ?? 0, k);
  }
  return a;
}

export function accidente(ctx: Ctx) {
  const { S, c, t } = ctx, T = S.torre;
  tormenta(S, c, t);
  const te = 2.15;
  T.inclinar(0.008 + fbm1(t * 9) * 0.005 + impacto(t, te) * 0.04, fbm1(t * 20) * 0.004);
  S.soltar(PERNOS3, t, 1.5);
  const k = Math.max(0, t - te);
  const caida = balistica(V(), V(-0.8, 0.4, -1.2), Math.max(0, k - 0.45), 1);
  T.escalera.position.add(caida);
  T.escalera.rotation.set(0.25 * suave(k, 0, 0.5) + Math.max(0, k - 0.45) * 1.3, 0.2 * k, -0.2 * k);
  if (t < te) T.escalera.position.x += fbm1(t * 25, 3) * 0.012 * suave(t, 0.4, te);
  const am = escalador(ALTO - 1.8, 0.15 + Math.min(t, 1.2) * 0.1, t);
  c.fin.negro = (1 - suave(t, 0, 0.2)) * 0.8;
  if (t < 1.5) {
    am.cara("preocupada", "panico", suave(t, 0.5, 1.3)); am.P.viento = 1;
    const yo = agachado(dePie(sobre(S, "yo", 0.6, -0.2, 0.25), t), 0.55);
    yo.cara("miedo"); yo.P.mira = am.w(0, 1.4, 0); yo.P.viento = 1;
    yo.mano(1, -0.1, 0.7, 0.62, 0.1, [0, -0.5, 1], [0, 1, 0.5]);
    am.P.mira = yo.w(0, 1.2, 0);
    c.poses.amigo = am.fin(); c.poses.yo = yo.fin();
    c.centro = am.w(0, 1.2, 0); c.radioSombra = 3;
    S.m.luz.rellenoK = 0.5;
    c.toma = travelling(t, 1.5, [D(-0.5, 1.6, -0.6), D(0.75, 0.0, 0.6)], [D(-0.4, 1.45, -0.5), D(0.7, -0.05, 0.65)], [54, 52], ambas, { temblor: 0.4, mano: 0.8, near: 0.04 });
    return;
  }
  luzCub(c, 0.7, 0.5, 0.3);
  c.radioSombra = 3;
  T.escalera.visible = t < 4.2;
  const cae = suave(t, te + 0.05, te + 0.5);   // el amigo pierde los peldaños
  const lanza = suave(t, te, te + 0.45);       // `yo` se lanza al borde
  const sube = suave(t, 5.4, 6.9);             // tira de él: está a punto de subir
  let amigo = am, yo: Cuerpo;
  if (cae > 0) { am.cara("panico"); amigo = fundir(am, colgando(S, t, sube), cae); }
  else am.cara("panico");
  if (t < te) {
    const u = t - 1.5;
    yo = dePie(sobre(S, "yo", 0.6, -0.2 - suave(u, 0.2, 0.65) * 0.1, 0.25 * (1 - suave(u, 0.2, 0.65))), t);
    agachado(yo, 0.55);
    yo.mano(1, -0.1, 0.7, 0.62, 0.1, [0, -0.5, 1], [0, 1, 0.5]);
    yo.cara("miedo"); yo.P.mira = am.w(0, 1.4, 0); yo.P.viento = 1.2;
  } else {
    const antes = agachado(dePie(sobre(S, "yo", 0.6, -0.3, 0), t), 0.55);
    antes.mano(1, -0.1, 0.7, 0.62, 0.1, [0, -0.5, 1], [0, 1, 0.5]);
    yo = fundir(antes, sujetando(S, t, sube), lanza);
    yo.P.temblor = 0.5; yo.P.respir = 1; yo.P.viento = 1.1; yo.P.mira = Dw(S, 0.7, -0.45, 0.7);
    yo.cara("panico", "desesperada", suave(t, 4.6, 5.6));
    if (t > te + 0.5) amigo.cara("panico", "preocupada", sube);
    amigo.P.mira = yo.w(0, 1.0, 0.3);
  }
  c.poses.yo = yo.fin(); c.poses.amigo = amigo.fin();
  if (t < 2.9) {
    const u = t - 1.5;
    c.toma = travelling(u, 1.4, [D(3.0, 2.0, 0.9), D(0.6, 0.4, 0.4)], [D(2.3, 2.2, 0.5), D(0.62, -0.1, 0.55)], [60, 56], ambas, { temblor: 0.5 + impacto(t, te, 1.5), mano: 1 });
    c.fin.flash = pulso(t, 2.62, 2.75, 2.9, 3.0) * 0.6; S.m.luz.rayo = Math.max(S.m.luz.rayo, pulso(t, 2.5, 2.7, 2.85, 3.0));
    return;
  }
  if (t < 4.6) {
    const u = t - 2.9;
    c.fin.flash = (1 - suave(t, 2.9, 3.2)) * 0.6;
    S.soltar(PERNOS3, 2.4 + u, 1.5);
    const kk = ambas(u / 1.7);
    c.toma = toma(lt(D(1.9, 2.5, 1.7), D(1.6, 2.1, 1.6), kk), lt(D(0.65, -0.3, 0.45), D(0.65, -0.35, 0.5), kk), 56, { temblor: 0.4, mano: 0.8, near: 0.04 });
    return;
  }
  const u = t - 4.6;
  S.lluviaNivel = 1 - suave(t, 5.8, 7) * 0.7;
  ambiente(c, "tormenta", "tarde", suave(t, 6.0, 7) * 0.3);
  const k2 = ambas(u / 2.4);
  c.toma = toma(lt(D(2.5, 1.7, 1.9), D(2.1, 1.45, 1.6), k2), lt(D(0.65, -0.15, 0.4), D(0.62, -0.05, 0.38), k2), 50, { dof: 0.4, mano: 0.8, temblor: 0.2, near: 0.04 });
  c.fin.negro = suave(t, 6.7, 7) * 0.9;
}

/* ---------- 4. Sin escapatoria ---------- */
export function atrapado(ctx: Ctx) {
  const { S, c, t } = ctx;
  ambiente(c, "tarde"); c.viento = 0.45; luzCub(c, 1.5, 1, -0.3);
  S.torre.escalera.visible = false; c.fin.exposicion = 0.95;
  c.fin.negro = (1 - suave(t, 0, 0.25)) * 0.9;
  const yo = dePie(sobre(S, "yo", 1.7, -0.5, 0.35), t, 1);
  yo.P.viento = 0.5; yo.P.respir = 0.6;
  S.tel.mostrar("senal", t);
  const ojo = yo.w(0, 1.6, 0.1);
  if (t < 1.6) {
    const tp = yo.w(-0.06, 1.3, 0.38);
    telefono(ctx, "yo", yo, S.tel.raiz, tp, ojo);
    yo.P.mira = tp.clone(); yo.cara("desesperada"); yo.P.temblor = 0.3;
    c.poses.yo = yo.fin();
    const u = sale(rango(t, 0, 1.6));
    const cam = tp.clone().addScaledVector(ojo.clone().sub(tp).normalize(), lerp(0.42, 0.32, u));
    c.toma = toma(cam, tp.clone().add(V(0, -0.01, 0)), 40, { near: 0.01, mano: 0.4, dof: 1.0, foco: cam.distanceTo(tp) });
    fp(ctx, "yo", true, false);
  } else if (t < 3.1) {
    const u = t - 1.6;
    S.botella.nivel(0.25);
    const bp = yo.w(-0.16, 1.36 + Math.sin(u * 4) * 0.01, 0.34);
    botella(ctx, "yo", yo, 1, bp);
    yo.P.mira = bp.clone(); yo.cara("preocupada", "desesperada", suave(u, 0.3, 1.1));
    yo.P.cabeza.z = 0.1;
    c.poses.yo = yo.fin();
    const cam = yo.w(0.4, 1.45, lerp(1.35, 1.2, u / 1.5));
    c.toma = toma(cam, lv(bp, yo.w(0, 1.5, 0.1), 0.45).add(V(0, -0.12, 0)), 46, { dof: 0.8, foco: cam.distanceTo(lv(bp, ojo, suave(u, 0.6, 1.2))), near: 0.02 });
  } else if (t < 4.6) {
    const u = t - 3.1;
    const sube = sale(rango(u, 0, 0.5));
    const tp = yo.w(-0.12 + Math.sin(u * 3) * 0.08, lerp(1.3, 1.95, sube), lerp(0.35, 0.2, sube));
    telefono(ctx, "yo", yo, S.tel.raiz, tp, yo.w(0.2, 1.6, 1.2));
    yo.P.mira = tp.clone(); yo.cara("desesperada"); yo.P.lado = -0.08 * sube; yo.P.hombros = 0.5 * sube;
    yo.P.cadera.y = -0.02 + 0.04 * sube;
    yo.pie(0, 0.12, 0.03 * sube, 0.03, 0.35 * sube); yo.pie(1, -0.12, 0.03 * sube, -0.03, 0.35 * sube);
    yo.mano(0, 0.4, 1.0 + 0.1 * sube, 0.1, 0.2, [0.5, -0.8, 0.2], [0.5, 0.5, 0]);
    c.poses.yo = yo.fin();
    c.toma = travelling(u, 1.5, [A3(yo.w(0.7, 0.9, 2.4)), A3(yo.w(0, 1.35, 0))], [A3(yo.w(0.6, 1.0, 2.1)), A3(yo.w(0, 1.45, 0))], [54, 52], ambas, { mano: 0.8 });
  } else {
    const u = t - 4.6;
    yo.cara("desesperada"); yo.P.inclin = 0.2; yo.P.hombros = -0.3; yo.mira(0, 0.4, 2);
    const tp = yo.w(-0.24, 0.85, 0.08);
    telefono(ctx, "yo", yo, S.tel.raiz, tp, tp.clone().add(yo.dir(0, 0.3, 1)));
    c.poses.yo = yo.fin();
    const k = ambas(rango(u, 0, 1.9));
    c.toma = orbita(D(0.5, lerp(1, -15, k), 0), lerp(5, 55, k), lerp(1.5, 22, k), 1.0 + k * 0.7, lerp(52, 62, k), { mano: 0.1 });
    c.radioSombra = lerp(4.5, 25, k);
  }
}

/* ---------- 5, 6, 7: sentados ---------- */
const YO_S: V3 = [0.15, -1.0, 0.15];
const AM_S: V3 = [1.1, -0.75, -0.25];
function sentarYo(S: Escenario, t: number) {
  const a = sentado(sobre(S, "yo", YO_S[0], YO_S[1], YO_S[2]), t, 1, 1);
  a.P.viento = 0.6;
  return a;
}
function sentarAmigo(S: Escenario, t: number) {
  const b = sentado(sobre(S, "amigo", AM_S[0], AM_S[1], AM_S[2]), t, 5, 0.55);
  b.P.sombra = false;
  b.pie(1, -0.16, 0, 0.7, 0, -0.25); b.P.pies[1].polo = b.dir(-0.3, 1, 0.4);
  b.mano(1, -0.3, 0.05, -0.12, 0.05, [-0.3, 0, -1], [0, 1, 0]); b.P.manos[1].polo = b.dir(-1, 0.2, 0);
  b.mano(0, 0.15, 0.4, 0.32, 0.35, [-0.3, -0.5, 0.8], [0.6, 0.8, 0]);
  return b;
}
const cab = (b: Cuerpo) => b.w(0, 0.88, 0.04);
const CENTRO: V3 = D(0.65, 0.55, -0.75);
const luzP = (c: Cuadro) => luzCub(c, 0.65, 0.6, -0.8);
const planoPareja = (k: number) => toma(lt(D(2.4, 1.5, 2.0), D(2.1, 1.35, 1.7), ambas(k)), D(0.6, 0.45, -0.7), 52, { dof: 0.4 });
const planoOferta = (k: number) => toma(lt(D(1.5, 1.35, 2.6), D(1.45, 1.25, 2.3), ambas(k)), D(0.62, 0.5, -0.75), 54, { dof: 0.4 });
/** Plano frontal de tres cuartos sobre quien mira. */
function retrato(s: Cuerpo, hacia: Cuerpo, k: number, d = 1.15) {
  const h = cab(s), o = cab(hacia);
  const dir = o.sub(h).setY(0).normalize().addScaledVector(s.dir(0, 0, 1), 0.6).normalize();
  const pos = h.clone().addScaledVector(dir, d * 0.95 * lerp(1.05, 0.92, k)).add(V(0, 0.04, 0));
  return toma(pos, h.clone().add(V(0, -0.13, 0)), 42, { dof: 1.1, foco: pos.distanceTo(h), near: 0.03 });
}

export function esperanza(ctx: Ctx) {
  const { S, c, t, habla } = ctx;
  S.torre.escalera.visible = false;
  ambiente(c, "tarde", "ocaso", suave(t, -1.5, 2.5));
  if (t > 3) ambiente(c, "ocaso", "crepusculo", suave(t, 3, 8.5));
  c.viento = 0.6; luzP(c);
  const a = sentarYo(S, t), b = sentarAmigo(S, t);
  a.P.viento = 0.8; b.P.viento = 0.8;
  a.P.mira = cab(b); b.P.mira = cab(a);
  a.P.giro = 0.35; b.P.giro = -0.3;
  b.cara("tranquila", "alegre", habla * 0.5); b.P.habla = habla;
  const g = pulso(t, 2.5, 2.9, 5.6, 6.1);
  const mh = b.P.manos[0];
  b.P.manos[0] = { p: mh.p.clone().lerp(b.w(0.02, 0.58 + habla * 0.04 + Math.sin(t * 4) * 0.02, 0.28), g), q: mh.q!.clone().slerp(qMano(b.dir(-0.5, 0.3, 1), b.dir(0.4, -1, 0), 0), g), agarre: lerp(0.35, 0.15, g), polo: b.dir(0.6, -1, -0.3) };
  b.P.cabeza.z = Math.sin(t * 1.5) * 0.08 * g;
  const al = suave(t, 3.6, 5.6);
  a.cara("preocupada", "alivio", al);
  a.P.respir = lerp(0.8, 0.2, al); a.P.hombros = lerp(0.5, -0.15, al); a.P.inclin = lerp(0.3, 0.15, al);
  c.poses.yo = a.fin(); c.poses.amigo = b.fin();
  c.fin.saturacion = 1.15; c.fin.exposicion = 1.1;
  if (t < 2.6) c.toma = planoPareja(t / 2.6);
  else if (t < 4.4) { c.toma = retrato(b, a, (t - 2.6) / 1.8); c.poses.yo = undefined; }
  else if (t < 5.9) { c.toma = retrato(a, b, (t - 4.4) / 1.5); c.poses.amigo = undefined; }
  else {
    const k = ambas(rango(t, 5.9, 8.2));
    c.toma = toma(lt(D(1.6, 1.3, 2.8), D(10, 7, 15), k), lt(CENTRO, D(0.5, -2, 0), k), 50, { mano: 0.1 });
    c.radioSombra = lerp(4.5, 12, k);
  }
}

/** Iluminación rasante: un haz lateral deja sombras largas sobre la cubierta. */
function luzRasante(S: Escenario, c: Cuadro, k: number) {
  const dir = V(0.35, 0.5, -1).normalize();
  S.soloActores(true);
  c.amb = { ...AMBIENTES.noche, sol: "#ffe2b8", solI: lerp(1.1, 4, k), solDir: A3(dir), hemiI: 0.18, env: 0.08, disco: "#000000" };
  S.m.luz.rellenoK = 0.6;
  c.fin.exposicion = 1.5; c.fin.contraste = 1.15;
}

function ofrecer(ctx: Ctx, a: Cuerpo, k: number) {
  ctx.S.botella.nivel(0.15);
  const p = lv(a.w(0.2, 0.5, 0.3), Dw(ctx.S, 0.62, 0.6, -0.55), k);
  a.P.giro = 0.35 + 0.35 * k; a.P.lado = -0.1 * k;
  botella(ctx, "yo", a, 0, p);
  return p;
}

export function extrano(ctx: Ctx) {
  const { S, c, t } = ctx;
  S.torre.escalera.visible = false;
  noche(c, S); luzP(c); c.viento = 0.7;
  ambiente(c, "crepusculo", "noche", 0.5 + suave(t, 0, 4) * 0.5);
  const a = sentarYo(S, t), b = sentarAmigo(S, t);
  a.P.viento = 0.9; b.P.viento = 0;
  a.P.mira = cab(b); b.P.mira = cab(a);
  a.P.giro = 0.35; b.P.giro = -0.3;
  b.cara("extrana"); b.P.sinParpadeo = true; b.P.ojosXY = [0, 0];
  a.cara("alivio", "sospecha", suave(t, 0.3, 1.4));
  if (t < 3.3) ofrecer(ctx, a, suave(t, 1.4, 2.1) * (1 - suave(t, 2.9, 3.3) * 0.3));
  else {
    S.botella.nivel(0.15); colocar(S.botella.raiz, Dw(S, -0.3, 0.1, -0.75));
    const f = suave(t, 3.3, 3.6);
    a.P.temblor = f; a.P.hombros = 0.7 * f; a.P.inclin = 0.35;
    a.cara("sospecha", "frio", f);
    for (const i of [0, 1]) { const s = i ? -1 : 1; a.mano(i, -s * 0.16, 0.55 + i * 0.04, 0.22 + i * 0.03, 0.5, [-s, 0.3, -0.3], [0, 0.2, 1]); a.P.manos[i].polo = a.dir(s * 0.3, -1, 0.8); }
  }
  if (t >= 4.45) {
    luzRasante(S, c, 1);
    a.P.temblor = 0.5;
    a.cara("frio", "shock", suave(t, 4.8, 7.4));
    a.P.mira = t < 5.9 ? Dw(S, 0.9, 0, 0.2) : cab(b);
    if (t < 6.4) a.P.giro = 0.5;
  }
  c.poses.yo = a.fin(); c.poses.amigo = b.fin();
  if (t < 1.6) { c.toma = retrato(a, b, t / 1.6, 1.2); c.poses.amigo = undefined; }
  else if (t < 3.3) c.toma = planoOferta((t - 1.6) / 1.7);
  else if (t < 4.45) c.toma = toma(lt(D(0.65, 1.4, 2.8), D(0.65, 1.35, 2.5), (t - 3.3) / 1.15), D(0.65, 0.5, -0.7), 54, { dof: 0.4 });
  else if (t < 6.4) { c.toma = travelling(t - 4.45, 1.95, [D(0.9, 3.6, 2.3), D(0.5, 0, -0.5)], [D(0.9, 3.2, 2.0), D(0.5, 0, -0.5)], [56, 54], ambas, { mano: 0.15 }); c.radioSombra = 3; }
  else {
    const h = cab(a).add(V(0.05, 0.03, 0.03));
    a.P.mira = cab(b).add(V(0, 0, 0.6)); a.P.giro = 0.5;
    const dir = cab(b).add(V(0, 0, 0.6)).sub(h).setY(0).normalize().add(V(0, 0.05, 0));
    c.toma = dollyZoom(h.clone().add(V(0, -0.04, 0)), dir, 0.85, 0.55, suave(t, 6.4, 8.3), 32, { dof: 1.2, mano: 0.3, near: 0.02 });
    // Con la pose resuelta, sustituye la referencia estimada por el punto medio de los ojos.
    c.despues.push(() => {
      const [izq, der] = S.m.actores.yo.rostro.ojos;
      const ajuste = izq.getWorldPosition(V()).lerp(der.getWorldPosition(V()), 0.5).sub(h);
      c.toma.pos.add(ajuste);
      c.toma.mira.add(ajuste);
    });
    a.P.ojosXY = [0, 0]; a.P.sinParpadeo = true;
    S.m.luz.rellenoK = 1.2;
    c.poses.amigo = undefined;
  }
}

/* ---------- 7. Revelación ---------- */
export function revelacion(ctx: Ctx) {
  const { S, c, t } = ctx;
  S.torre.escalera.visible = false;
  noche(c, S); luzP(c); c.viento = 0.4; c.fin.saturacion = 0.9;
  if (t < 2.9) {
    const a = sentarYo(S, t), b = sentarAmigo(S, t);
    b.cara("extrana"); b.P.sinParpadeo = true; b.P.mira = cab(a); b.P.viento = 0; b.P.giro = -0.3;
    const k = sale(rango(t, 0, 0.6));
    const gp = lv(a.w(0, 0.58, 0.24), a.w(0, 0.62, 0.4), k);
    const ojo = a.w(0, 0.9, 0.12);
    const n = ojo.clone().sub(gp).normalize();
    const actor = S.m.actores.yo, g = S.gopro.raiz;
    const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(gp, ojo, V(0, 1, 0)));
    const lado = V(1, 0, 0).applyQuaternion(q), arribaG = V(0, 1, 0).applyQuaternion(q);
    for (const i of [0, 1]) {
      const s = i ? -1 : 1;
      // las manos sujetan la cámara por los costados, con los dedos rodeándola por detrás
      const dedos = n.clone().negate().addScaledVector(arribaG, 0.5).addScaledVector(lado, -s * 0.5);
      const dorso = lado.clone().multiplyScalar(s).addScaledVector(arribaG, -0.4);
      const hq = qMano(dedos, dorso, i);
      const palma = gp.clone().addScaledVector(lado, s * 0.04).addScaledVector(n, -0.02).addScaledVector(arribaG, -0.015);
      a.P.manos[i] = { p: palma.sub(V(i ? 0.03 : -0.03, -0.07, 0.005).applyQuaternion(hq)), q: hq, agarre: 0.7, polo: a.dir(s * 0.8, -1, -0.2) };
    }
    c.despues.push(() => {
      const pm = actor.pecho;
      g.position.copy(pm.worldToLocal(gp.clone()));
      g.quaternion.copy(pm.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q));
    });
    S.gopro.mostrar(t);
    g.userData.conservar = true; S.gopro.soporte.visible = false;
    a.P.mira = gp.clone(); a.cara("sospecha", "miedo", suave(t, 1.0, 2.8)); a.P.temblor = 0.4;
    c.poses.yo = a.fin(); if (t < 1.4) c.poses.amigo = b.fin();
    S.m.luz.extra.color.set("#9fc0ff"); S.m.luz.extra.position.copy(gp).add(V(0, 0.05, 0)); S.m.luz.extra.intensity = 0.04;
    if (t < 1.4) c.toma = travelling(t, 1.4, [D(1.0, 1.4, 1.3), A3(a.w(0, 0.7, 0.1))], [D(0.8, 1.25, 0.9), A3(a.w(0, 0.7, 0.15))], [50, 46], ambas, { dof: 0.5 });
    else {
      c.fin.exposicion = 1.1; S.m.luz.rellenoK = 0.4;
      const cam = gp.clone().addScaledVector(n, lerp(0.4, 0.28, rango(t, 1.4, 2.9)));
      c.toma = toma(cam, gp, 40, { near: 0.01, dof: 1, foco: cam.distanceTo(gp), mano: 0.3 });
      fp(ctx, "yo", true, false);
    }
    return;
  }
  if (t < 4.9) {
    // grabación de la cámara de pecho: la misma caída de la escena 3 vista desde el borde del hueco
    const u = t - 2.9, T = S.torre;
    tormenta(S, c, 0.9 + u * 0.6);
    S.m.luz.rayo = rayo(u, 0.3) * 0.5;
    T.inclinar(0.008 + impacto(u, 0.05) * 0.03, fbm1(u * 20) * 0.004);
    const k = 0.3 + u * 0.75;
    const kk = k;
    const dE = balistica(V(), V(0.8, 0.4, 6.0), kk, 1.5);
    T.escalera.position.add(dE);
    T.escalera.rotation.set(0.3 + kk * 0.9, kk * 0.3, kk * 0.4);
    const am = escalador(ALTO - 1.8, 0.27, t).cara("panico");
    am.mira(0.3, 2.4, 1);
    const d = balistica(V(), V(2.0, 0.6, 6.5), k, 2);
    desequilibrio(am, t, 1, 2);
    const objetivo = am.w(0, 1.1, 0).add(d);
    mover(am, d);
    S.soltar(PERNOS3, 1.9 + u, 1.5);
    c.poses.amigo = am.fin();
    S.gopro.raiz.visible = false;
    // vista desde el pecho del protagonista, asomado al borde
    const pos = v3(D(0.2, 0.2, CUB.z1 + 0.3));
    c.toma = toma(pos, objetivo.clone().add(V(0, 0.5, -0.6)), lerp(70, 62, u / 2), { temblor: 0.3 + impacto(u, 0.05, 1.2), mano: 0.8, near: 0.03 });
    c.centro = objetivo; c.radioSombra = 4;
    c.fin.grabacion = 1; c.fin.grano = 0.08; c.fin.exposicion = 1.5;
    return;
  }
  c.fin.negro = 1 - suave(t, 4.9, 5.15);
  if (t < 6.3) {
    const u = t - 4.9;
    const a = sentarYo(S, t);
    a.cara("shock"); a.P.mira = v3(D(AM_S[0], 0.8, AM_S[1])); a.P.giro = lerp(0, 0.5, suave(u, 0, 0.7)); a.P.respir = 0.9;
    c.poses.yo = a.fin();
    c.toma = toma(D(-0.9, 1.3, 1.6), lt(D(0.15, 0.7, -1.0), D(0.8, 0.45, -0.75), ambas(rango(u, 0.1, 0.9))), 52, { mano: 0.4, dof: 0.5 });
    return;
  }
  if (t < 7.1) {
    ambiente(c, "tarde", "ocaso", 0.75); c.viento = 0.6;
    const a = sentarYo(S, 4.5); a.P.mira = v3(D(AM_S[0], 0.86, AM_S[1] + 0.08)); a.P.giro = 0.35; a.cara("alivio"); a.P.viento = 0.8; a.P.inclin = 0.15;
    c.poses.yo = a.fin(); c.fin.viejo = 0.65; c.fin.exposicion = 1.1;
    c.toma = planoPareja(0.5 + (t - 6.3) * 0.6);
    return;
  }
  if (t < 7.9) {
    ambiente(c, "crepusculo", "noche", 0.8);
    const a = sentarYo(S, 2); ofrecer(ctx, a, 1);
    a.P.mira = v3(D(AM_S[0], 0.86, AM_S[1] + 0.08)); a.cara("sospecha"); a.P.viento = 0.9;
    c.poses.yo = a.fin(); c.fin.viejo = 0.65;
    c.toma = planoOferta(0.5 + (t - 7.1) * 0.6);
    return;
  }
  const u = t - 7.9;
  const a = sentarYo(S, t);
  a.cara("shock", "desesperada", suave(u, 0.1, 1.2)); a.P.respir = 1; a.P.temblor = 0.8;
  a.mira(0, 0.2, 1); a.P.inclin = 0.4; a.P.hombros = 0.5;
  for (const i of [0, 1]) { const s = i ? -1 : 1; a.mano(i, s * 0.12, 0.82, 0.1, 0.5, [-s * 0.5, 1, -0.3], [s, 0.3, 0.2]); a.P.manos[i].polo = a.dir(s, -0.5, 0.5); }
  c.poses.yo = a.fin();
  const k = ambas(rango(u, 0, 1.4));
  c.toma = toma(lt(D(0.6, 1.1, 1.2), D(3, 12, 6), k), lt(D(0.15, 0.6, -0.95), D(0.5, -1, -0.5), k), lerp(46, 62, k), { mano: 0.2 });
}

/* ---------- 8. Final ---------- */
export const DUR8 = 5.6;
export function final(ctx: Ctx) {
  const { S, c, t } = ctx, T = S.torre;
  T.escalera.visible = false;
  noche(c, S); luzCub(c); c.viento = 1;
  c.tAnim = t - DUR8;
  if (t < 1.4) {
    T.inclinar(0.03 * suave(t, 0.3, 1.4), fbm1(t * 20) * 0.006);
    T.soporte.rotation.x = suave(t, 0.45, 1.4) * 0.4;
    const tb = t - 0.6;
    if (tb > 0) caidaRigida(T.baranda, V(CUB.x1, 0, CUB.z0 + 1.2), V(1.0, 0.5, 0), V(2, 1, 4), tb, 1);
    S.soltar(PERNOS8, t, 1);
    c.toma = travelling(t, 1.4, [D(6.5, -2.2, 6.5), D(1.8, -1.8, 1.8)], [D(6.0, -1.8, 6.0), D(1.8, -1.4, 1.8)], [62, 58], ambas, { temblor: 0.6 + impacto(t, 0.5, 1.5) });
    c.centro = v3(D(1.8, -1.2, 2.2)); c.radioSombra = 5;
    const yo = dePie(sobre(S, "yo", GANCHO[0] - Math.sin(GANCHO[2]) * 0.9, GANCHO[1] - Math.cos(GANCHO[2]) * 0.9, GANCHO[2]), t); yo.cara("panico"); desequilibrio(yo, t, suave(t, 0.3, 1) * 0.6);
    c.poses.yo = yo.fin();
    return;
  }
  if (t < 2.6) {
    const u = t - 1.4;
    T.baranda.visible = false; T.soporte.rotation.x = 0.4;
    T.inclinar(lerp(0.03, 0.06, u / 1.2), fbm1(t * 20) * 0.004);
    const yaw = GANCHO[2], d = 0.9 * sale(u / 1.2);
    S.m.enMarco("yo", T.cubierta);
    const yo = caminar([GANCHO[0] - Math.sin(yaw) * 0.9, 0, GANCHO[1] - Math.cos(yaw) * 0.9], yaw, d, t, T.cubierta, 0.55);
    desequilibrio(yo, t, 0.35); yo.cara("panico"); yo.P.viento = 1; yo.P.respir = 1; yo.mira(0, -2, 2);
    c.poses.yo = yo.fin();
    c.toma = travelling(u, 1.2, [D(5.2, 1.6, -0.6), D(2.0, 0.85, 1.2)], [D(4.9, 1.5, -0.2), D(2.2, 0.95, 1.25)], [50, 48], ambas, { temblor: 0.5 });
    return;
  }
  gancho({ ...ctx, t: 0 });
  const dest = c.toma;
  const k = ambas(rango(t, 4.1, 5.2));
  if (k < 1) {
    // mira por encima del hombro hacia donde suena la voz y vuelve al encuadre inicial
    const d1 = dest.mira.clone().sub(dest.pos).normalize();
    const d0 = v3(D(0.3, 0.9, -0.2)).sub(dest.pos).normalize();
    const gira = 0.75 + 0.23 * suave(t, 2.6, 3.4);
    // Al mirar atrás, los ojos acompañan el giro en vez de quedar delante del torso.
    const pos = dest.pos.clone().addScaledVector(d0, 0.4 * (1 - k));
    // Completa el giro horizontal antes de mirar hacia los pies.
    const atras = new THREE.Spherical().setFromVector3(lv(d1, d0, gira));
    const frente = new THREE.Spherical().setFromVector3(d1);
    const arco = THREE.MathUtils.euclideanModulo(frente.theta - atras.theta + Math.PI, 2 * Math.PI) - Math.PI;
    const rumbo = atras.theta + arco * suave(t, 4.1, 4.94);
    const inclinacion = lerp(atras.phi, frente.phi, suave(t, 4.58, 5.2));
    const dir = V().setFromSphericalCoords(1, inclinacion, rumbo);
    c.toma = { ...dest, pos, mira: pos.clone().addScaledVector(dir, lerp(3, dest.pos.distanceTo(dest.mira), k)), fov: lerp(70, dest.fov, k), giro: lerp(0.08, dest.giro, k) };
  }
}
export const ESCENA_FN = [gancho, origen, accidente, atrapado, esperanza, extrano, revelacion, final];
