import * as THREE from "three";
import { M, hueso, ik2, apuntar, orientarMundo, wp, pielMiembro } from "./esqueleto";
import { Rostro, CAB, formaCabeza } from "./rostro";
import { cajaR, cono, elipsoide, malla, torno, Lote } from "../motor/geo";
import { piel as matPiel, solido, suavePunto, tela } from "../motor/texturas";
import { azar, clamp, fbm1, V, type V3 } from "../motor/mate";
import { expr, type Expresion } from "./expresiones";

export type Diseno = {
  piel: string; pelo: string; peinado: "despeinado" | "rizado";
  chaqueta: string; chaquetaOscura: string; camiseta: string; pantalon: string;
  zapato: string; suela: string; acento: string; ojos: string; mochila?: string; arnes: string;
  escala?: number;
};

export type Mano = {
  p: THREE.Vector3; q?: THREE.Quaternion; agarre: number; polo?: THREE.Vector3;
  contacto?: { punto: THREE.Vector3; local: THREE.Vector3 };
};
export type Pie = { p: THREE.Vector3; yaw?: number; pitch?: number; polo?: THREE.Vector3 };

/** Pose completa en coordenadas de mundo (las manos y pies pueden indicarse en el espacio del cuerpo con `local`). */
export type Pose = {
  pos: THREE.Vector3; yaw: number;
  cadera: THREE.Vector3;        // desplazamiento local de la pelvis
  inclin: number; giro: number; lado: number; // torso
  pelvisInclin: number; pelvisLado: number;
  manos: Mano[]; pies: Pie[];
  mira?: THREE.Vector3;         // punto de mundo al que mira
  cabeza: THREE.Vector3;        // rotación extra de cabeza
  hombros: number;
  cara: Expresion;
  respir: number; temblor: number; habla: number; viento: number;
  ojosXY?: [number, number];
  sinParpadeo?: boolean;
  visible: boolean; sombra: boolean;
  sinContacto?: boolean;
};

const _a = V(), _b = V(), _c = V(), _q1 = new THREE.Quaternion();

/** Quaternion de una mano: dedos hacia `dir` (-Y local) y palma mirando a `palma` (el eje lo define el lado). */
export function qMano(dir: THREE.Vector3, dorso: THREE.Vector3, lado: number) {
  // dorso: dirección hacia la que mira el dorso de la mano
  const y = dir.clone().normalize().negate();
  // en la mano izquierda (lado 1, +x) el dorso es +x local; en la derecha es -x
  const x = dorso.clone().multiplyScalar(lado === 0 ? 1 : -1);
  x.addScaledVector(y, -x.dot(y)).normalize();
  const z = new THREE.Vector3().crossVectors(x, y);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
}

export class Personaje {
  raiz = new THREE.Group();
  pelvis: THREE.Bone; columna: THREE.Bone; pecho: THREE.Bone; cuello: THREE.Bone; cabeza: THREE.Bone;
  craneo = new THREE.Group();
  clav: THREE.Bone[] = []; brazo: THREE.Bone[] = []; ante: THREE.Bone[] = []; mano: THREE.Bone[] = [];
  muslo: THREE.Bone[] = []; pierna: THREE.Bone[] = []; pie: THREE.Bone[] = [];
  dedos: THREE.Group[][][] = [[], []];
  pulgar: THREE.Group[] = [];
  rostro: Rostro;
  mechones: { g: THREE.Group; base: THREE.Euler; f: number }[] = [];
  faldon: THREE.Group[] = [];
  semilla: number;
  private sombraActual = true;
  sombrasContacto: THREE.Mesh[] = [];

