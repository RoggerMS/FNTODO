// Genera un único archivo HTML que se abre con doble clic, sin servidor.
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./tiempo.mjs";
import { asegurarMezcla } from "./comun.mjs";

const r = await build({
  entryPoints: [path.join(ROOT, "src/ui/main.tsx")], bundle: true, minify: true, format: "iife", jsx: "automatic", write: false,
  outdir: "x", define: { "process.env.NODE_ENV": '"production"', global: "window" }, target: "es2020", legalComments: "none", logLevel: "error",
});
const js = r.outputFiles.find((f) => f.path.endsWith(".js")).text.replace(/<\/script/gi, "<\\/script");
const css = r.outputFiles.find((f) => f.path.endsWith(".css"))?.text ?? "";
const recursos = {};
const eps = fs.readdirSync(path.join(ROOT, "src/episodios")).filter((d) => /^ep\d+$/.test(d));
for (const ep of eps) {
  asegurarMezcla(ep);
  recursos[`${ep}/mezcla.mp3`] = "data:audio/mpeg;base64," + fs.readFileSync(path.join(ROOT, "public", ep, "mezcla.mp3")).toString("base64");
}
const html = `<!doctype html><html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>PIENSA RÁPIDO · Previsualización</title><style>${css}</style></head><body><div id="root"></div><script>window.__RECURSOS__=${JSON.stringify(recursos)};</script><script>${js}</script></body></html>`;
const out = path.join(ROOT, "previsualizacion.html");
fs.writeFileSync(out, html);
console.log(`Creado ${path.relative(ROOT, out)} (${(fs.statSync(out).size / 1e6).toFixed(1)} MB)`);
