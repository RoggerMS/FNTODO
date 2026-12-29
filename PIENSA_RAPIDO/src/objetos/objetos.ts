import * as THREE from "three";
import { cajaR, elipsoide, malla, torno } from "../motor/geo";
import { lienzo, solido, tela } from "../motor/texturas";
import { fbm1 } from "../motor/mate";

type Ctx = CanvasRenderingContext2D;
function pantalla(w: number, h: number) {
  const cv = lienzo(w, h, () => {});
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return { cv, c: cv.getContext("2d")!, t, m: new THREE.MeshBasicMaterial({ map: t, toneMapped: false }) };
}

export class Telefono {
  raiz = new THREE.Group();
  private s = pantalla(256, 520); private clave = "";
  constructor() {
    malla(cajaR(0.075, 0.155, 0.009, 0.009), solido("#16181c", 0.3, 0.5), this.raiz);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.142), this.s.m); p.position.z = 0.0048; this.raiz.add(p);
    malla(new THREE.CylinderGeometry(0.006, 0.006, 0.004, 12), solido("#000", 0.1, 0.8), this.raiz, 0.02, 0.06, -0.005).rotation.x = Math.PI / 2;
  }
  mostrar(modo: "senal" | "camara" | "apagado", t = 0) {
    const k = modo + (modo === "apagado" ? "" : Math.floor(t * 4));
    if (k === this.clave) return; this.clave = k;
    const c = this.s.c;
    if (modo === "senal") {
      const g = c.createLinearGradient(0, 0, 0, 520); g.addColorStop(0, "#1d2a44"); g.addColorStop(1, "#3a1f2a"); c.fillStyle = g; c.fillRect(0, 0, 256, 520);
      c.fillStyle = "#fff"; c.font = "bold 18px sans-serif"; c.textAlign = "left"; c.fillText("17:42", 14, 30);
      // barras de señal vacías
      for (let i = 0; i < 4; i++) { c.fillStyle = i === 0 && Math.floor(t * 4) % 6 === 0 ? "#ff5a4a" : "#555"; c.fillRect(150 + i * 10, 26 - i * 4, 7, 6 + i * 4); }
      // batería
      c.strokeStyle = "#fff"; c.lineWidth = 2; c.strokeRect(200, 14, 38, 18); c.fillStyle = "#ff3b30"; c.fillRect(203, 17, 4, 12);
      c.fillStyle = "#ff6a5a"; c.font = "bold 15px sans-serif"; c.textAlign = "right"; c.fillText("4 %", 240, 52);
      c.fillStyle = "#fff"; c.beginPath(); c.arc(128, 200, 70, 0, 7); c.fillStyle = "#ff3b30"; c.fill();
      c.strokeStyle = "#fff"; c.lineWidth = 10; c.lineCap = "round";
      for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(128, 225, 18 + i * 16, 3.9, 5.5); c.stroke(); }
      c.strokeStyle = "#ff3b30"; c.lineWidth = 18; c.beginPath(); c.moveTo(82, 155); c.lineTo(174, 245); c.stroke();
      c.strokeStyle = "#fff"; c.lineWidth = 9; c.stroke();
      c.fillStyle = "#fff"; c.textAlign = "center"; c.font = "900 32px sans-serif"; c.fillText("SIN SEÑAL", 128, 320);
      c.font = "18px sans-serif"; c.fillStyle = "#ccc"; c.fillText("Buscando red" + ".".repeat(1 + (Math.floor(t * 4) % 3)), 128, 350);
      c.fillStyle = "#2a1a1a"; c.fillRect(30, 400, 196, 60); c.fillStyle = "#ff6a5a"; c.font = "bold 20px sans-serif"; c.fillText("BATERÍA 4 %", 128, 437);
    } else if (modo === "camara") {
      const g = c.createLinearGradient(0, 0, 0, 520); g.addColorStop(0, "#5b9be0"); g.addColorStop(0.6, "#f0c48e"); g.addColorStop(1, "#b47a4a"); c.fillStyle = g; c.fillRect(0, 0, 256, 520);
      c.fillStyle = Math.floor(t * 4) % 2 ? "#ff3b30" : "#aa1a10"; c.beginPath(); c.arc(30, 34, 10, 0, 7); c.fill();
      c.fillStyle = "#fff"; c.font = "bold 22px sans-serif"; c.textAlign = "left"; c.fillText("REC", 48, 42);
      c.strokeStyle = "#fff"; c.lineWidth = 5; c.beginPath(); c.arc(128, 460, 28, 0, 7); c.stroke();
      c.fillStyle = "#ff3b30"; c.fillRect(116, 448, 24, 24);
    } else { c.fillStyle = "#050608"; c.fillRect(0, 0, 256, 520); }
    this.s.t.needsUpdate = true;
  }
}