  constructor(public d: Diseno, semilla = 1) {
    this.semilla = semilla;
    const piel = matPiel(d.piel), chaq = tela(d.chaqueta), osc = tela(d.chaquetaOscura), pant = tela(d.pantalon), cam = tela(d.camiseta);
    const arnes = tela(d.arnes, 2, 0.7), metalH = solido("#c8ccd2", 0.3, 0.9);
    this.raiz.name = "personaje";
    this.pelvis = hueso(this.raiz, "pelvis", 0, M.cadera, 0);
    this.columna = hueso(this.pelvis, "columna", 0, 0.04, 0);
    this.pecho = hueso(this.columna, "pecho", 0, M.cintura, 0);
    this.cuello = hueso(this.pecho, "cuello", 0, M.pecho + 0.07, -0.005);
    this.cabeza = hueso(this.cuello, "cabeza", 0, M.cuello, 0.01);
    this.cabeza.add(this.craneo); this.craneo.position.set(0, CAB.y * 0.85, 0.015);
    this.raiz.updateMatrixWorld(true);

    // pelvis y torso con piel que se dobla entre ambas
    const torsoG = torso();
    this.pielTorso(torsoG, chaq);
    malla(torno([[-0.1, 0.05, 0.06], [-0.07, 0.13, 0.1], [0, 0.155, 0.11], [0.08, 0.15, 0.105], [0.12, 0.13, 0.09]]), pant, this.pelvis);
    // camiseta visible por la abertura
    const camG = torno([[0.27, 0.025, 0.02, 0.075], [0.22, 0.045, 0.03, 0.1], [0.1, 0.048, 0.03, 0.106], [-0.05, 0.045, 0.03, 0.096], [-0.16, 0.04, 0.03, 0.098]]);
    malla(camG, cam, this.pecho);
    // solapas y cremallera
    for (const s of [-1, 1]) {
      malla(cono([V(s * 0.04, 0.27, 0.09), V(s * 0.05, 0.18, 0.13), V(s * 0.05, 0.02, 0.132), V(s * 0.046, -0.17, 0.122)], 0.012, 0.01, 10, 6, 0.5).applyMatrix4(new THREE.Matrix4()), osc, this.pecho).material = doble(osc);
      malla(cajaR(0.07, 0.05, 0.02, 0.008), osc, this.pecho, s * 0.105, -0.04, 0.085).rotation.y = s * 0.5;
    }
    const cuelloC = malla(new THREE.CylinderGeometry(0.068, 0.085, 0.06, 18, 1, true, 0.7, Math.PI * 2 - 1.4), doble(osc), this.pecho, 0, 0.29, -0.005);
    cuelloC.scale.z = 0.95;
    malla(elipsoide(0.1, 0.05, 0.06), osc, this.pecho, 0, 0.27, -0.1); // capucha caída
    // bajo de la chaqueta dividido en paneles que ondean
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + Math.PI / 10;
      const g = new THREE.Group(); g.position.set(Math.cos(a) * 0.152, 0.035, Math.sin(a) * 0.11); g.rotation.y = Math.atan2(Math.cos(a) / 0.152, Math.sin(a) / 0.11);
      this.pelvis.add(g);
      const f = new THREE.Group(); g.add(f);
      malla(elipsoide(0.055, 0.04, 0.012, (q) => { if (q.y > 0) q.y *= 0.4; }, 10), osc, f, 0, -0.012, -0.004);
      this.faldon.push(f);
    }
    // arnés
    const cint = malla(new THREE.TorusGeometry(0.16, 0.018, 6, 28), arnes, this.pelvis, 0, 0.06, 0); cint.rotation.x = Math.PI / 2; cint.scale.y = 0.78;
    for (const s of [-1, 1]) {
      const tira = cono([V(s * 0.07, -0.12, 0.13), V(s * 0.08, 0.1, 0.145), V(s * 0.1, 0.28, 0.07), V(s * 0.1, 0.29, -0.06), V(s * 0.08, 0.12, -0.14), V(s * 0.07, -0.1, -0.125)], 0.016, 0.016, 20, 6, 0.45);
      malla(tira, doble(arnes), this.pecho);
    }
    malla(cajaR(0.06, 0.05, 0.02, 0.005), metalH, this.pelvis, 0, 0.06, 0.13);
    const mosq = malla(new THREE.TorusGeometry(0.025, 0.005, 6, 14), solido("#e8c22c", 0.3, 0.8), this.pelvis, 0, 0.03, 0.145); mosq.scale.y = 1.4;
    if (d.mochila) {
      const mo = tela(d.mochila);
      const g = new THREE.Group(); g.position.set(0, 0.08, -0.19); this.pecho.add(g); g.name = "mochila";
      malla(elipsoide(0.14, 0.18, 0.085, (p) => { p.x = Math.sign(p.x) * Math.pow(Math.abs(p.x), 0.6); p.y = Math.sign(p.y) * Math.pow(Math.abs(p.y), 0.6); p.z = Math.sign(p.z) * Math.pow(Math.abs(p.z), 0.6); }), mo, g);
      malla(cajaR(0.18, 0.1, 0.05, 0.02), tela("#6e4a2e"), g, 0, -0.07, -0.085);
      for (const s of [-1, 1]) malla(cono([V(s * 0.09, 0.14, 0.04), V(s * 0.12, 0.21, 0.17), V(s * 0.125, 0.1, 0.33), V(s * 0.15, -0.1, 0.3), V(s * 0.12, -0.13, 0.06)], 0.018, 0.018, 18, 6, 0.4), doble(tela("#2a2d33")), g);
    }

