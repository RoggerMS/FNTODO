# Valdoria · Partes 1–3

Compilación autónoma de la película para Flip Nuclear. Base de FNTODO en la revisión 69744fed6bfad6b302110ea92230f0d1e5bace6f. Los módulos proceden del HTML de la raíz de esa versión para conservar el trazado del pueblo, el carro y la plaza.

## Uso

Abre el HTML compilado en un navegador de escritorio con WebGL 2. «Desde el inicio» arranca el montaje con ambiente. Los tres botones de parte y la tira inferior seleccionan un instante en pausa. Pulsa P o la imagen para reproducir. Tab oculta o muestra la interfaz, Esc permite salir del modo limpio. R vuelve al comienzo. Las flechas permiten revisar de fotograma en fotograma. Para editar manualmente el personaje y la iluminación, usa «Estudio 3D». «Volver al montaje» recupera el punto anterior.

El botón CC controla el texto. «Voces» permite ensayar con las voces en español que el navegador reconozca como locales. La disponibilidad, el acento y la velocidad dependen del sistema. Es una lectura provisional. Para doblaje definitivo utiliza el texto y los segundos de assets/cues.js. La pista de ambiente funciona por separado. Si faltan voces, se puede seguir la historia con subtítulos. No se incluye una grabación de actores.

## Compilar

Desde esta carpeta, con Python 3.9 o posterior, sin servidor y sin conexión de red.

```bash
python3 scripts/build.py ../salida
```

La salida contiene un HTML y una copia ZIP de las fuentes. Para la prueba opcional en un entorno que tenga Playwright y Chromium instalados, ejecuta

```bash
python3 scripts/verify.py ../salida/Flip_Nuclear_Valdoria_01-03.html
```

## Continuar la historia

La numeración de los tramos de cámara parte de 1. Las voces se numeran desde 0. Se utiliza un solo reloj, en segundos. Los datos de textos, tiempos y escenas están en assets/cues.js. El primer recorrido está en director.js, la nueva utilería y el reparto en market.js y la puesta en escena en sequence.js. main.js incorpora el editor, los subtítulos y los controles. sound.js gestiona ambiente y efectos. La compilación de módulos está en scripts/build.py. La licencia de Three.js se incluye dentro de la carpeta assets y en el HTML.

Para reutilizar el exterior, amplía el reloj, añade las entradas a cues.js y deriva a la continuación desde sequence.js. A los 350 s ambos se acercan a la tarima. El viajero conserva la gema y la capucha. Lira aún está fuera de cámara. Si la secuencia siguiente transcurre en un interior, compila otra entrada utilizando el mismo motor y conserva las fuentes comunes.

## Alcance de esta versión

Es una primera puesta en escena con gestos y contactos procedurales. Algunos gestos de dedos, salpicaduras, oclusiones, expresiones y entregas son aproximados. Se probó el muestreo de tiempo, la geometría y la puesta de cámara por software. La prueba de navegador incluida queda disponible para un equipo con Chromium y WebGL 2.
