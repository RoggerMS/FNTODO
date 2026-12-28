# Valdoria · Partes 1–5

El montaje de Flip Nuclear dura **23 min 57,8 s** a velocidad normal. Incluye 30 escenas, 328 planos y 320 intervenciones. La parte 5, **Al otro lado del puente**, comienza en 18:57,80 y dura cinco minutos. El último plano se detiene en la inhalación de Daro.

## Ver la animación

Descarga `Flip_Nuclear_Valdoria_01-03.html` desde la carpeta superior y ábrelo en un navegador de escritorio con WebGL 2 y aceleración gráfica. Funciona sin servidor ni conexión a Internet. El HTML, los guiones y el ZIP conservan los nombres anteriores para mantener los enlaces existentes. Para ir a la parte 5 selecciona **05 · Al otro lado** y pulsa **P**.

- **Desde el inicio** reproduce la historia con voces, subtítulos y ambiente activados. Pulsa **P** o la imagen para pausar y reanudar.
- **Voces**, **CC** y el altavoz controlan por separado la narración, los subtítulos y el ambiente con efectos. La voz depende de las voces locales en español instaladas en el dispositivo. El reparto combina timbre, tono, ritmo y volumen. Si no hay una voz compatible, se muestra un aviso y se mantienen los subtítulos mientras se soliciten voces.
- Las cinco partes y la tira de escenas permiten saltar en pausa. **R** vuelve al comienzo y las flechas avanzan o retroceden 1/30 s. **Tab** oculta la interfaz y **Esc** la recupera.
- **Estudio 3D** abre las herramientas del personaje, la cámara, la iluminación y la resolución. Si el equipo tiene dificultades para reproducir el mercado, prueba la calidad baja y desactiva las sombras. **Volver al montaje** recupera el instante anterior.

En el **Estudio 3D** selecciona a **Lira** para girar la cámara y ensayar expresiones y gestos. Su voz y la de la silla comparten una voz local española, preferentemente femenina si el sistema la identifica. La silla habla más despacio y en un registro más grave. La plazuela tiene doce espectadores en calidad media y alta. En calidad baja se reduce el número de figurantes lejanos. Se conservan los que intervienen en cada plano.

### Inspeccionar el campanario

En el Estudio elige **Valdoria** y usa **W A S D**. Desde la posición inicial del mercado, avanza hacia la izquierda hasta X ≈ −8,5 y sigue la calle hacia Z negativa. La fachada mira hacia la plaza. A la altura de Z ≈ −26,4 se puede rodear la base por cualquiera de los dos lados. La cámara libre permite subir a la altura de las campanas. El andamio, los anclajes y el trabajador pertenecen a la ciudad y siguen visibles al salir del montaje.

[Ver las capturas del montaje y del Estudio](../referencias/parte5/README.md)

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
| greetingCues.js, offerCues.js | Diálogos, planos y efectos de las escenas 17–19 y 20–22 |
| greeting.js, offer.js | Actuación, transferencias entre manos y cámaras de la plazuela |
| theatre.js, requisites.js | Tarima, espectadores, magia sonora y utilería |
| belfry.js, city.js, world.js | Campanario, oficio del pintor, viviendas y paso de inspección |
| bridgeCues.js, bridgeScene.js, bridgeCamera.js | Texto, trayectorias, vestuario, reparto y encuadres de las escenas 23–30 |
| washroom.js | Puerta, cerrojo, lavabo y cámara de reflejo con recorte en la superficie del espejo |
| troupe.js | Daro, disfraz, cinta, barandas plegables, río y figuras pintadas |
| costume.js, actor.js | Peinados, vestuario, fisonomía, gestos y movimiento secundario |
| cues.js, director.js | Reloj acumulado, partes, índice de escenas y recorrido por el callejón |
| intro.js, plaza.js, friendship.js | Actuación, objetos y cámaras de los tres grupos de escenas |
| solar.js | Puesto, lona, cinemática y cámaras de las frutas solares en las escenas 07 y 11 |
| sequence.js, actor.js, market.js | Restablecimiento al saltar en el tiempo, gestos y utilería |
| speech.js, sound.js, main.js | Voces, ambiente, efectos, subtítulos y reproducción |

Las intervenciones largas pueden prolongar la reproducción hasta que el dispositivo termine de leer. El pensamiento comparte la voz del viajero sin activar la boca. El cristal repite únicamente palabras que él ya pronunció. Se guarda durante la escena 03 y vuelve a asomar en la 16. Lira lo examina en la 20 y lo devuelve en la 21. Desde entonces el cristal permanece en el bolsillo. A solas en el baño, el viajero se quita la capucha y vuelve a ponérsela antes de abrir. El espejo utiliza el mismo personaje, visto por una segunda cámara con resolución ajustada a la calidad. En los planos con la puerta cerrada se omite el exterior. El montaje se puede recorrer en ambos sentidos.

## Comprobación

```bash
node scripts/testSpeech.mjs
python3 scripts/verify.py
```

La primera prueba usa un motor de voz simulado y comprueba reparto, tiempos, pausas, interrupciones y recuperación de errores. La segunda requiere Playwright para Python y Chromium con WebGL 2. Admite la ruta del HTML como argumento. Muestrea la actuación en cada plano e intervención y dibuja fotogramas seleccionados para comprobar la cámara, la geometría y los saltos. El archivo `scripts/bridgeChecks.js` verifica los extremos del haz de Milo, las piernas y los apoyos en las cajas, la entrega de la diadema, el espejo, la puerta, la cinta y la distancia de la punta de madera. Se comprueban también el paso alrededor de las torres, el retorno al instante de edición y los controles de fotograma. La síntesis local varía entre dispositivos. Los gestos y los contactos entre manos y objetos se animan de forma procedural.

## Frutas solares

En el montaje diurno, la escena 07 empieza en 05:04,80 y la 11 en 08:51,80. Los tiempos siguientes son locales a cada escena. La demostración va de 24,9 a 35,6 s de la primera visita. El azul pierde intensidad al agotar la luz acumulada. La magia de Milo sobre las peras y la manzana conserva su haz independiente.

En la escena 11 se abre el nudo a los 34 s. El salto culmina a los 43,36 s y la fruta toca el borde a los 45,70 s. La tapa está a 0,58 m del suelo y el borde de lona plegado a 2,52 m. El apoyo de los pies se calcula en el espacio de la raíz, con la escala original de Teo de 0,97. El brazo de 0,48 m se mide del hombro a la muñeca. La altura de pie es de 1,78 m hasta el pelo y el alcance teórico de los dedos es de 1,55 m, antes del impulso de 0,36 m.

El despliegue empieza a los 68,48 s. La esfera queda en sombra hacia los 69,10 s. La caída libre usa 9,81 m/s² y termina al cruzar el plano de las palmas cerca de los 73,14 s. A partir de ese contacto la posición depende del agarre de Teo. El guion técnico recoge los demás cortes y sonidos.

La verificación de Chromium incluye `scripts/solarChecks.js`. Mide el alcance de los dedos, los apoyos, la descarga, la aceleración, la intercepción y la recarga, y vuelve a los mismos instantes tras visitar otra escena.
