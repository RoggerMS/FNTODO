import * as THREE from "three";
import { elipsoide, malla, cono } from "../motor/geo";
import { clamp, V } from "../motor/mate";
import type { Expresion } from "./expresiones";

/** Forma de la cabeza en un espacio unitario escalado. */
export const CAB = { x: 0.108, y: 0.128, z: 0.114 };
export function formaCabeza(p: THREE.Vector3) {
  const y = p.y;
  if (y < 0) { const k = -y; p.x *= 1 - 0.28 * k * k; if (p.z < 0) p.z *= 1 - 0.35 * k; else p.z *= 1 - 0.05 * k; }
  if (y < -0.55 && p.z > 0) p.z += 0.05 * (1 - Math.abs(p.x));
  if (p.z < 0 && y > -0.3) p.z *= 1.06;
  // mejillas
  const m = Math.exp(-((y + 0.25) ** 2) / 0.06) * Math.exp(-((Math.abs(p.x) - 0.6) ** 2) / 0.1);
  if (p.z > 0) { p.x *= 1 + 0.05 * m; p.z *= 1 + 0.04 * m; }
  // frente algo plana
  if (p.z > 0.6 && y > -0.4 && y < 0.5) p.z = 0.6 + (p.z - 0.6) * 0.8;
  if (y > 0.6) p.y = 0.6 + (y - 0.6) * 0.9;
  return p;
}
export function superficie(x: number, y: number) {
  // z de la cara frontal en coordenadas de cabeza
  let lo = 0, hi = Math.PI / 2;
  const ang = Math.atan2(y / CAB.y, 1);
  const f = (t: number) => formaCabeza(V(Math.sin(t) * Math.cos(ang), Math.sin(ang), Math.cos(t) * Math.cos(ang))).multiply(V(CAB.x, CAB.y, CAB.z));
  const s = Math.sign(x) || 1;
  for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (Math.abs(f(m * s).x) < Math.abs(x)) lo = m; else hi = m; }
  return f(lo * s).z;
}

