import React from "react";
import { useVideoConfig } from "remotion";
import { clamp, rebote, sale, suave } from "../motor/mate";
import { estiloTexto, COLORES } from "../subtitulos/Subtitulos";
import type { Color } from "../subtitulos/fragmentos";

/** Cuenta regresiva circular. */
export const Cuenta: React.FC<{ t: number; total?: number }> = ({ t, total = 5 }) => {
  const { width: W, height: H } = useVideoConfig();
  if (t < 0 || t >= total) return null;
  const n = Math.ceil(total - t), f = t % 1;
  const R = W * 0.085, s = 1 + 0.25 * Math.exp(-f * 10);
  const col = n <= 2 ? COLORES.rojo : COLORES.amarillo;
  return (
    <div style={{ position: "absolute", left: W / 2 - R * 1.2, top: H * 0.16, width: R * 2.4, height: R * 2.4, transform: `scale(${s})` }}>
      <svg width={R * 2.4} height={R * 2.4} style={{ position: "absolute" }}>
        <circle cx={R * 1.2} cy={R * 1.2} r={R} fill="rgba(0,0,0,.55)" stroke="rgba(255,255,255,.25)" strokeWidth={W * 0.014} />
        <circle cx={R * 1.2} cy={R * 1.2} r={R} fill="none" stroke={col} strokeWidth={W * 0.014} strokeLinecap="round"
          strokeDasharray={2 * Math.PI * R} strokeDashoffset={2 * Math.PI * R * (t / total)} transform={`rotate(-90 ${R * 1.2} ${R * 1.2})`} />
      </svg>
      <div style={{ ...estiloTexto(R * 1.35, 10), color: col, position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>{n}</div>
    </div>
  );
};

/** Etiqueta de alternativa. */
export const Opcion: React.FC<{ u: number; letra: string; texto: string; color: Color; y?: number; lado?: 1 | -1 }> = ({ u, letra, texto, color, y = 0.42, lado = 1 }) => {
  const { width: W, height: H } = useVideoConfig();
  const k = sale(clamp(u / 0.25));
  return (
    <div style={{ position: "absolute", left: W * 0.1, width: W * 0.8, top: H * y, display: "flex", justifyContent: "center", opacity: k, transform: `translateX(${(1 - k) * 120 * lado}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: W * 0.025, background: "rgba(10,10,14,.72)", border: `${W * 0.007}px solid ${COLORES[color]}`, borderRadius: W * 0.03, padding: `${W * 0.015}px ${W * 0.035}px` }}>
        <div style={{ ...estiloTexto(W * 0.055, 0), textShadow: "none", background: COLORES[color], color: "#111", width: W * 0.09, height: W * 0.09, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>{letra}</div>
        <div style={estiloTexto(W * 0.062, 8)}>{texto}</div>
      </div>
    </div>
  );
};

/** Rótulo de impacto en la franja superior segura. */
export const Rotulo: React.FC<{ u: number; dur: number; texto: string; color?: Color; y?: number; tam?: number; giro?: number }> = ({ u, dur, texto, color = "rojo", y = 0.2, tam = 0.12, giro = -3 }) => {
  const { width: W, height: H } = useVideoConfig();
  if (u < 0 || u > dur) return null;
  const ent = rebote(clamp(u / 0.25)), sal = suave(dur - u, 0, 0.2);
  return (
    <div style={{ position: "absolute", left: W * 0.07, width: W * 0.86, top: H * y, textAlign: "center", opacity: Math.min(suave(u, 0, 0.08), sal), transform: `translateY(-50%) scale(${0.6 + 0.4 * ent}) rotate(${giro}deg)` }}>
      <div style={{ ...estiloTexto(W * tam, W * tam * 0.16), color: COLORES[color] }}>{texto}</div>
    </div>
  );
};

/** Pregunta final. */
export const Pregunta: React.FC<{ u: number; dur: number; texto: string }> = ({ u, dur, texto }) => {
  const { width: W, height: H } = useVideoConfig();
  if (u < 0 || u > dur) return null;
  const ent = rebote(clamp(u / 0.3)), sal = suave(dur - u, 0, 0.15);
  return (
    <div style={{ position: "absolute", left: W * 0.08, width: W * 0.84, top: H * 0.36, textAlign: "center", opacity: Math.min(suave(u, 0, 0.1), sal), transform: `translateY(-50%) scale(${(0.5 + 0.5 * ent) * (1 + u * 0.04)})` }}>
      <div style={{ ...estiloTexto(W * 0.15, W * 0.024), color: COLORES.amarillo }}>{texto}</div>
    </div>
  );
};

/** Marco de grabación. */
export const Grabacion: React.FC<{ u: number; texto: string }> = ({ u, texto }) => {
  const { width: W, height: H } = useVideoConfig();
  const m = W * 0.07, L = W * 0.1;
  const esq = (s: React.CSSProperties) => <div style={{ position: "absolute", width: L, height: L, borderColor: "#fff", borderStyle: "solid", borderWidth: 0, ...s }} />;
  const b = W * 0.008;
  return (
    <div style={{ position: "absolute", inset: m }}>
      {esq({ left: 0, top: H * 0.06, borderLeftWidth: b, borderTopWidth: b })}{esq({ right: 0, top: H * 0.06, borderRightWidth: b, borderTopWidth: b })}
      {esq({ left: 0, bottom: H * 0.12, borderLeftWidth: b, borderBottomWidth: b })}{esq({ right: 0, bottom: H * 0.12, borderRightWidth: b, borderBottomWidth: b })}
      <div style={{ position: "absolute", left: L * 0.5, top: H * 0.09, display: "flex", alignItems: "center", gap: W * 0.02, ...estiloTexto(W * 0.05, 6) }}>
        <div style={{ width: W * 0.035, height: W * 0.035, borderRadius: "50%", background: Math.floor(u * 3) % 2 ? "#ff3b30" : "#ff3b3066" }} />{texto}
      </div>
    </div>
  );
};

/** Indicador breve de altitud. */
export const Altitud: React.FC<{ u: number; metros: number; dur: number }> = ({ u, metros, dur }) => {
  const { width: W, height: H } = useVideoConfig();
  if (u < 0 || u > dur) return null;
  const v = Math.round(metros * sale(clamp(u / (dur * 0.8))));
  return (
    <div style={{ position: "absolute", left: W * 0.08, top: H * 0.15, opacity: Math.min(suave(u, 0, 0.15), suave(dur - u, 0, 0.2)), ...estiloTexto(W * 0.07, 9) }}>
      <span style={{ color: COLORES.amarillo }}>▲ {v}</span> M
    </div>
  );
};
