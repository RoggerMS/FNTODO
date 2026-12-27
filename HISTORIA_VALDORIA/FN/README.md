# Valdoria · Partes 1–3

El montaje de Flip Nuclear dura 12 min 47,8 s a velocidad normal, con 16 escenas, 141 planos y 171 intervenciones. Termina mientras el viajero y Teo caminan hacia la plazuela. Se conserva el motor Three.js y la edición en el navegador.

## Ver la animación

Descarga `Flip_Nuclear_Valdoria_01-03.html` desde la carpeta superior y ábrelo en un navegador de escritorio con WebGL 2 y aceleración gráfica. Funciona sin servidor ni conexión a Internet.

- **Desde el inicio** reproduce la historia con voces, subtítulos y ambiente activados. Pulsa **P** o la imagen para pausar y reanudar.
- **Voces**, **CC** y el altavoz controlan por separado la narración, los subtítulos y el ambiente con efectos. La voz depende de las voces locales en español instaladas en el dispositivo. El reparto combina timbre, tono, ritmo y volumen. Si no hay una voz compatible, se muestra un aviso y se mantienen los subtítulos mientras se soliciten voces.
- Las tres partes y la tira de escenas permiten saltar en pausa. **R** vuelve al comienzo y las flechas avanzan o retroceden 1/30 s. **Tab** oculta la interfaz y **Esc** la recupera.
- **Estudio 3D** abre las herramientas del personaje, la cámara, la iluminación y la resolución. Si el equipo tiene dificultades para reproducir el mercado, prueba la calidad baja y desactiva las sombras. **Volver al montaje** recupera el instante anterior.

## Editar y compilar

Desde la carpeta `FN`, con Node.js 22.7 o posterior y Python 3.9 o posterior, sin instalar paquetes para la compilación, ejecuta

```bash
node scripts/guiones.mjs
python3 scripts/build.py
```

La primera orden regenera el guion de animación y el técnico a partir de los textos, tiempos y planos. La segunda empaqueta los módulos y la licencia de Three.js en el HTML y crea el ZIP de fuentes. Ambas escriben en la carpeta superior y admiten como argumento una carpeta de salida alternativa.

| Archivos de assets | Función |
|---|---|
| introCues.js, plazaCues.js, friendshipCues.js | Intervenciones, planos y efectos en segundos desde el inicio de cada escena, agrupados en las escenas 1–4, 5–10 y 11–16 |
| cues.js, director.js | Reloj acumulado, partes, índice de escenas y recorrido por el callejón |
| intro.js, plaza.js, friendship.js | Actuación, objetos y cámaras de los tres grupos de escenas |
| sequence.js, actor.js, market.js | Restablecimiento al saltar en el tiempo, gestos y utilería |
| speech.js, sound.js, main.js | Voces, ambiente, efectos, subtítulos y reproducción |

Las intervenciones largas pueden prolongar la reproducción hasta que el dispositivo termine de leer. El pensamiento comparte la voz del viajero sin activar la boca. El cristal repite únicamente palabras que él ya pronunció. Se guarda durante la escena 03 y solo vuelve a asomar en la 16. La capucha sigue puesta durante toda la película.

## Comprobación

```bash
node scripts/testSpeech.mjs
python3 scripts/verify.py
```

La primera prueba usa un motor de voz simulado y comprueba reparto, tiempos, pausas, interrupciones y recuperación de errores. La segunda requiere Playwright para Python y Chromium con WebGL 2. Admite la ruta del HTML como argumento. Muestrea la actuación en cada plano e intervención y dibuja fotogramas seleccionados para comprobar la cámara, la geometría y los saltos. La síntesis local varía entre dispositivos. Los gestos y los contactos entre manos y objetos se animan de forma procedural.
