import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Player, type PlayerRef } from "@remotion/player";
import { Composicion, cuadros, type PropsEpisodio } from "../export/Composicion";
import { EPISODIOS } from "../episodios/indice";
import { escenaEn } from "../motor/linea";
import type { Calidad } from "../efectos/post";

// El HTML autónomo solo incluye la mezcla del episodio elegido al compilar.
declare const __EPISODIO__: string | undefined;

const FPS = 30;
const mmss = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`;

export const Previsualizacion: React.FC = () => {
  const pedido = new URLSearchParams(location.search).get("ep") ?? "";
  const ep = typeof __EPISODIO__ !== "undefined" ? __EPISODIO__ : (EPISODIOS[pedido]?.id ?? Object.keys(EPISODIOS)[0]);
  const D = EPISODIOS[ep], total = cuadros(ep, FPS);
  const ref = useRef<PlayerRef>(null), caja = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState(0);
  const [play, setPlay] = useState(false);
  const [vol, setVol] = useState(1);
  const [subs, setSubs] = useState(true);
  const [q, setQ] = useState<Calidad>("media");
  const [full, setFull] = useState(false);

  useEffect(() => {
    const p = ref.current; if (!p) return;
    const f = (e: { detail: { frame: number } }) => setFrame(e.detail.frame);
    const on = () => setPlay(true), off = () => setPlay(false);
    p.addEventListener("frameupdate", f); p.addEventListener("seeked", f); p.addEventListener("play", on); p.addEventListener("pause", off);
    return () => { p.removeEventListener("frameupdate", f); p.removeEventListener("seeked", f); p.removeEventListener("play", on); p.removeEventListener("pause", off); };
  }, []);
  const ir = useCallback((n: number) => { const v = Math.max(0, Math.min(total - 1, Math.round(n))); ref.current?.seekTo(v); setFrame(v); }, [total]);
  const saltar = (s: number) => ir((ref.current?.getCurrentFrame() ?? 0) + s * FPS);
  const reiniciar = () => { ir(0); ref.current?.play(); };
  const pantalla = () => { if (document.fullscreenElement) document.exitFullscreen(); else caja.current?.requestFullscreen?.(); };
  useEffect(() => { const h = () => setFull(!!document.fullscreenElement); document.addEventListener("fullscreenchange", h); return () => document.removeEventListener("fullscreenchange", h); }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === "SELECT") return;
      if (e.code === "Space") { e.preventDefault(); ref.current?.toggle(); }
      if (e.code === "ArrowRight") { e.preventDefault(); ir((ref.current?.getCurrentFrame() ?? 0) + (e.shiftKey ? 1 : 2 * FPS)); }
      if (e.code === "ArrowLeft") { e.preventDefault(); ir((ref.current?.getCurrentFrame() ?? 0) - (e.shiftKey ? 1 : 2 * FPS)); }
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [ir]);

  const t = frame / FPS, actual = escenaEn(D.linea, t);
  const props = useMemo<PropsEpisodio>(() => ({ ep, calidad: q, subtitulos: subs }), [ep, q, subs]);
  return (
    <div ref={caja} className={"app" + (full ? " full" : "")}>
      <div className="video">
        <Player ref={ref} component={Composicion} inputProps={props} durationInFrames={total} fps={FPS} compositionWidth={1080} compositionHeight={1920}
          style={{ width: "100%", height: "100%" }} loop clickToPlay acknowledgeRemotionLicense />
      </div>
      <aside className="panel">
        <header><b>PIENSA RÁPIDO</b><span>Episodio {ep.slice(2)} · {D.titulo}</span></header>
        <div className="linea">
          <input type="range" aria-label="Barra de tiempo" min={0} max={total - 1} value={frame} onChange={(e) => ir(+e.target.value)} />
          <div className="marcas">{D.linea.escenas.slice(1).map((e) => <i key={e.n} style={{ left: `${(e.inicio / D.linea.dur) * 100}%` }} />)}</div>
        </div>
        <div className="tiempo">{mmss(t)} / {mmss(D.linea.dur)}</div>
        <div className="fila">
          <button title="Reiniciar" onClick={reiniciar}>⏮ Reiniciar</button>
          <button title="Retroceder 2 s" onClick={() => saltar(-2)}>⏪ −2 s</button>
          <button className="principal" title="Reproducir o pausar (espacio)" onClick={() => ref.current?.toggle()}>{play ? "⏸ Pausar" : "▶ Reproducir"}</button>
          <button title="Avanzar 2 s" onClick={() => saltar(2)}>+2 s ⏩</button>
        </div>
        <label className="ctrl">Volumen
          <input type="range" aria-label="Volumen" min={0} max={1} step={0.05} value={vol} onChange={(e) => { const v = +e.target.value; setVol(v); ref.current?.setVolume(v); }} />
          <span>{Math.round(vol * 100)}%</span>
        </label>
        <div className="fila">
          <button className={subs ? "activo" : ""} aria-pressed={subs} onClick={() => setSubs(!subs)}>Subtítulos: {subs ? "sí" : "no"}</button>
          <button onClick={pantalla}>{full ? "Salir de pantalla completa" : "⛶ Pantalla completa"}</button>
          <select aria-label="Calidad" value={q} onChange={(e) => setQ(e.target.value as Calidad)}>
            <option value="baja">Calidad baja</option><option value="media">Calidad media</option><option value="alta">Calidad alta</option>
          </select>
        </div>
        <ol className="escenas">
          {D.linea.escenas.map((e) => (
            <li key={e.n}><button className={e.n === actual.n ? "activo" : ""} onClick={() => ir(Math.ceil(e.inicio * FPS))}>
              <span>{e.n}. {e.titulo}</span><em>{mmss(e.inicio)}</em></button></li>
          ))}
        </ol>
        <p className="ayuda">Espacio: reproducir o pausar · ← →: 2 s · Mayús + ← →: un fotograma</p>
      </aside>
    </div>
  );
};