export class Rostro {
  ojos: THREE.Group[] = [];
  pupilas: THREE.Group[] = [];
  parpSup: THREE.Mesh[] = [];
  parpInf: THREE.Mesh[] = [];
  cejas: THREE.Group[] = [];
  bocaG = new THREE.Group();
  bocaGeo: THREE.BufferGeometry;
  labio: THREE.Mesh;
  dientes: THREE.Mesh;
  constructor(cabeza: THREE.Object3D, piel: THREE.Material, colorOjo: string, colorCeja: string) {
    const blanco = new THREE.MeshStandardMaterial({ color: "#fbf8f2", roughness: 0.15 });
    const iris = new THREE.MeshStandardMaterial({ color: colorOjo, roughness: 0.2 });
    const negro = new THREE.MeshStandardMaterial({ color: "#0b0808", roughness: 0.1 });
    const brillo = new THREE.MeshBasicMaterial({ color: "#ffffff" });
    const r = 0.0255;
    for (const s of [-1, 1]) {
      const x = 0.043 * s, y = 0.012;
      const g = new THREE.Group(); g.position.set(x, y, superficie(x, y) - r * 0.55); g.rotation.y = 0.18 * s; cabeza.add(g);
      const ojo = malla(new THREE.SphereGeometry(r, 20, 14), blanco, g); ojo.scale.set(1, 1.12, 0.8); ojo.castShadow = false;
      const pu = new THREE.Group(); g.add(pu);
      const ir = malla(new THREE.SphereGeometry(r * 0.52, 16, 10), iris, pu, 0, 0, r * 0.76); ir.scale.set(1, 1.12, 0.25);
      const pp = malla(new THREE.SphereGeometry(r * 0.27, 12, 8), negro, pu, 0, 0, r * 0.84); pp.scale.set(1, 1.12, 0.25); pp.name = "p";
      const br = malla(new THREE.SphereGeometry(r * 0.1, 8, 6), brillo, pu, r * 0.17, r * 0.22, r * 0.9);
      [ir, pp, br].forEach((o) => { o.castShadow = false; o.receiveShadow = false; });
      const sup = malla(new THREE.SphereGeometry(r * 1.1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), piel, g); sup.scale.set(1, 1.12, 0.9);
      const inf = malla(new THREE.SphereGeometry(r * 1.08, 20, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), piel, g); inf.scale.set(1, 1.12, 0.88);
      // pestaña superior
      const pest = malla(new THREE.TorusGeometry(r * 1.08, 0.0018, 4, 16, Math.PI), negro, sup); pest.rotation.x = Math.PI / 2;
      this.ojos.push(g); this.pupilas.push(pu); this.parpSup.push(sup); this.parpInf.push(inf);
      const cg = new THREE.Group(); const cy = 0.05; cg.position.set(x * 1.02, cy, superficie(x, cy) + 0.004); cabeza.add(cg);
      const ceja = cono([V(-0.019 * s, -0.002, 0.008), V(0, 0.004, 0.006), V(0.02 * s, -0.004, -0.006)], 0.0075, 0.004, 8, 6, 0.6);
      malla(ceja, new THREE.MeshStandardMaterial({ color: colorCeja, roughness: 0.6, side: THREE.DoubleSide }), cg);
      this.cejas.push(cg);
      // oreja
      const oreja = malla(elipsoide(0.012, 0.026, 0.017), piel, cabeza, s * 0.106, -0.002, -0.006); oreja.rotation.y = 0.3 * s;
    }
    // nariz
    const ny = -0.018;
    malla(elipsoide(0.014, 0.026, 0.018, (p) => { if (p.y > 0) p.x *= 1 - 0.4 * p.y; }), piel, cabeza, 0, ny, superficie(0, ny) - 0.002).rotation.x = -0.25;
    malla(elipsoide(0.016, 0.012, 0.014), piel, cabeza, 0, ny - 0.014, superficie(0, ny - 0.014) + 0.006);
    // boca deformable
    const by = -0.068;
    this.bocaG.position.set(0, by, formaCabeza(V(0, by / CAB.y, Math.sqrt(1 - (by / CAB.y) ** 2))).z * CAB.z + 0.001);
    cabeza.add(this.bocaG);
    this.bocaGeo = new THREE.BufferGeometry();
    const N = 16, pos = new Float32Array((N * 2 + 2) * 3), idx: number[] = [];
    for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
    this.bocaGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); this.bocaGeo.setIndex(idx);
    const interior = new THREE.MeshStandardMaterial({ color: "#3a1214", roughness: 0.7, side: THREE.DoubleSide });
    const b = new THREE.Mesh(this.bocaGeo, interior); b.frustumCulled = false; this.bocaG.add(b);
    this.dientes = new THREE.Mesh(new THREE.CircleGeometry(0.012, 16), new THREE.MeshStandardMaterial({ color: "#f4efe6", roughness: 0.3 }));
    this.dientes.position.z = 0.0012; this.bocaG.add(this.dientes);
    this.labio = malla(elipsoide(0.013, 0.003, 0.004), new THREE.MeshStandardMaterial({ color: "#a85a4c", roughness: 0.5 }), this.bocaG);
  }

  private zq(x: number, y: number) { const yy = (y - 0.068) / CAB.y, xx = x / CAB.x; const zz = Math.sqrt(Math.max(0.05, 1 - xx * xx - yy * yy)); return formaCabeza(V(xx, yy, zz)).z * CAB.z - this.bocaG.position.z; }

  aplicar(e: Expresion, parp: number, mx: number, my: number, habla: number) {
    const ab = clamp(e.ojos * (1 - parp), 0, 1.4);
    for (const i of [0, 1]) {
      const s = i ? 1 : -1;
      this.pupilas[i].rotation.set(-my * 0.35, mx * 0.45, 0);
      this.pupilas[i].getObjectByName("p")!.scale.set(e.pupila, e.pupila * 1.12, 0.25);
      // párpados: rotación positiva en x baja el borde delantero
      this.parpSup[i].rotation.x = 0.55 - ab * 1.05;
      this.parpInf[i].rotation.x = 0.45 * ab - Math.max(0, e.sonrisa) * 0.25 + (1 - Math.min(1, ab)) * 0.1;
      const c = this.cejas[i], cx = 0.043 * s * 1.02;
      c.position.y = 0.048 + e.cejaA * 0.008 + (s > 0 ? e.lado * 0.008 : -e.lado * 0.002);
      c.position.z = superficie(cx, c.position.y) + 0.004;
      c.rotation.z = -s * e.cejaI * 0.38;
    }
    const N = 16, pos = this.bocaGeo.attributes.position as THREE.BufferAttribute;
    const abre = clamp(e.boca + habla * 0.7, 0, 1.1);
    const w = 0.027 * e.ancho * (1 - habla * 0.15);
    for (let i = 0; i <= N; i++) {
      const u = (i / N) * 2 - 1, x = u * w;
      const base = e.sonrisa * 0.011 * (u * u - 0.35) + e.lado * 0.006 * u;
      const perfil = Math.pow(Math.max(0, 1 - u * u), 0.6);
      const h = 0.0016 * (1 - u * u * 0.6) + abre * 0.024 * perfil;
      const y0 = base + h * 0.25, y1 = base - h * 0.75;
      pos.setXYZ(i * 2, x, y0, this.zq(x, y0) + 0.002);
      pos.setXYZ(i * 2 + 1, x, y1, this.zq(x, y1) + 0.002);
    }
    pos.needsUpdate = true; this.bocaGeo.computeVertexNormals();
    this.dientes.visible = abre > 0.2;
    this.dientes.scale.set(e.ancho * 1.25, Math.min(0.35, abre * 0.4), 1);
    this.dientes.position.y = -e.sonrisa * 0.011 * 0.35 + abre * 0.024 * 0.25 - 0.012 * this.dientes.scale.y;
    this.dientes.position.z = this.zq(0, this.dientes.position.y) + 0.0032;
    const ly = -e.sonrisa * 0.011 * 0.35 - (0.0016 + abre * 0.024) * 0.75 - 0.0015;
    this.labio.position.set(0, ly, this.zq(0, ly) + 0.001);
    this.labio.scale.x = e.ancho;
  }
}
