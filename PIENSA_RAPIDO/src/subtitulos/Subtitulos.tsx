import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, rebote, suave } from "../motor/mate";
import { FUENTE, cargarFuente } from "./fuente";
import type { Color, Fragmento } from "./fragmentos";

export const COLORES: Record<Color, string> = { amarillo: "#ffd21f", rojo: "#ff4a3d" };

export const estiloTexto = (size: number, borde = 14): React.CSSProperties => ({
  fontFamily: `${FUENTE}, Impact, "Arial Black", sans-serif`, fontSize: size, color: "#fff", textTransform: "uppercase",
  WebkitTextStroke: `${borde}px #111`, paintOrder: "stroke fill", textShadow: "0 8px 18px rgba(0,0,0,.55)", lineHeight: 1.12, letterSpacing: 1,
});

/** Subtítulos por fragmentos. `y` es la posición vertical relativa, dentro de la zona segura. */
export const Subtitulos: React.FC<{ frs: Fragmento[]; y?: (t: number) => number; voces?: Record<string, string> }> = ({ frs, y = () => 0.68, voces = {} }) => {
  cargarFuente();
  const frame = useCurrentFrame(); const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const f = frs.find((x) => t >= x.a - 0.03 && t < x.b);
  if (!f) return null;
  const u = t - f.a + 0.03, r = f.b - t;
  const ent = rebote(clamp(u / 0.16)), sal = clamp(r / 0.08);
  const fuerte = f.palabras.every((p) => p.color);
  const size = width * (fuerte ? 0.105 : 0.082);
  const base = voces[f.voz] ?? "#fff";
  return (
    <div style={{ position: "absolute", left: width * 0.09, width: width * 0.78, top: height * y(t), transform: `translateY(-50%) scale(${0.8 + 0.2 * ent})`, opacity: Math.min(suave(u, 0, 0.06), sal), textAlign: "center" }}>
      <div style={{ ...estiloTexto(size, size * 0.17), maxHeight: size * 2.4, overflow: "visible" }}>
        {f.palabras.map((p, i) => {
          const act = t >= p.a && t < p.b + 0.05;
          const k = act ? 1 + 0.08 * Math.exp((p.a - t) * 12) : 1;
          const dicho = t >= p.a - 0.03;
          return (
            <span key={i} style={{ display: "inline-block", margin: `0 ${size * 0.12}px`, color: p.color ? COLORES[p.color] : base, opacity: dicho ? 1 : 0.55, transform: `scale(${k}) translateY(${dicho ? 0 : size * 0.06}px)` }}>{p.t.replace(/[,;:]$/, "").replace(/([^.])\.$/, "$1")}</span>
          );
        })}
      </div>
    </div>
  );
};
