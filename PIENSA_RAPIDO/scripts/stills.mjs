// Exporta fotogramas sueltos: npm run stills -- 0 5.5 12
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./tiempo.mjs";
import { opciones } from "./comun.mjs";
import { comun } from "./remotion.mjs";

const argv = process.argv.slice(2), o = opciones(argv);
const ts = argv.filter((a, i) => /^\d+(\.\d+)?$/.test(a) && !argv[i - 1]?.startsWith("--")).map(Number);
const ep = o.ep || "ep01", fps = 30, inputProps = { ep, calidad: o.calidad || "media", subtitulos: true, fps };
const dir = path.join(ROOT, "out/stills"); fs.mkdirSync(dir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.join(ROOT, "src/export/Root.tsx"), publicDir: path.join(ROOT, "public") });
const c = comun(o);
const puppeteerInstance = await openBrowser("chrome", c);
const composition = await selectComposition({ serveUrl, id: ep, inputProps, puppeteerInstance });
for (const t of ts.length ? ts : [0]) {
  const output = path.join(dir, `${ep}_${t}.jpg`);
  await renderStill({ serveUrl, composition, inputProps, output, frame: Math.min(composition.durationInFrames - 1, Math.round(t * fps)), imageFormat: "jpeg", jpegQuality: 85, puppeteerInstance, timeoutInMilliseconds: 240000, scale: Number(o.escala || 1) });
  console.log(output);
}
await puppeteerInstance.close({ silent: true });
