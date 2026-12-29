import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./tiempo.mjs";
import { asegurarMezcla, opciones } from "./comun.mjs";
import { comun } from "./remotion.mjs";

const o = opciones(process.argv.slice(2));
const ep = o.ep || "ep01", fps = Number(o.fps || 30);
const inputProps = { ep, calidad: o.calidad || "alta", subtitulos: o["sin-subtitulos"] ? false : true, fps };
asegurarMezcla(String(ep));
fs.mkdirSync(path.join(ROOT, "out"), { recursive: true });
const outputLocation = path.resolve(ROOT, o.salida || `out/${ep}.mp4`);
console.log("Empaquetando el proyecto…");
const serveUrl = await bundle({ entryPoint: path.join(ROOT, "src/export/Root.tsx"), publicDir: path.join(ROOT, "public") });
const c = comun(o);
const composition = await selectComposition({ serveUrl, id: ep, inputProps, ...c });
let last = -1;
await renderMedia({
  serveUrl, composition, inputProps, codec: "h264", outputLocation, crf: 18, audioBitrate: "192k",
  frameRange: o.desde ? [Math.round(Number(o.desde) * fps), Math.round(Number(o.hasta ?? Number(o.desde) + 1) * fps) - 1] : null,
  concurrency: o.hilos ? Number(o.hilos) : null, timeoutInMilliseconds: 240000, ...c,
  onProgress: ({ progress }) => { const p = Math.floor(progress * 100); if (p !== last && p % 2 === 0) { last = p; process.stdout.write(`\rRenderizando ${p}%`); } },
});
console.log(`\nVideo listo: ${outputLocation}`);