    // cuello y cabeza
    malla(torno([[-0.03, 0.05, 0.048], [0.04, 0.045, 0.044], [0.12, 0.044, 0.043]]), piel, this.cuello);
    malla(elipsoide(CAB.x, CAB.y, CAB.z, formaCabeza, 36), piel, this.craneo);
    this.rostro = new Rostro(this.craneo, piel, d.ojos, d.pelo);
    this.cabello(d);

    // brazos
    for (const i of [0, 1]) {
      const s = i === 0 ? 1 : -1;
      const cl = hueso(this.pecho, "clav" + i, s * 0.04, M.hombroY + 0.02, 0);
      const br = hueso(cl, "brazo" + i, s * (M.hombroX - 0.05), 0, 0);
      const an = hueso(br, "ante" + i, 0, -M.brazo, 0);
      const ma = hueso(an, "mano" + i, 0, -M.antebrazo, 0);
      this.raiz.updateMatrixWorld(true);
      pielMiembro(torno([[0.055, 0.0, 0.0], [0.045, 0.04, 0.045], [0.01, 0.058, 0.06], [-0.08, 0.054, 0.056], [-0.24, 0.046, 0.048], [-0.285, 0.045, 0.047], [-0.36, 0.044, 0.045], [-0.5, 0.037, 0.038], [-0.525, 0.033, 0.034], [-0.54, 0, 0]], 18), chaq, br, an, M.brazo, 0.06, cl);
      malla(torno([[0.015, 0.037, 0.038], [-0.025, 0.033, 0.034]], 14), osc, an, 0, -0.235, 0);
      malla(new THREE.CylinderGeometry(0.026, 0.024, 0.04, 10), piel, ma, 0, 0.0, 0);
      this.hacerMano(i, ma, piel, s);
      this.clav.push(cl); this.brazo.push(br); this.ante.push(an); this.mano.push(ma);

      const mu = hueso(this.pelvis, "muslo" + i, s * M.anchoCadera, 0, 0);
      const pi = hueso(mu, "pierna" + i, 0, -M.muslo, 0);
      const pt = hueso(pi, "pie" + i, 0, -M.pierna, 0);
      this.raiz.updateMatrixWorld(true);
      pielMiembro(torno([[0.07, 0, 0], [0.05, 0.055, 0.065], [0, 0.08, 0.088], [-0.2, 0.068, 0.074], [-0.4, 0.054, 0.058], [-0.43, 0.054, 0.06], [-0.55, 0.052, 0.058, -0.008], [-0.78, 0.043, 0.045], [-0.84, 0.043, 0.045], [-0.85, 0, 0]], 18), pant, mu, pi, M.muslo, 0.07, this.pelvis);
      const pernera = malla(new THREE.TorusGeometry(0.082, 0.011, 6, 20), arnes, mu, 0, -0.1, 0); pernera.rotation.x = Math.PI / 2; pernera.scale.y = 1.08;
      this.zapato(pt, d);
      this.muslo.push(mu); this.pierna.push(pi); this.pie.push(pt);
      const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: suavePunto(), color: "#000000", transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
      sc.renderOrder = 1; this.raiz.add(sc); this.sombrasContacto.push(sc);
    }
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: suavePunto(), color: "#000000", transparent: true, opacity: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    sc.renderOrder = 1; this.raiz.add(sc); this.sombrasContacto.push(sc);
  }

  private pielTorso(g: THREE.BufferGeometry, mat: THREE.Material) {
    // geometría en el espacio de la pelvis
    const hs = [this.pelvis, this.columna, this.pecho];
    const p = g.attributes.position, n = p.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      const y = p.getY(i);
      let k1 = clamp((y - 0.0) / 0.12), k2 = clamp((y - 0.1) / 0.16);
      si.set([0, 1, 2, 0], i * 4);
      sw.set([1 - k1, k1 * (1 - k2), k1 * k2, 0], i * 4);
    }
    g.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(si, 4));
    g.setAttribute("skinWeight", new THREE.Float32BufferAttribute(sw, 4));
    this.raiz.updateMatrixWorld(true);
    const inv = hs.map((h) => new THREE.Matrix4().copy(h.matrixWorld).invert().multiply(this.pelvis.matrixWorld));
    const o = new THREE.SkinnedMesh(g, mat); o.bind(new THREE.Skeleton(hs, inv), new THREE.Matrix4());
    o.castShadow = o.receiveShadow = true; o.frustumCulled = false; this.pelvis.add(o);
  }

  private hacerMano(i: number, ma: THREE.Bone, piel: THREE.Material, s: number) {
    // palma: la mano cuelga hacia -Y; el dorso mira hacia s*X; el pulgar hacia +Z
    const palma = malla(elipsoide(0.017, 0.046, 0.04, (p) => { if (p.y > 0) { p.z *= 1 - 0.25 * p.y; } }), piel, ma, 0, -0.048, 0.004);
    palma.name = "palma";
    const largos = [0.07, 0.078, 0.074, 0.058];
    for (let f = 0; f < 4; f++) {
      let padre: THREE.Object3D = ma; const seg: THREE.Group[] = [];
      const z = 0.03 - f * 0.019;
      const partes = [0.45, 0.3, 0.25];
      partes.forEach((k, j) => {
        const g = new THREE.Group(); g.position.set(0, j === 0 ? -0.085 : -largos[f] * partes[j - 1], j === 0 ? z : 0);
        padre.add(g);
        const L = largos[f] * k, r = 0.0095 - j * 0.0008 - (f === 3 ? 0.001 : 0);
        const c = malla(new THREE.CapsuleGeometry(r, Math.max(0.001, L - r), 4, 12), piel, g, 0, -L / 2, 0); c.castShadow = false;
        seg.push(g); padre = g;
      });
      this.dedos[i].push(seg);
    }
    const pu = new THREE.Group(); pu.position.set(-s * 0.004, -0.03, 0.036); ma.add(pu);
    malla(new THREE.CapsuleGeometry(0.011, 0.035, 4, 12), piel, pu, 0, -0.025, 0);
    this.pulgar.push(pu);
  }

  private zapato(pt: THREE.Bone, d: Diseno) {
    const g = new THREE.Group(); pt.add(g);
    const zap = tela(d.zapato, 1, 0.6), sue = solido(d.suela, 0.7), ac = solido(d.acento, 0.5);
    const cuerpo = elipsoide(0.052, 0.05, 0.135, (p) => { if (p.y < 0) p.y *= 0.5; if (p.z > 0) { p.y *= 1 - 0.45 * p.z; } else { p.x *= 0.92; } });
    malla(cuerpo, zap, g, 0, -0.035, 0.06);
    const suela = elipsoide(0.056, 0.014, 0.142, (p) => { p.y = Math.sign(p.y) * Math.pow(Math.abs(p.y), 0.5); p.x *= p.z < -0.2 ? 0.95 : 1.05; });
    malla(suela, sue, g, 0, -M.tobillo + 0.014, 0.06);
    malla(torno([[0.02, 0.05, 0.055], [-0.03, 0.053, 0.06]], 14), zap, g);
    for (const s of [-1, 1]) malla(cajaR(0.01, 0.016, 0.12, 0.004), ac, g, s * 0.051, -0.04, 0.06).rotation.x = 0.25;
    for (let k = 0; k < 4; k++) malla(cajaR(0.05, 0.006, 0.008, 0.002), sue, g, 0, 0.006 - k * 0.008, 0.05 + k * 0.025).rotation.x = 0.4;
  }

  private cabello(d: Diseno) {
    const mat = new THREE.MeshPhysicalMaterial({ color: d.pelo, roughness: 0.62, sheen: 0.5, sheenRoughness: 0.5, sheenColor: new THREE.Color(d.pelo).lerp(new THREE.Color("#ffffff"), 0.25), side: THREE.DoubleSide });
    const base = new THREE.Group(); this.craneo.add(base);
    const r = azar(this.semilla * 13);
    const onHead = (az: number, el: number, k = 1.02) => formaCabeza(V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el))).multiply(V(CAB.x * k, CAB.y * k, CAB.z * k));
    const limite = (az: number) => { const f = Math.cos(az); return f > 0 ? 0.1 + 0.52 * Math.pow(f, 1.6) : 0.1 + 0.55 * f; };
    // casquete con volumen, ajustado a la línea del pelo
    const filas = 14, cols = 48, pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= filas; i++) for (let j = 0; j <= cols; j++) {
      const az = (j / cols) * Math.PI * 2, u = i / filas;
      const el = 1.5707 + (limite(az) - 1.5707) * u;
      const grueso = 1.0 + (d.peinado === "rizado" ? 0.16 : 0.13) * Math.pow(1 - u, 0.55) + (i === filas ? -0.03 : 0);
      const q = onHead(az, el, grueso + Math.sin(az * 9 + u * 4) * 0.008);
      q.y += (1 - u) * 0.012;
      pos.push(q.x, q.y, q.z);
    }
    for (let i = 0; i < filas; i++) for (let j = 0; j < cols; j++) { const a0 = i * (cols + 1) + j, b0 = a0 + cols + 1; idx.push(a0, b0, a0 + 1, a0 + 1, b0, b0 + 1); }
    const casco = new THREE.BufferGeometry(); casco.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); casco.setIndex(idx); casco.computeVertexNormals();
    malla(casco, mat, base);
    const fino = new Lote();
    const mechon = (pts: THREE.Vector3[], w: number) => cono(pts, w, 0.002, 8, 8, 0.55);
    if (d.peinado === "despeinado") {
      for (let capa = 0; capa < 2; capa++) {
        const n = 22 - capa * 6;
        for (let i = 0; i < n; i++) {
          const az = (i / n) * Math.PI * 2 + capa * 0.2 + (r() - 0.5) * 0.1, f = Math.cos(az);
          if (f > 0.55 && capa === 0) continue;
          const lim = limite(az) - 0.04 - r() * 0.08;
          const el0 = capa ? 0.95 : 1.35;
          const fin = capa ? Math.max(lim + 0.35, 0.4) : lim;
          fino.add(mechon([onHead(az + 0.4, el0, 1.08), onHead(az + 0.2, (el0 + fin) / 2, 1.18 - capa * 0.0 + (capa ? 0.04 : 0)), onHead(az, fin, 1.1 + (capa ? 0.06 : 0))], 0.034));
        }
      }
      // flequillo lateral
      for (let i = 0; i < 8; i++) {
        const g = new THREE.Group(), az = -0.75 + i * 0.2;
        const o = onHead(az - 0.2, 1.2, 1.1);
        g.position.copy(o); base.add(g);
        const m1 = onHead(az, 0.95, 1.24).sub(o), m2 = onHead(az + 0.3, 0.58 + r() * 0.1, 1.1).sub(o);
        malla(mechon([V(), m1, m2], 0.03), mat, g);
        this.mechones.push({ g, base: g.rotation.clone(), f: r() * 10 });
      }
    } else {
      // ondas amplias de cabello castaño
      for (let capa = 0; capa < 3; capa++) {
        const n = 16 + capa * 4;
        for (let i = 0; i < n; i++) {
          const az = (i / n) * Math.PI * 2 + capa * 0.3, f = Math.cos(az);
          const el0 = 1.4 - capa * 0.38, fin = Math.max(limite(az) - 0.03, el0 - 0.55);
          if (el0 <= limite(az) + 0.1) continue;
          const k = 1.2 - capa * 0.04;
          fino.add(mechon([onHead(az, el0, 1.1 - capa * 0.03), onHead(az + 0.15, (el0 + fin) / 2, k + 0.05), onHead(az + 0.05, fin + 0.12, k - 0.02), onHead(az + 0.2, fin, k - 0.06)], 0.036));
          void f;
        }
      }
      fino.add(elipsoide(0.1, 0.05, 0.105, (q) => { q.y += 0.12 * Math.sin(q.x * 7 + q.z * 5); }), new THREE.Matrix4().makeTranslation(0, 0.115, -0.01));
      for (let i = 0; i < 7; i++) {
        const g = new THREE.Group(), az = -0.7 + i * 0.23;
        const o = onHead(az, 1.15, 1.12); g.position.copy(o); base.add(g);
        const m1 = onHead(az + 0.1, 0.95, 1.3).sub(o), m2 = onHead(az - 0.15, 0.66 + r() * 0.08, 1.13).sub(o);
        malla(mechon([V(), m1, m2], 0.032), mat, g);
        this.mechones.push({ g, base: g.rotation.clone(), f: r() * 10 });
      }
    }
    fino.malla(mat, base);
  }

  /** Punto del espacio local del personaje a mundo. */
  local(x: number, y: number, z: number) { return this.raiz.localToWorld(V(x, y, z)); }

  aplicar(P: Pose, t: number) {
    this.raiz.visible = P.visible;
    if (!P.visible) return;
    if (this.sombraActual !== P.sombra) {
      this.sombraActual = P.sombra;
      this.raiz.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { if (m.userData.sombra === undefined) m.userData.sombra = m.castShadow; m.castShadow = P.sombra && m.userData.sombra; } });
    }
    const s = this.semilla;
    this.raiz.position.copy(P.pos); this.raiz.rotation.set(0, P.yaw, 0);
    const resp = Math.sin(t * (2.2 + P.respir * 4) + s);
    const tb = P.temblor * 0.006;
    const jit = (k: number) => Math.sin(t * 47 + k * 3.1 + s) * 0.6 + Math.sin(t * 31 + k) * 0.4;

    this.pelvis.position.set(P.cadera.x + jit(1) * tb, M.cadera + P.cadera.y, P.cadera.z);
    this.pelvis.rotation.set(P.pelvisInclin, P.giro * 0.2, P.pelvisLado, "YXZ");
    this.columna.rotation.set(P.inclin * 0.45 - P.pelvisInclin * 0.3, P.giro * 0.35, P.lado * 0.5, "YXZ");
    this.pecho.rotation.set(P.inclin * 0.55 + resp * 0.012 * (1 + P.respir * 2), P.giro * 0.45, P.lado * 0.5, "YXZ");
    this.pecho.scale.set(1 + resp * 0.006 * (1 + P.respir), 1, 1 + resp * 0.015 * (1 + P.respir * 2));
    for (const i of [0, 1]) {
      const sg = i ? -1 : 1;
      this.clav[i].rotation.set(0, 0, sg * (P.hombros * 0.25 + resp * 0.015 * (1 + P.respir * 2) - 0.08));
    }
    this.raiz.updateMatrixWorld(true);
    const qR = this.raiz.getWorldQuaternion(new THREE.Quaternion());
    const fw = V(0, 0, 1).applyQuaternion(qR), right = V(1, 0, 0).applyQuaternion(qR), up = V(0, 1, 0).applyQuaternion(qR);
    const qP = this.pecho.getWorldQuaternion(new THREE.Quaternion());
    const fwP = V(0, 0, 1).applyQuaternion(qP), rxP = V(1, 0, 0).applyQuaternion(qP);

    for (const i of [0, 1]) {
      const sg = i ? -1 : 1;
      // pierna
      const pie = P.pies[i];
      const hip = wp(this.muslo[i]);
      const yawPie = P.yaw + (pie.yaw ?? sg * 0.12);
      const qParent = this.raiz.parent ? this.raiz.parent.getWorldQuaternion(new THREE.Quaternion()) : new THREE.Quaternion();
      const fwPie = V(Math.sin(yawPie), 0, Math.cos(yawPie)).applyQuaternion(qParent);
      const polo = pie.polo ?? fwPie.clone().addScaledVector(right, sg * 0.15);
      ik2(hip, pie.p, M.muslo, M.pierna, polo, _b, _c);
      apuntar(this.muslo[i], hip, _b, polo);
      apuntar(this.pierna[i], _b, _c, polo);
      _q1.setFromEuler(new THREE.Euler(pie.pitch ?? 0, yawPie, 0, "YXZ"));
      orientarMundo(this.pie[i], _q1.premultiply(qParent));

      // brazo
      const m = P.manos[i];
      const hombro = wp(this.brazo[i]);
      const obj = m.p.clone(); obj.x += jit(5 + i) * tb; obj.y += jit(7 + i) * tb;
      const poloB = m.polo ?? fwP.clone().multiplyScalar(-0.6).addScaledVector(rxP, sg * 0.55).addScaledVector(up, -0.5);
      ik2(hombro, obj, M.brazo, M.antebrazo, poloB, _b, _c);
      // el codo se dobla hacia el lado contrario al polo
      const frenteB = poloB.clone().negate();
      apuntar(this.brazo[i], hombro, _b, frenteB);
      apuntar(this.ante[i], _b, _c, frenteB);
      if (m.q) orientarMundo(this.mano[i], m.q); else { this.mano[i].rotation.set(0, 0, 0); }
      // Compensa el temblor y la escala de la respiración en un agarre ya cerrado.
      const mano = this.mano[i];
      if (m.contacto) {
        const destino = this.ante[i].worldToLocal(m.contacto.punto.clone());
        mano.position.copy(destino).sub(m.contacto.local.clone().applyQuaternion(mano.quaternion));
      } else {
        mano.position.set(0, -M.antebrazo, 0);
      }
      const g = clamp(m.agarre);
      this.dedos[i].forEach((seg, f) => seg.forEach((d, j) => {
        d.rotation.z = -sg * (0.12 + g * (j === 0 ? 1.15 : 1.35)) * (1 + f * 0.03);
        if (j === 0) d.rotation.x = (1.5 - f) * 0.06 * (1 - g);
      }));
      this.pulgar[i].rotation.set(-0.5 - (1 - g) * 0.4, 0, -sg * (0.3 + g * 0.9));
    }

    // cabeza
    this.cuello.rotation.set(-P.inclin * 0.3, 0, 0); this.cabeza.rotation.set(0, 0, 0);
    this.cuello.updateMatrixWorld(true);
    let hy = 0, hx = 0;
    if (P.mira) {
      const qc = this.cuello.getWorldQuaternion(new THREE.Quaternion()).invert();
      _a.copy(P.mira).sub(wp(this.craneo)).applyQuaternion(qc);
      hy = clamp(Math.atan2(_a.x, _a.z), -1.15, 1.15);
      hx = clamp(-Math.atan2(_a.y, Math.hypot(_a.x, _a.z)), -0.6, 0.8);
    }
    hx += P.cabeza.x; hy += P.cabeza.y;
    this.cuello.rotation.y = hy * 0.4; this.cuello.rotation.x += hx * 0.35;
    this.cabeza.rotation.set(hx * 0.65 + jit(2) * tb * 2, hy * 0.6, P.cabeza.z - P.lado * 0.5, "YXZ");
    this.cuello.updateMatrixWorld(true);

    // cara
    const ciclo = ((((t + s * 1.7) % 3.3) + 3.3) % 3.3);
    const parp = P.sinParpadeo ? 0 : ciclo < 0.16 ? Math.sin((ciclo / 0.16) * Math.PI) : 0;
    const sacada = Math.floor(t * 1.3 + s);
    const ex = P.ojosXY?.[0] ?? Math.sin(sacada * 12.9898) * 0.25, ey = P.ojosXY?.[1] ?? Math.sin(sacada * 78.233) * 0.12;
    this.rostro.aplicar(P.cara, parp, ex, ey, P.habla);

    // movimiento secundario
    for (const mm of this.mechones) {
      const w = fbm1(t * 4 + mm.f, 3) * (0.03 + P.viento * 0.12);
      mm.g.rotation.set(mm.base.x + w, mm.base.y, mm.base.z + fbm1(t * 3 + mm.f, 9) * P.viento * 0.14);
    }
    this.faldon.forEach((f, k) => { f.rotation.x = -0.05 - P.viento * (0.08 + 0.1 * fbm1(t * 6 + k, 4)); });
    this.raiz.updateMatrixWorld(true);
    const activo = P.sombra && !P.sinContacto;
    for (const i of [0, 1]) {
      const p = this.raiz.worldToLocal(wp(this.pie[i])), sc = this.sombrasContacto[i];
      sc.visible = activo && p.y < 0.3;
      sc.position.set(p.x, 0.004, p.z + 0.06); (sc.material as THREE.MeshBasicMaterial).opacity = 0.45 * clamp(1 - (p.y - M.tobillo) / 0.2);
    }
    const sc = this.sombrasContacto[2]; sc.visible = activo; sc.position.set(P.cadera.x, 0.003, P.cadera.z);
    (sc.material as THREE.MeshBasicMaterial).opacity = 0.25 + clamp(-P.cadera.y * 1.4, 0, 0.35);
  }

  private torsoVis = true; brazosFP = false;
  /** Oculta torso y cabeza para tomas en primera persona; conserva brazos y piernas. */
  primeraPersona(si: boolean) {
    if (this.torsoVis === !si && !si) return;
    this.torsoVis = !si;
    this.cuello.visible = !si;
    const ocultar = (o: THREE.Object3D) => o.children.forEach((h) => { if (!(h as THREE.Bone).isBone && !h.userData.conservar) h.visible = !si; });
    ocultar(this.pelvis); ocultar(this.columna); ocultar(this.pecho);
    for (const i of [0, 1]) this.clav[i].visible = !si || this.brazosFP;
  }

  /** Punto en el centro de la palma cerrada, en mundo. */
  palma(i: number) { return this.mano[i].localToWorld(V(i ? 0.03 : -0.03, -0.07, 0.005)); }
}

