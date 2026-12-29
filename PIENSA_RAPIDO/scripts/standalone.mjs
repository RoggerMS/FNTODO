// Genera un único archivo HTML que se abre con doble clic, sin servidor.
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { carpetaEntrega, ROOT } from "./tiempo.mjs";
import { asegurarMezcla } from "./comun.mjs";

const ep = process.argv[2] || "ep01";
const out = path.join(carpetaEntrega(ep), `Piensa_Rapido_${ep}.html`);
const r = await build({
  entryPoints: [path.join(ROOT, "src/ui/main.tsx")], bundle: true, minify: true, format: "iife", jsx: "automatic", write: false, metafile: true,
  outdir: "x", define: { "process.env.NODE_ENV": '"production"', global: "window", __EPISODIO__: JSON.stringify(ep) }, target: "es2020", legalComments: "none", logLevel: "error",
});
const entrada = path.join(ROOT, "src/episodios", ep, "episodio.ts");
if (!Object.keys(r.metafile.inputs).some((file) => path.resolve(file) === entrada)) {
  throw new Error(`Registra ${ep} en src/episodios/indice.ts antes de generar su HTML.`);
}
const js = r.outputFiles.find((f) => f.path.endsWith(".js")).text.replace(/<\/script/gi, "<\\/script");
const css = r.outputFiles.find((f) => f.path.endsWith(".css"))?.text ?? "";
asegurarMezcla(ep);
const audio = fs.readFileSync(path.join(ROOT, "public", ep, "mezcla.mp3"));
const recursos = { [`${ep}/mezcla.mp3`]: "data:audio/mpeg;base64," + audio.toString("base64") };
const html = `<!doctype html><html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>PIENSA RÁPIDO · Previsualización</title><style>${css}</style></head><body><div id="root"></div><script>window.__RECURSOS__=${JSON.stringify(recursos)};</script><script>${js}</script></body></html>`;
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log(`Creado ${path.relative(ROOT, out)} (${(fs.statSync(out).size / 1e6).toFixed(1)} MB)`);
