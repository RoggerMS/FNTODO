import * as THREE from "three";
import { azar, clamp, ruido, V } from "../motor/mate";
import { arena, roca, solido, suavePunto } from "../motor/texturas";
import { cajaR, cono, elipsoide, Lote, malla, torno, uvMundo } from "../motor/geo";

const h2 = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function n2(x: number, y: number) {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (h2(i, j) * (1 - a) + h2(i + 1, j) * a) * (1 - b) + (h2(i, j + 1) * (1 - a) + h2(i + 1, j + 1) * a) * b;
}
const f2 = (x: number, y: number, o = 4) => { let s = 0, a = 0.5, t = 0; for (let i = 0; i < o; i++) { s += n2(x, y) * a; t += a; x = x * 2.03 + 17; y = y * 1.97 + 3; a *= 0.5; } return s / t; };

export const caminoX = (z: number) => Math.sin(z * 0.004) * 60 + (z > 0 ? 0 : z * -0.3) + 40;
export const CARRETERA_Z = -900;

export function alturaDesierto(x: number, z: number) {
  const d = Math.hypot(x, z);
  let h = (f2(x * 0.0025, z * 0.0025) - 0.5) * 50;
  h += Math.pow(Math.abs(Math.sin(x * 0.012 + f2(x * 0.004, z * 0.004) * 6)), 2) * 6 * clamp(d / 200);
  h += (f2(x * 0.05, z * 0.05, 2) - 0.5) * 1.2;
  // montañas lejanas
  const m = clamp((d - 1800) / 2500);
  h += m * (f2(x * 0.0012 + 9, z * 0.0012, 5) * 700 + Math.abs(ruido(Math.atan2(z, x) * 9, 3)) * 150);
  // zona plana alrededor de la torre, el camino y la carretera
  const plano = clamp((d - 60) / 200);
  const cam = clamp(Math.abs(x - caminoX(z)) / 25);
  const car = clamp(Math.abs(z - CARRETERA_Z) / 60);
  const k = d < 1500 ? Math.min(plano, 0.15 + cam, 0.1 + car) : plano;
  return h * k;
}