function torso() {
  return torno([
    [0.0, 0.16, 0.118], [0.06, 0.158, 0.116], [0.14, 0.15, 0.11], [0.24, 0.165, 0.118, 0.004],
    [0.32, 0.182, 0.122, 0.006], [0.39, 0.19, 0.11], [0.43, 0.16, 0.09, -0.005], [0.455, 0.07, 0.06, -0.005], [0.46, 0, 0],
  ].slice().reverse() as [number, number, number][], 24, 4);
}
const _dobles = new WeakMap<THREE.Material, THREE.Material>();
function doble(m: THREE.Material) { let c = _dobles.get(m); if (!c) { c = m.clone(); c.side = THREE.DoubleSide; _dobles.set(m, c); } return c; }

export function poseBase(pos: V3 | THREE.Vector3, yaw = 0): Pose {
  const p = Array.isArray(pos) ? V(...pos) : pos.clone();
  return {
    pos: p, yaw, cadera: V(0, -0.015, 0), inclin: 0.03, giro: 0, lado: 0, pelvisInclin: 0, pelvisLado: 0,
    manos: [], pies: [], cabeza: V(), hombros: 0, cara: expr("neutra"), respir: 0, temblor: 0, habla: 0, viento: 0.2,
    visible: true, sombra: true,
  };
}
