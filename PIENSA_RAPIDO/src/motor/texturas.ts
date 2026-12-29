import * as THREE from "three";
import { azar } from "./mate";

type Ctx = CanvasRenderingContext2D;
export function lienzo(w: number, h: number, f: (c: Ctx, w: number, h: number) => void) {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const c = cv.getContext("2d")!; f(c, w, h);
  return cv;
}
export function tex(cv: HTMLCanvasElement, srgb = true, rep = 1) {
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep);
  t.anisotropy = 4;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Ruido de valor periódico. */
function campo(n: number, celdas: number, r: () => number) {
  const g = Array.from({ length: celdas * celdas }, r);
  const out = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const fx = (x / n) * celdas, fy = (y / n) * celdas, ix = Math.floor(fx), iy = Math.floor(fy);
    let u = fx - ix, v = fy - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    const a = g[iy * celdas + ix], b = g[iy * celdas + ((ix + 1) % celdas)], c = g[((iy + 1) % celdas) * celdas + ix], d = g[((iy + 1) % celdas) * celdas + ((ix + 1) % celdas)];
    out[y * n + x] = (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v;
  }
  return out;
}
export function fbm2(n: number, s: number, base = 4, oct = 5) {
  const r = azar(s), o = new Float32Array(n * n); let amp = 0.5, tot = 0;
  for (let k = 0; k < oct; k++) { const c = campo(n, base << k, r); for (let i = 0; i < o.length; i++) o[i] += c[i] * amp; tot += amp; amp *= 0.5; }
  for (let i = 0; i < o.length; i++) o[i] /= tot;
  return o;
}
function pixeles(n: number, f: (i: number, x: number, y: number) => [number, number, number]) {
  return lienzo(n, n, (c) => {
    const im = c.createImageData(n, n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y * n + x, [r, g, b] = f(i, x, y);
      im.data[i * 4] = r; im.data[i * 4 + 1] = g; im.data[i * 4 + 2] = b; im.data[i * 4 + 3] = 255;
    }
    c.putImageData(im, 0, 0);
  });
}
const ss = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mixc = (a: number[], b: number[], t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] as [number, number, number];

const cache = new Map<string, unknown>();
const memo = <T,>(k: string, f: () => T): T => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k) as T; };

export const metal = (pintura: number[], oxido = 0.55, s = 1) => memo(`metal${pintura}${oxido}${s}`, () => {
  const n = 512, a = fbm2(n, s, 4, 6), b = fbm2(n, s + 9, 8, 5), c = fbm2(n, s + 3, 32, 3);
  const m = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x; const streak = b[((y >> 3) * 8 % n) * n + x] * 0.35;
    m[i] = ss(1 - oxido - 0.08, 1 - oxido + 0.06, a[i] * 0.8 + streak + (c[i] - 0.5) * 0.3);
  }
  const col = pixeles(n, (i) => {
    const rust = mixc([92, 44, 24], [170, 92, 48], c[i] * 0.8 + b[i] * 0.2);
    const paint = pintura.map((v) => v * (0.78 + b[i] * 0.35));
    return mixc(paint, rust, m[i]);
  });
  const rough = pixeles(n, (i) => { const v = 140 + m[i] * 100 + c[i] * 15; return [v, v, v]; });
  const bump = pixeles(n, (i) => { const v = 100 + c[i] * 90 + m[i] * 50; return [v, v, v]; });
  const metalness = pixeles(n, (i) => { const v = 90 * (1 - m[i]); return [v, v, v]; });
  return new THREE.MeshStandardMaterial({ map: tex(col), roughnessMap: tex(rough, false), metalnessMap: tex(metalness, false), roughness: 1, metalness: 1, bumpMap: tex(bump, false), bumpScale: 1.2 });
});

export const chapa = () => memo("chapa", () => {
  const n = 256, a = fbm2(n, 21, 4, 5), r = azar(4);
  const bumpC = lienzo(n, n, (c) => {
    c.fillStyle = "#555"; c.fillRect(0, 0, n, n);
    c.fillStyle = "#ccc";
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      c.save(); c.translate(x * 32 + 16, y * 32 + 16); c.rotate((x + y) % 2 ? 0.78 : -0.78);
      c.beginPath(); c.ellipse(0, 0, 11, 3.5, 0, 0, 7); c.fill(); c.restore();
    }
  });
  const col = pixeles(n, (i) => mixc([104, 100, 98], [112, 72, 50], ss(0.5, 0.72, a[i])));
  const c2 = col.getContext("2d")!; c2.globalAlpha = 0.06; c2.drawImage(bumpC, 0, 0); c2.globalAlpha = 0.5;
  for (let i = 0; i < 40; i++) { c2.strokeStyle = r() > 0.5 ? "#222" : "#ccc"; c2.beginPath(); const x = r() * n, y = r() * n; c2.moveTo(x, y); c2.lineTo(x + r() * 40 - 20, y + r() * 10); c2.stroke(); }
  return new THREE.MeshStandardMaterial({ map: tex(col), bumpMap: tex(bumpC, false), bumpScale: 0.6, roughness: 0.8, metalness: 0.3 });
});

