import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./tiempo.mjs";

/** Si la voz o los efectos cambiaron, vuelve a generar la mezcla. */
export function asegurarMezcla(ep = "ep01") {
  const ff = spawnSync(process.env.FFMPEG || "ffmpeg", ["-version"], { stdio: "ignore" });
  if (ff.status !== 0) {
    if (fs.existsSync(path.join(ROOT, "public", ep, "mezcla.mp3"))) { console.warn("FFmpeg no está disponible: se usa la mezcla de audio existente."); return; }
    throw new Error("Instala FFmpeg para generar la mezcla de audio.");
  }
  const r = spawnSync(process.execPath, [path.join(ROOT, "scripts/mezcla.mjs"), ep, "--si-hace-falta"], { stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

export function opciones(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) if (argv[i].startsWith("--")) {
    const k = argv[i].slice(2), v = argv[i + 1];
    o[k] = v && !v.startsWith("--") ? (i++, v) : true;
  }
  return o;
}