export class Desierto {
  raiz = new THREE.Group();
  luces: THREE.Sprite[] = [];
  constructor() {
    const R = this.raiz, r = azar(101);
    // terreno radial: más densidad cerca de la torre
    const anillos = 160, seg = 256, pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [];
    const c1 = new THREE.Color("#e2b07a"), c2 = new THREE.Color("#b9703f"), c3 = new THREE.Color("#7d4a3a"), cc = new THREE.Color();
    for (let i = 0; i <= anillos; i++) {
      const rad = i === 0 ? 0 : 2 * Math.pow(1.054, i) * (i < 20 ? 1 : 1);
      for (let s = 0; s <= seg; s++) {
        const a = (s / seg) * Math.PI * 2, x = Math.cos(a) * rad, z = Math.sin(a) * rad, y = alturaDesierto(x, z);
        pos.push(x, y, z); uv.push(x / 12, z / 12);
        const n = f2(x * 0.008 + 4, z * 0.008);
        cc.copy(c1).lerp(c2, clamp((n - 0.35) * 2.5)).lerp(c3, clamp((y - 40) / 250));
        col.push(cc.r, cc.g, cc.b);
      }
    }
    for (let i = 0; i < anillos; i++) for (let s = 0; s < seg; s++) { const a = i * (seg + 1) + s, b = a + seg + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    const A = arena();
    const suelo = malla(g, new THREE.MeshStandardMaterial({ vertexColors: true, map: A.map, bumpMap: A.bump, bumpScale: 1.5, roughness: 1 }), R);
    suelo.castShadow = false;

    // camino de tierra y carretera
    const cinta = (pts: THREE.Vector3[], w: number, m: THREE.Material) => {
      const p: number[] = [], ix: number[] = [];
      pts.forEach((q, i) => {
        const n = pts[Math.min(i + 1, pts.length - 1)].clone().sub(pts[Math.max(i - 1, 0)]).setY(0).normalize();
        const o = V(-n.z, 0, n.x).multiplyScalar(w / 2);
        for (const s of [-1, 1]) { const e = q.clone().addScaledVector(o, s); p.push(e.x, alturaDesierto(e.x, e.z) + 0.3, e.z); }
        if (i) { const a = (i - 1) * 2; ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
      });
      const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); gg.setIndex(ix); gg.computeVertexNormals();
      const mm = malla(gg, m, R); mm.castShadow = false; (m as THREE.Material).side = THREE.DoubleSide;
    };
    const cam: THREE.Vector3[] = []; for (let z = -900; z < 2400; z += 10) cam.push(V(caminoX(z), 0, z));
    cinta(cam, 7, solido("#8f5f3e", 1).clone());
    // ramal hacia la torre
    const ram: THREE.Vector3[] = []; for (let i = 0; i <= 10; i++) ram.push(V(lerp2(caminoX(30), 15, i / 10), 0, 30 + Math.sin(i / 10 * 3) * 6));
    cinta(ram, 4, solido("#9d6c45", 1).clone());
    const car: THREE.Vector3[] = []; for (let x = -3500; x <= 3500; x += 20) car.push(V(x, 0, CARRETERA_Z));
    cinta(car, 12, solido("#3b3836", 0.9).clone());
    const linea = new Lote();
    for (let x = -2500; x < 2500; x += 12) linea.caja(5, 0.1, 0.4, x, alturaDesierto(x, CARRETERA_Z) + 0.5, CARRETERA_Z);
    linea.malla(solido("#e8c860", 0.8), R, false);
    const postes = new Lote();
    for (let x = -2400; x < 2400; x += 50) { const y = alturaDesierto(x, CARRETERA_Z + 14); postes.cil(0.15, 0.2, 10, x, y + 5, CARRETERA_Z + 14, 6); postes.caja(0.3, 0.3, 3, x, y + 9.5, CARRETERA_Z + 14); }
    postes.malla(solido("#5a4632", 0.9), R);

    // rocas instanciadas
    const rg = new THREE.IcosahedronGeometry(1, 2), rp = rg.attributes.position, q = V();
    for (let i = 0; i < rp.count; i++) { q.fromBufferAttribute(rp, i); const k = 0.75 + f2(q.x * 2 + 5, q.y * 2 + q.z * 3) * 0.6; q.multiplyScalar(k); q.y *= 0.7; rp.setXYZ(i, q.x, q.y, q.z); }
    rg.computeVertexNormals();
    const rocas = new THREE.InstancedMesh(rg, roca(), 260), M4 = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion();
    const grupos = Array.from({ length: 26 }, () => { const d = 40 + Math.pow(r(), 1.4) * 1500, a = r() * Math.PI * 2; return [Math.cos(a) * d, Math.sin(a) * d, d]; });
    for (let i = 0; i < 260; i++) {
      const [gx, gz, d] = grupos[i % 26], spread = d < 150 ? 12 : 40, x = gx + (r() - 0.5) * spread, z = gz + (r() - 0.5) * spread;
      const s = d < 150 ? 0.4 + r() * 1.8 : 0.8 + Math.pow(r(), 2.5) * 9;
      M4.compose(V(x, alturaDesierto(x, z) + s * 0.2, z), Q.setFromEuler(E.set(r() * 0.3, r() * 6, r() * 0.3)), V(s * (0.8 + r() * 0.8), s, s * (0.8 + r() * 0.6)));
      rocas.setMatrixAt(i, M4);
    }
    rocas.castShadow = rocas.receiveShadow = true; R.add(rocas);
    // mesetas
    const ms = new Lote();
    for (let i = 0; i < 9; i++) {
      const a = r() * Math.PI * 2, d = 700 + r() * 1200, x = Math.cos(a) * d, z = Math.sin(a) * d, h = 40 + r() * 90, rr = 40 + r() * 80;
      ms.add(torno([[h, rr * 0.75, rr * 0.6], [h * 0.95, rr * 0.85, rr * 0.7], [h * 0.4, rr, rr * 0.8], [-5, rr * 1.6, rr * 1.3]], 12, 2), new THREE.Matrix4().makeRotationY(r() * 3).setPosition(x, alturaDesierto(x, z), z));
      ms.cil(rr * 0.7, rr * 0.75, 2, x, alturaDesierto(x, z) + h, z, 12);
    }
    const mesas = malla(uvMundo(ms.geo(), 30), roca(), R); mesas.castShadow = false;
    // vegetación
    const cactus = new Lote();
    cactus.add(new THREE.CapsuleGeometry(0.25, 3, 4, 8), new THREE.Matrix4().makeTranslation(0, 1.6, 0));
    cactus.add(cono([V(0, 1.4, 0), V(0.7, 1.5, 0), V(0.8, 2.6, 0)], 0.17, 0.14, 6, 6));
    cactus.add(cono([V(0, 1.9, 0), V(-0.6, 2, 0), V(-0.65, 2.9, 0)], 0.15, 0.13, 6, 6));
    const arb = new Lote();
    for (let k = 0; k < 6; k++) arb.add(elipsoide(0.5, 0.35, 0.5, undefined, 6), new THREE.Matrix4().makeTranslation(Math.cos(k) * 0.4, 0.3 + (k % 2) * 0.2, Math.sin(k) * 0.4));
    const inst = (geo: THREE.BufferGeometry, m: THREE.Material, n: number, smin: number, smax: number, dmax: number) => {
      const im = new THREE.InstancedMesh(geo, m, n);
      for (let i = 0; i < n; i++) { const d = 30 + Math.pow(r(), 2) * dmax, a = r() * Math.PI * 2, x = Math.cos(a) * d, z = Math.sin(a) * d, s = smin + r() * (smax - smin); M4.compose(V(x, alturaDesierto(x, z) - 0.1, z), Q.setFromEuler(E.set(0, r() * 6, 0)), V(s, s, s)); im.setMatrixAt(i, M4); }
      im.castShadow = true; im.receiveShadow = true; R.add(im);
    };
    inst(cactus.geo(), solido("#4f6b3a", 0.9), 160, 0.7, 1.5, 700);
    inst(arb.geo(), new THREE.MeshStandardMaterial({ color: "#7a7444", roughness: 1, flatShading: true }), 900, 0.6, 2.2, 1200);

    // elementos de escala junto a la base
    this.coche(V(14, 0, 26), 0.6);
    this.coche(V(-120, 0, CARRETERA_Z), Math.PI / 2, "#d8d8d8");
    this.caseta(V(-16, 0, 10));
    // recinto vallado en la base para dar escala
    const valla = new Lote();
    for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; valla.caja(0.2, 2.2, 0.2, Math.cos(a) * 34, 1.1, Math.sin(a) * 34); const b = ((i + 1) / 40) * Math.PI * 2; valla.caja(5.4, 0.1, 0.1, Math.cos((a + b) / 2) * 34, 1.8, Math.sin((a + b) / 2) * 34, -(a + b) / 2 + Math.PI / 2); }
    valla.malla(solido("#55504a", 0.7, 0.4), R);
    const losa = malla(new THREE.CircleGeometry(30, 48), solido("#8d7a66", 1), R, 0, 0.05, 0); losa.rotation.x = -Math.PI / 2; losa.castShadow = false;
    this.coche(V(-20, 0, -18), 1.2, "#3d5f7a");
    // estación de servicio abandonada y luces a lo largo del camino: referencia de escala
    this.caseta(V(caminoX(160) + 22, 0, 160), 3);
    this.coche(V(caminoX(150) + 10, 0, 150), 0.2, "#c8a040");
    this.coche(V(caminoX(175) + 8, 0, 175), -0.3, "#5d7d4a");
    this.coche(V(caminoX(-140), 0, -140), 0.1, "#dddddd");
    const faros: [number, number][] = [[-16, 13], [20, 30], [-24, -20]];
    for (let z = -500; z <= 600; z += 70) faros.push([caminoX(z) + 6, z]);
    faros.push([caminoX(160) + 14, 160], [caminoX(160) + 30, 170]);
    const farolas = new Lote();
    for (const [x, z] of faros) farolas.cil(0.12, 0.18, 6, x, alturaDesierto(x, z) + 3, z, 6);
    farolas.malla(solido("#4a4a48", 0.7, 0.3), R);
    for (const [x, z] of faros) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: suavePunto(), color: new THREE.Color(3, 1.8, 0.8), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
      sp.scale.setScalar(10); sp.position.set(x, alturaDesierto(x, z) + 6, z); R.add(sp); this.luces.push(sp);
    }
  }

  private mats?: { m: THREE.MeshStandardMaterial; c: THREE.Color }[];
  /** Ajusta el tono del terreno con la hora del día. */
  tono(color: THREE.ColorRepresentation, k: number) {
    if (!this.mats) {
      const set = new Map<THREE.MeshStandardMaterial, THREE.Color>();
      const copia = new Map<THREE.MeshStandardMaterial, THREE.MeshStandardMaterial>();
      this.raiz.traverse((o) => { const me = o as THREE.Mesh, mm = me.material as THREE.MeshStandardMaterial; if (!mm?.color || !(me as THREE.Mesh).isMesh) return; let n = copia.get(mm); if (!n) { n = mm.clone(); copia.set(mm, n); set.set(n, n.color.clone()); } me.material = n; });
      this.mats = [...set].map(([m, c]) => ({ m, c }));
    }
    const t = new THREE.Color(1, 1, 1).lerp(new THREE.Color(color), k);
    for (const { m, c } of this.mats) m.color.copy(c).multiply(t);
  }

  coche(p: THREE.Vector3, ry: number, color = "#b8322a") {
    const g = new THREE.Group(); g.position.set(p.x, alturaDesierto(p.x, p.z), p.z); g.rotation.y = ry; this.raiz.add(g);
    const cu = new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.4 });
    malla(cajaR(1.9, 0.8, 4.4, 0.25), cu, g, 0, 0.75, 0);
    malla(cajaR(1.7, 0.65, 2.3, 0.25), solido("#1c2630", 0.1, 0.6), g, 0, 1.4, -0.2);
    malla(cajaR(1.65, 0.1, 2.0, 0.05), cu, g, 0, 1.74, -0.2);
    for (const x of [-0.9, 0.9]) for (const z of [-1.4, 1.4]) { const w = malla(new THREE.CylinderGeometry(0.38, 0.38, 0.3, 14), solido("#151515", 0.9), g, x, 0.38, z); w.rotation.z = Math.PI / 2; }
  }
  caseta(p: THREE.Vector3, s = 1) {
    const g = new THREE.Group(); g.position.set(p.x, alturaDesierto(p.x, p.z) - 0.3, p.z); g.scale.setScalar(s); g.rotation.y = 0.3; this.raiz.add(g);
    malla(new THREE.BoxGeometry(8, 3.5, 5), solido("#b9ab94", 0.95), g, 0, 1.75, 0);
    malla(new THREE.BoxGeometry(8.6, 0.3, 5.6), solido("#6b4a3a", 0.7, 0.4), g, 0, 3.6, 0);
    malla(new THREE.BoxGeometry(1.1, 2.2, 0.1), solido("#4a3020", 0.8), g, 1.5, 1.1, 2.52);
    malla(new THREE.BoxGeometry(1.4, 0.9, 0.1), solido("#20262a", 0.2), g, -1.8, 1.9, 2.52);
    for (let i = 0; i < 4; i++) malla(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 12), solido("#3c5a7a", 0.6, 0.3), g, 4.6 + (i % 2) * 0.7, 0.45, -1 + Math.floor(i / 2) * 0.7);
  }
}
const lerp2 = (a: number, b: number, t: number) => a + (b - a) * t;
