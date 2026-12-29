import { createServer } from "vite";
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./tiempo.mjs";
import { asegurarMezcla } from "./comun.mjs";

for (const ep of fs.readdirSync(path.join(ROOT, "src/episodios")).filter((d) => /^ep\d+$/.test(d))) asegurarMezcla(ep);
const s = await createServer({ root: ROOT, server: { open: !process.env.SIN_ABRIR, host: "127.0.0.1" } });
await s.listen();
s.printUrls();
console.log("\nPrevisualización lista. Cierra esta ventana para detenerla.");
