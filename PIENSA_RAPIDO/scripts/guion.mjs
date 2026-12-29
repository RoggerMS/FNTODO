// Escribe el guion técnico con los tiempos reales de la línea de tiempo.
import fs from "node:fs";
import path from "node:path";
import { cargarTiempo, carpetaEntrega, ROOT } from "./tiempo.mjs";

const ep = process.argv[2] || "ep01";
const out = path.join(carpetaEntrega(ep), "Guion_tecnico.md");
const { LINEA, mezcla } = await cargarTiempo(ep);
const G = JSON.parse(fs.readFileSync(path.join(ROOT, "src/episodios", ep, "guion-tecnico.json"), "utf8"));
const M = mezcla();
const f2 = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(2).padStart(5, "0")}`;
const aReal = (e, d) => {
  const a = e.anclas;
  for (let i = 1; i < a.length; i++) if (d <= a[i][1]) { const [x0, y0] = a[i - 1], [x1, y1] = a[i]; return e.inicio + x0 + ((d - y0) / Math.max(1e-6, y1 - y0)) * (x1 - x0); }
  return e.fin;
};

const comando = ep === "ep01" ? "npm run guion" : `npm run guion -- ${ep}`;
const o = [`# ${G.titulo}`, "", `Duración total: **${LINEA.dur.toFixed(2)} s** · Vertical 1080 × 1920 · 30 FPS (60 opcional al exportar).`, "",
  "Los tiempos se calculan a partir de la voz actual. Si sustituyes la narración, vuelve a generar este documento con `" + comando + "`.", ""];
for (const n of G.notas) o.push(`- ${n}`);
o.push("", "| Escena | Inicio | Fin |", "| --- | --- | --- |");
for (const e of LINEA.escenas) o.push(`| ${e.n}. ${e.titulo} | ${f2(e.inicio)} | ${f2(e.fin)} |`);

for (const e of LINEA.escenas) {
  const g = G.escenas.find((x) => x.n === e.n);
  o.push("", `## Escena ${e.n} — ${e.titulo} (${f2(e.inicio)} – ${f2(e.fin)})`, "", g.descripcion, "", "**Narración y diálogos**", "");
  for (const f of LINEA.frases.filter((x) => x.escena === e.n)) o.push(`- \`${f2(f.inicio)}–${f2(f.fin)}\` **${f.voz === "narrador" ? "Narrador" : "Compañero"}** (${f.id}): «${f.texto}»`);
  o.push("", "| Tiempo | Cámara | Acción |", "| --- | --- | --- |");
  for (const p of g.planos) o.push(`| ${f2(aReal(e, p.a))}–${f2(aReal(e, p.b))} | ${p.camara} | ${p.accion} |`);
  const grupos = new Map();
  for (const p of M.pistas) if (!p.voz && p.inicio >= e.inicio - 1e-6 && p.inicio < e.fin - 1e-6) {
    const k = path.basename(p.src, ".mp3");
    grupos.set(k, [...(grupos.get(k) ?? []), f2(p.inicio)]);
  }
  o.push("", "**Efectos de sonido**", "");
  for (const [k, ts] of grupos) o.push(`- ${k}: ${ts.length > 4 ? `${ts.length} veces entre ${ts[0]} y ${ts[ts.length - 1]}` : ts.join(", ")}`);
  for (const s of M.silencios) if (s.a >= e.inicio && s.a < e.fin) o.push(`- silencio del ambiente: ${f2(s.a)}–${f2(s.b)}`);
  o.push("", `**Transición:** ${g.transicion}`);
}
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, o.join("\n") + "\n");
console.log(`Creado ${path.relative(ROOT, out)}`);