export class CamaraAccion {
  raiz = new THREE.Group();
  led: THREE.Mesh; soporte: THREE.Mesh;
  private s = pantalla(256, 180); private clave = "";
  constructor() {
    malla(cajaR(0.065, 0.045, 0.03, 0.006), solido("#25272b", 0.4, 0.3), this.raiz);
    const lente = malla(new THREE.CylinderGeometry(0.015, 0.016, 0.01, 16), solido("#0a0c10", 0.05, 0.9), this.raiz, 0.015, 0.004, 0.018); lente.rotation.x = Math.PI / 2;
    this.led = malla(new THREE.SphereGeometry(0.004, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 0.2, 0.1) }), this.raiz, -0.018, 0.012, 0.016);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.056, 0.038), this.s.m); p.position.z = -0.0155; p.rotation.y = Math.PI; this.raiz.add(p);
    this.soporte = malla(cajaR(0.024, 0.012, 0.016, 0.003), solido("#111"), this.raiz, 0, -0.027, 0);
  }
  mostrar(t: number) {
    const k = String(Math.floor(t * 8)); if (k === this.clave) return; this.clave = k;
    const c: Ctx = this.s.c;
    c.fillStyle = "#3b414c"; c.fillRect(0, 0, 256, 180);
    c.fillStyle = "#6b7380"; for (let i = 0; i < 6; i++) c.fillRect(40 + i * 30, 20, 6, 140);
    c.fillStyle = "#e07a20"; c.fillRect(110, 60 + (Math.floor(t * 8) % 8) * 8, 22, 40);
    c.fillStyle = "#fff"; c.font = "bold 20px sans-serif"; c.fillText("▶ 16:08", 10, 26);
    c.fillStyle = "#ff3b30"; c.fillRect(10, 160, 236 * ((t % 4) / 4), 8);
    this.s.t.needsUpdate = true;
  }
}

export class Botella {
  raiz = new THREE.Group();
  agua: THREE.Mesh;
  constructor() {
    const perfil: [number, number, number][] = [[-0.1, 0, 0], [-0.098, 0.03, 0.03], [-0.09, 0.034, 0.034], [0.04, 0.034, 0.034], [0.07, 0.016, 0.016], [0.095, 0.014, 0.014]];
    const vidrio = new THREE.MeshPhysicalMaterial({ color: "#cfeaff", roughness: 0.08, metalness: 0, transparent: true, opacity: 0.22, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });
    const v = malla(torno(perfil, 20), vidrio, this.raiz); v.castShadow = false; v.renderOrder = 2;
    this.agua = malla(new THREE.CylinderGeometry(0.031, 0.031, 1, 18), new THREE.MeshStandardMaterial({ color: "#2f9df0", roughness: 0.1, emissive: "#0b3d66" }), this.raiz);
    this.agua.castShadow = false;
    malla(new THREE.CylinderGeometry(0.016, 0.016, 0.02, 16), solido("#1f6fd6", 0.4), this.raiz, 0, 0.105, 0);
    const et = malla(new THREE.CylinderGeometry(0.0345, 0.0345, 0.04, 20, 1, true), new THREE.MeshStandardMaterial({ color: "#f4f4f4", side: THREE.DoubleSide, roughness: 0.6 }), this.raiz, 0, 0.0, 0);
    et.castShadow = false;
    this.nivel(0.18);
  }
  nivel(k: number) { const h = Math.max(0.002, k * 0.13); this.agua.scale.y = h; this.agua.position.y = -0.095 + h / 2; }
}

/** Pañuelo que ondea con el viento. Se ancla en su origen. */
export class Panuelo {
  raiz = new THREE.Group();
  private tiras: THREE.Mesh[] = [];
  constructor(color = "#d6263a", public largo = 0.32) {
    const m = tela(color, 1, 0.8).clone(); m.side = THREE.DoubleSide;
    malla(elipsoide(0.025, 0.02, 0.022, undefined, 10), m, this.raiz);
    for (let i = 0; i < 2; i++) {
      const g = new THREE.PlaneGeometry(0.06, largo, 2, 12); g.translate(0, -largo / 2, 0);
      const t = malla(g, m, this.raiz); t.rotation.y = i * 0.8; t.frustumCulled = false;
      g.userData.base = Float32Array.from(g.attributes.position.array);
      this.tiras.push(t);
    }
  }
  actualizar(t: number, viento: number) {
    this.tiras.forEach((o, k) => {
      const p = o.geometry.attributes.position as THREE.BufferAttribute, b = o.geometry.userData.base as Float32Array;
      for (let i = 0; i < p.count; i++) {
        const x = b[i * 3], y = b[i * 3 + 1], u = -y / this.largo;
        const onda = Math.sin(u * 6 - t * (6 + viento * 8) + k * 2) * 0.03 * u * (0.3 + viento);
        const ang = Math.min(1.4, viento * 1.3) * Math.pow(u, 0.7) + fbm1(t * 2 + k) * 0.1;
        const dist = u * this.largo;
        p.setXYZ(i, x * (1 - u * 0.5), -Math.cos(ang) * dist + onda * 0.5, Math.sin(ang) * dist + onda);
      }
      p.needsUpdate = true; o.geometry.computeVertexNormals();
    });
  }
}

export class Brazalete {
  raiz = new THREE.Group();
  constructor(color = "#d6263a") {
    const t = malla(new THREE.CylinderGeometry(0.03, 0.03, 0.022, 16), tela(color), this.raiz); t.castShadow = false;
  }
}

export function perno() { return new THREE.CylinderGeometry(0.012, 0.012, 0.06, 6); }
