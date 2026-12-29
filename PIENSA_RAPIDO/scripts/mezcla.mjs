// Mezcla la voz y los efectos en una sola pista alineada con la línea de tiempo.
import { execFileSync } from "node:child_process";
import path from "node:path";
import fs from "node:fs";
import crypto from "node:crypto";
import { cargarTiempo, ROOT } from "./tiempo.mjs";

const SR = 44100;
const FF = process.env.FFMPEG || "ffmpeg";
const ep = process.argv.find((a) => /^ep\d+$/.test(a)) || "ep01";
const out = path.join(ROOT, "public", ep, "mezcla.mp3");
const firma = path.join(ROOT, "src/episodios", ep, "mezcla.json");

const { mezcla } = await cargarTiempo(ep);
const M = mezcla();
const hash = crypto.createHash("sha1").update(JSON.stringify(M));
for (const s of new Set(M.pistas.map((p) => p.src))) hash.update(fs.readFileSync(path.join(ROOT, "public", s)));
const h = hash.digest("hex");
if (process.argv.includes("--si-hace-falta") && fs.existsSync(out) && fs.existsSync(firma) && JSON.parse(fs.readFileSync(firma, "utf8")).hash === h) process.exit(0);

const cache = new Map();
const leer = (src) => {
  if (!cache.has(src)) {
    const b = execFileSync(FF, ["-v", "error", "-i", path.join(ROOT, "public", src), "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 28 });
    cache.set(src, new Float32Array(b.buffer, b.byteOffset, b.byteLength / 4));
  }
  return cache.get(src);
};
const N = Math.ceil(M.dur * SR);
const bus = { voz: new Float32Array(N), fondo: new Float32Array(N), solo: new Float32Array(N) };
for (const p of M.pistas) {
  const x = leer(p.src), dst = bus[p.bus], i0 = Math.round(p.inicio * SR);
  const n = Math.min(Math.round(p.dur * SR), N - i0, p.loop ? Infinity : x.length);
  const fi = p.fadeIn * SR, fo = p.fadeOut * SR;
  for (let i = 0; i < n; i++) {
    let g = p.vol;
    if (fi && i < fi) g *= i / fi;
    if (fo && n - i < fo) g *= (n - i) / fo;
    dst[i0 + i] += x[i % x.length] * g;
  }
}
// la voz baja automáticamente el fondo
let duck = 0, sil = 1;
const atk = 1 - Math.exp(-1 / (0.03 * SR)), rel = 1 - Math.exp(-1 / (0.3 * SR)), sm = 1 - Math.exp(-1 / (0.01 * SR));
const L = new Float32Array(N * 2);
for (let i = 0; i < N; i++) {
  const v = Math.abs(bus.voz[i]);
  duck += (v - duck) * (v > duck ? atk : rel);
  const t = i / SR;
  let objetivo = 1;
  for (const s of M.silencios) if (t >= s.a && t < s.b) objetivo = s.k;
  sil += (objetivo - sil) * sm;
  const k = 1 - 0.55 * Math.min(1, duck * 8);
  const fondo = bus.fondo[i] * sil * k + bus.solo[i] * (1 - 0.3 * Math.min(1, duck * 8));
  const y = bus.voz[i] * 1.0 + fondo * 0.8;
  // limitador suave
  const o = 0.95 * Math.tanh(y / 0.95);
  L[2 * i] = o; L[2 * i + 1] = o;
}
execFileSync(FF, ["-y", "-v", "error", "-f", "f32le", "-ar", String(SR), "-ac", "2", "-i", "pipe:0", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", String(SR), "-b:a", "192k", out], { input: Buffer.from(L.buffer), maxBuffer: 1 << 26 });
fs.writeFileSync(firma, JSON.stringify({ hash: h, dur: M.dur }));
console.log(`Mezcla lista: public/${ep}/mezcla.mp3 (${M.dur.toFixed(2)} s)`);
if (M.dur >= 59) console.warn("Aviso: el episodio dura 59 s o más. Acorta las frases o reduce los huecos en config.ts.");