export const rejilla = () => memo("rejilla", () => {
  const cv = lienzo(128, 128, (c) => {
    c.clearRect(0, 0, 128, 128); c.fillStyle = "#6b5040";
    for (let i = 0; i < 8; i++) c.fillRect(i * 16, 0, 5, 128);
    for (let i = 0; i < 2; i++) c.fillRect(0, i * 64, 128, 4);
  });
  return new THREE.MeshStandardMaterial({ map: tex(cv), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6, metalness: 0.5 });
});

export const arena = () => memo("arena", () => {
  const n = 512, a = fbm2(n, 31, 4, 6), b = fbm2(n, 32, 64, 2);
  const rip = (x: number, y: number, i: number) => Math.sin(((x / n) * 18 + a[i] * 3) * Math.PI * 2) * 0.5 + 0.5;
  const col = pixeles(n, (i, x, y) => { const v = 0.82 + 0.18 * a[i] + (b[i] - 0.5) * 0.12 + (rip(x, y, i) - 0.5) * 0.06; return [235 * v, 215 * v, 190 * v]; });
  const bump = pixeles(n, (i, x, y) => { const v = rip(x, y, i) * 140 + b[i] * 100; return [v, v, v]; });
  return { map: tex(col, true), bump: tex(bump, false) };
});

export const roca = () => memo("roca", () => {
  const n = 256, a = fbm2(n, 41, 4, 6);
  const col = pixeles(n, (i, x, y) => mixc([130, 80, 58], [190, 128, 92], a[i] * 0.7 + 0.3 * (0.5 + 0.5 * Math.sin(y / 7 + a[i] * 8))));
  const bump = pixeles(n, (i) => { const v = a[i] * 255; return [v, v, v]; });
  return new THREE.MeshStandardMaterial({ map: tex(col), bumpMap: tex(bump, false), bumpScale: 3, roughness: 0.95, flatShading: true });
});

export const tela = (color: string, s = 1, roughness = 0.85) => memo(`tela${color}`, () => {
  const tejido = memo("tejido", () => {
    const n = 128, a = fbm2(n, 51, 8, 4);
    return tex(pixeles(n, (i, x, y) => { const v = 110 + ((x + y) % 4 < 2 ? 30 : 0) + a[i] * 90; return [v, v, v]; }), false, s * 6);
  });
  const manchas = memo("manchas", () => { const n = 128, a = fbm2(n, 52, 4, 4); return tex(pixeles(n, (i) => { const v = 205 + a[i] * 50; return [v, v, v]; }), true, 2); });
  return new THREE.MeshStandardMaterial({ color, map: manchas, bumpMap: tejido, bumpScale: 0.35, roughness, metalness: 0 });
});

export const piel = (color: string) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, sheen: 0.25, sheenColor: new THREE.Color("#ffb59a"), sheenRoughness: 0.5, clearcoat: 0.05 });

export const solido = (color: string, roughness = 0.6, metalness = 0) => memo(`s${color}${roughness}${metalness}`, () => new THREE.MeshStandardMaterial({ color, roughness, metalness }));

export const suavePunto = () => memo("punto", () => {
  const t = new THREE.CanvasTexture(lienzo(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.4, "rgba(255,255,255,.45)"); g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  }));
  return t;
});

export const nube = () => memo("nube", () => {
  const r = azar(77);
  const t = new THREE.CanvasTexture(lienzo(512, 256, (c) => {
    for (let i = 0; i < 70; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r());
      const x = 256 + Math.cos(a) * 170 * d, y = 140 + Math.sin(a) * 50 * d - (1 - d) * 30, rad = 30 + r() * 55 * (1.2 - d * 0.6);
      const g = c.createRadialGradient(x, y - rad * 0.3, 0, x, y, rad);
      const l = 255 - Math.max(0, (y - 110)) * 1.2;
      g.addColorStop(0, `rgba(${l},${l},${l},0.35)`); g.addColorStop(1, `rgba(${l},${l},${l},0)`);
      c.fillStyle = g; c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    c.globalCompositeOperation = "destination-in";
    c.save(); c.translate(256, 128); c.scale(2, 1);
    const m = c.createRadialGradient(0, 0, 60, 0, 0, 128); m.addColorStop(0, "#000"); m.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = m; c.fillRect(-128, -128, 256, 256); c.restore();
  }));
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
});
