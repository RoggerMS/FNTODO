import React from "react";
import { Composition, getInputProps, registerRoot } from "remotion";
import { Composicion, cuadros, type PropsEpisodio } from "./Composicion";
import { EPISODIOS } from "../episodios/indice";

const Root: React.FC = () => {
  const fps = Number((getInputProps() as { fps?: number }).fps ?? 30);
  return (
    <>
      {Object.keys(EPISODIOS).map((id) => (
        <Composition key={id} id={id} component={Composicion} width={1080} height={1920} fps={fps} durationInFrames={cuadros(id, fps)}
          defaultProps={{ ep: id, calidad: "alta", subtitulos: true } as PropsEpisodio} />
      ))}
    </>
  );
};
registerRoot(Root);
