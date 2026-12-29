import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export function malla(g: THREE.BufferGeometry, m: THREE.Material, p?: THREE.Object3D, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(g, m);
  o.position.set(x, y, z);
  o.castShadow = true; o.receiveShadow = true;
  p?.add(o);
  return o;
}

export const cajaR = (w: number, h: number, d: number, r = 0.02) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4));

/** Elipsoide cuyo contorno se puede esculpir con una función. */
export function elipsoide(rx: number, ry: number, rz: number, f?: (p: THREE.Vector3) => void, seg = 24) {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.75));
  const a = g.attributes.position, p = new THREE.Vector3();
  for (let i = 0; i < a.count; i++) {
    p.fromBufferAttribute(a, i);
    f?.(p);
    a.setXYZ(i, p.x * rx, p.y * ry, p.z * rz);
  }
  g.computeVertexNormals();
  return g;
}

/** Tubo a lo largo de una lista de anillos en Y. Cada anillo: y, radio x, radio z, desplazamiento z. */
export type Anillo = [number, number, number?, number?, number?];
export function torno(anillos: Anillo[], seg = 20, suav = 4) {
  const pts = anillos.map(([y, rx, rz = rx, oz = 0, ox = 0]) => [y, rx, rz, oz, ox]);
  const res: number[][] = [];
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < suav; k++) {
    const t = k / suav;
    res.push(pts[i].map((_, c) => catmull(pts[Math.max(0, i - 1)][c], pts[i][c], pts[i + 1][c], pts[Math.min(pts.length - 1, i + 2)][c], t)));
  }
  res.push(pts[pts.length - 1]);
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const desc = res[0][0] > res[res.length - 1][0];
  res.forEach(([y, rx, rz, oz, ox], i) => {
    for (let s = 0; s <= seg; s++) {
      const a = (s / seg) * Math.PI * 2;
      pos.push(ox + Math.cos(a) * Math.max(0, rx), y, oz + Math.sin(a) * Math.max(0, rz));
      uv.push(s / seg, i / (res.length - 1));
    }
  });
  for (let i = 0; i < res.length - 1; i++) for (let s = 0; s < seg; s++) {
    const a = i * (seg + 1) + s, b = a + seg + 1;
    if (desc) idx.push(a, a + 1, b, b, a + 1, b + 1); else idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  // unificar normales de la costura
  const n = g.attributes.normal;
  for (let i = 0; i < res.length; i++) {
    const a = i * (seg + 1), b = a + seg;
    const v = new THREE.Vector3().fromBufferAttribute(n, a).add(new THREE.Vector3().fromBufferAttribute(n, b)).normalize();
    n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z);
  }
  return g;
}
const catmull = (p0: number, p1: number, p2: number, p3: number, t: number) => 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);

/** Mechón o cable cónico a lo largo de una curva. */
export function cono(puntos: THREE.Vector3[], r0: number, r1 = 0.002, seg = 8, lados = 8, plano = 1) {
  const c = new THREE.CatmullRomCurve3(puntos);
  const fr = c.computeFrenetFrames(seg, false);
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, p = c.getPointAt(t), r = r0 + (r1 - r0) * Math.pow(t, 1.3);
    for (let s = 0; s <= lados; s++) {
      const a = (s / lados) * Math.PI * 2;
      const q = p.clone().addScaledVector(fr.normals[i], Math.cos(a) * r).addScaledVector(fr.binormals[i], Math.sin(a) * r * plano);
      pos.push(q.x, q.y, q.z); uv.push(s / lados, t);
    }
  }
  for (let i = 0; i < seg; i++) for (let s = 0; s < lados; s++) {
    const a = i * (lados + 1) + s, b = a + lados + 1;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

const Y = new THREE.Vector3(0, 1, 0);
export function entre(a: THREE.Vector3, b: THREE.Vector3, w: number, d = w, cil = false) {
  const L = a.distanceTo(b);
  const g: THREE.BufferGeometry = cil ? new THREE.CylinderGeometry(w / 2, w / 2, L, 8) : new THREE.BoxGeometry(w, L, d);
  const q = new THREE.Quaternion().setFromUnitVectors(Y, b.clone().sub(a).normalize());
  g.applyMatrix4(new THREE.Matrix4().compose(a.clone().lerp(b, 0.5), q, new THREE.Vector3(1, 1, 1)));
  return g;
}

/** Acumula geometría estática y la funde en una sola malla. */
export class Lote {
  private g: THREE.BufferGeometry[] = [];
  add(g: THREE.BufferGeometry, m?: THREE.Matrix4) {
    const n = g.index ? g.toNonIndexed() : g.clone();
    for (const k of Object.keys(n.attributes)) if (!["position", "normal", "uv"].includes(k)) n.deleteAttribute(k);
    if (!n.attributes.uv) n.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(n.attributes.position.count * 2), 2));
    if (m) n.applyMatrix4(m);
    this.g.push(n);
    return this;
  }
  caja(w: number, h: number, d: number, x: number, y: number, z: number, ry = 0, rx = 0, rz = 0) {
    return this.add(new THREE.BoxGeometry(w, h, d), new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
  }
  cil(r0: number, r1: number, h: number, x: number, y: number, z: number, s = 10) {
    return this.add(new THREE.CylinderGeometry(r0, r1, h, s), new THREE.Matrix4().makeTranslation(x, y, z));
  }
  get vacio() { return !this.g.length; }
  geo() { const r = mergeGeometries(this.g, false)!; this.g.forEach((x) => x.dispose()); this.g = []; return r; }
  malla(m: THREE.Material, p: THREE.Object3D, sombra = true) {
    const o = malla(this.geo(), m, p);
    o.castShadow = sombra;
    return o;
  }
}

/** UV en coordenadas de mundo para que las texturas no se estiren. */
export function uvMundo(g: THREE.BufferGeometry, escala: number) {
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    if (ay >= ax && ay >= az) uv.setXY(i, p.getX(i) / escala, p.getZ(i) / escala);
    else if (ax >= az) uv.setXY(i, p.getZ(i) / escala, p.getY(i) / escala);
    else uv.setXY(i, p.getX(i) / escala, p.getY(i) / escala);
  }
  return g;
}
