import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useCurrentFrame, useRemotionEnvironment, useVideoConfig } from "remotion";
import { Mundo, type Episodio } from "./mundo";
import { CALIDADES, type Calidad } from "../efectos/post";

const GL = { antialias: false, stencil: false, powerPreference: "high-performance" as const, preserveDrawingBuffer: true };

const Escena: React.FC<{ ep: Episodio; q: Calidad; w: number; h: number }> = ({ ep, q, w, h }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const gl = useThree((s) => s.gl);
  const advance = useThree((s) => s.advance);
  const { isRendering } = useRemotionEnvironment();
  const mundo = useMemo(() => new Mundo(gl as THREE.WebGLRenderer, w, h, q, ep), [gl, w, h, q, ep]);
  const ref = useRef({ frame, fps });
  ref.current = { frame, fps };
  useEffect(() => () => mundo.dispose(), [mundo]);
  // El motor dibuja con el fotograma actual; no hay animación propia en el bucle.
  useFrame(() => {
    const s = ref.current;
    mundo.dibujar(s.frame / s.fps, s.frame);
  }, 1);
  useLayoutEffect(() => { if (!isRendering) advance(performance.now()); }, [frame, fps, advance, isRendering, mundo]);
  return null;
};

export const Lienzo: React.FC<{ ep: Episodio; calidad?: Calidad }> = ({ ep, calidad = "alta" }) => {
  const { width, height } = useVideoConfig();
  const e = CALIDADES[calidad].escala;
  const w = Math.round(width * e), h = Math.round(height * e);
  const style = useMemo(() => ({ transform: `scale(${width / w}, ${height / h})`, transformOrigin: "0 0" }), [width, height, w, h]);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <ThreeCanvas key={calidad} width={w} height={h} dpr={1} frameloop="never" style={style} gl={GL}>
        <Escena ep={ep} q={calidad} w={w} h={h} />
      </ThreeCanvas>
    </div>
  );
};
