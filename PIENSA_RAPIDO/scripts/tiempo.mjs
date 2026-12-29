import { build } from "esbuild";
import { pathToFileURL, fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export function carpetaEntrega(ep) {
  if (!/^ep\d+$/.test(ep) || !fs.existsSync(path.join(ROOT, "src/episodios", ep, "episodio.ts"))) {
    throw new Error(`Episodio desconocido: ${ep}`);
  }
  return path.join(ROOT, "episodios", ep);
}

/** Carga la línea de tiempo del episodio en Node. */
export async function cargarTiempo(ep = "ep01") {
  const out = path.join(ROOT, "out", `.tiempo-${ep}.mjs`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await build({ entryPoints: [path.join(ROOT, "src/episodios", ep, "tiempo.ts")], bundle: true, format: "esm", platform: "node", outfile: out, logLevel: "error" });
  const m = await import(pathToFileURL(out).href + "?" + Date.now());
  fs.unlinkSync(out);
  return m;
}
