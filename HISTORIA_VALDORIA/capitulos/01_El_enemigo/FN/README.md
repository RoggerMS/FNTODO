# Valdoria · Capítulo 1 · Edición y pruebas

El montaje de Flip Nuclear dura **35 min 56,2 s** a velocidad normal. Incluye 33 escenas, 494 planos y 442 intervenciones. La parte 5, **Al otro lado del puente**, comienza en 18:57,80 y dura cinco minutos y medio. La parte 6 arranca en 24:27,80 y termina en negro con la última súplica de Neral.

## Ver la animación

Descarga [Valdoria_Capitulo_01.html](../Valdoria_Capitulo_01.html?raw=true) desde la carpeta superior y ábrelo en un navegador de escritorio con WebGL 2 y aceleración gráfica. Funciona sin servidor ni conexión a Internet. Para ir al cierre selecciona **06 · El enemigo** y pulsa **P**.

- **Desde el inicio** reproduce la historia con voces, subtítulos y ambiente activados. Pulsa **P** o la imagen para pausar y reanudar.
- **Voces**, **CC** y el altavoz controlan por separado la narración, los subtítulos y el ambiente con efectos. Las voces son tomas neurales en español, empaquetadas en el HTML. Cada personaje tiene timbre propio. La boca se abre según la onda de esa toma. Si falta el banco de audio, se muestra un aviso y se mantienen los subtítulos.
- Las seis partes y la tira de escenas permiten saltar en pausa. **R** vuelve al comienzo y las flechas avanzan o retroceden 1/30 s. **Tab** oculta la interfaz y **Esc** la recupera.
- **Estudio 3D** abre las herramientas del personaje, la cámara, la iluminación y la resolución. Si el equipo tiene dificultades para reproducir el mercado, prueba la calidad baja y desactiva las sombras. **Volver al montaje** recupera el instante anterior.

En el **Estudio 3D** selecciona a **Lira** para girar la cámara y ensayar expresiones y gestos. Su voz y la de la silla comparten la misma toma neural femenina. La silla habla más despacio y en un registro más grave. La plazuela empieza con doce espectadores. El caballerito y su madre se incorporan para la función. El bebé va en brazos. Hay 56 sillas de público. En calidad baja se reduce el número de figurantes lejanos. Se conservan los que intervienen en cada plano.

### Animar un contacto

Usa `contact(actor, lado, objetivo, peso, ángulo)` para acercar el centro del agarre a un punto de mundo. La palma y los dedos mantienen su tamaño al variar la longitud de las mangas. La protección de la cabeza en `arms.js` comprueba el antebrazo y las falanges después de aplicar el límite de extensión. Los contactos con tela y cuernos tienen sus propios recorridos en `headwear.js`.

Para alinear una pieza móvil con una mano, `pin(objeto, puntoLocal, destinoMundo)` en `market.js` toma en cuenta el padre, el giro y la escala. En el portal el anclaje es el borde del ala. En el desayuno cada palma tiene un apoyo diferente. El traspaso del peso ocurre entre 1,28 y 1,83 segundos de la escena 12, mientras los dos apoyos coinciden con la base del pan.

En reposo, cada palma sigue el muslo correspondiente. Al sentarse, el viajero deja libre la boca del bolsillo derecho. Para un objeto con asa, `holdAt` orienta la muñeca hacia el punto de contacto y `fitGrip` calcula el cierre de cada falange según la posición y el radio del objeto. La cantimplora tiene dos asas para que se solapen los apoyos durante el intercambio. El cristal se mueve con el guante una vez recogido.

En el Estudio se pueden ensayar la recogida y la suelta del cristal, la manzana y el orbe con **F**. También se puede arrastrar el objeto hasta la mano derecha del viajero. Cuando llega al guante, los dedos se cierran y el brazo lo levanta. Los objetos fijos del decorado y las entregas del guion conservan sus propias reglas de contacto.

### Plano final C494

El niño de Neral usa la camisa ya remendada. La cámara toma solo las mangas y las manos. La izquierda permanece apoyada. Tras los cuatro golpes del bloque `lastPlea`, dos acentos propios del plano C494 coinciden con el último grito en 35:54,96 y 35:55,52. El retroceso y el regreso de la palma se calculan en `lastLight.js` y comparten los instantes de `finalBeats` con el sonido. La rendija de `lastLight.js` se compone detrás de la geometría. La escena se crea al entrar por primera vez en el último plano.

En el repositorio, `ivo.js` y `door.js` se editan juntos en `capitulos/02_El_farol_de_Neral/personajes/Ivo/`. El compilador incluye esos módulos en el HTML y los guarda en `FN/assets/` dentro del ZIP para que pueda reconstruirse por separado.

### Inspeccionar el campanario

En el Estudio elige **Valdoria** y usa **W A S D**. Desde la posición inicial del mercado, avanza hacia la izquierda hasta X ≈ −8,5 y sigue la calle hacia Z negativa. La fachada mira hacia la plaza. En **07:18,70** la cámara sube hasta el tejado a medio cubrir del séptimo campanario. Dos torres de 50,75 m flanquean la torre central de 37,31 m. La única campana mide 7,13 m de alto y 5,43 m de diámetro sin contar el badajo. Desde Z ≈ −26,4 se puede cruzar el soportal entre los cuatro pilares. Con la cámara libre se ven las tejas, las vigas y el andamio a 29,36 m del suelo. El andamio, los anclajes y el trabajador pertenecen a la ciudad y siguen visibles al salir del montaje.

[Revisión de los gestos y del recuerdo en las partes 4 y 5](../capturas/actual/README.md) · [Capturas anteriores y Estudio](../capturas/anterior/README.md)

## Editar y compilar

Desde la carpeta `FN`, con Node.js 22.7 o posterior y Python 3.9 o posterior, sin instalar paquetes para la compilación, ejecuta

```bash
node scripts/guiones.mjs
python3 scripts/voces.py
python3 scripts/build.py
```

La primera orden regenera el guion de animación y el técnico a partir de los textos, tiempos y planos. La segunda genera o reutiliza las tomas neurales. La tercera empaqueta los módulos, las voces y la licencia de Three.js en el HTML y crea el ZIP de fuentes. El sistema compartido de voces está en [voz](../../../voz/). El capítulo recibe el HTML y el ZIP junto a `FN/`. Los guiones automáticos van a `../guiones/Montaje.md` y `../guiones/Tecnico.md`. El guion de la parte 5 y el cierre de las escenas 31–33 se editan a mano. Ningún generador los sobrescribe.

Ambos comandos admiten una carpeta de destino alternativa como primer argumento. La verificación acepta la ruta al HTML. Si descomprimes el ZIP de fuentes en una carpeta vacía, los comandos desde `FN/` reproducen el montaje y sus dos guiones. Los documentos de autor y las capturas se consultan en el repositorio.

| Archivos de assets | Función |
|---|---|
| introCues.js, plazaCues.js, friendshipCues.js | Intervenciones, planos y efectos en segundos desde el inicio de cada escena, agrupados en las escenas 1–4, 5–10 y 11–16 |
| greetingCues.js, offerCues.js | Diálogos, planos y efectos de las escenas 17–19 y 20–22 |
| greeting.js, offer.js | Actuación, transferencias entre manos y cámaras de la plazuela |
| chest.js | Agarres, salida del baúl y apoyo de los accesorios sobre el estante |
| theatre.js, requisites.js | Tarima, espectadores, magia sonora y utilería |
| belfry.js, city.js, world.js | Campanario, oficio del pintor, viviendas y paso de inspección |
| finalCues.js, finale.js, finalCamera.js | Voces, efectos, actuación y cámara de las escenas 31–33 |
| applause.js | Ritmo de cada espectador y contactos compartidos por los brazos y el sonido |
| auditorium.js | Sillas, familias, casco, espada infantil y cesta |
| storyRoom.js, illustrations.js | Dormitorio, pliegos del cuento y manga en tinta |
| bridgeCues.js, bridgeScene.js, bridgeCamera.js | Texto, trayectorias, vestuario, reparto y encuadres de las escenas 23–30 |
| arms.js | Articulación de clavícula, codo y muñeca, extensiones, orientación y volúmenes de protección |
| headwear.js | Patrón de la tela, trayectorias del guante y contactos con los cuernos y la cinta |
| home.js | Cocina 3D, madre del lector, teléfono, desayuno y transición desde la tarima |
| washroom.js | Puerta, cerrojo, lavabo y cámara de reflejo con recorte en la superficie del espejo |
| troupe.js | Daro, disfraz, cinta, barandas plegables, río y figuras pintadas |
| costume.js, actor.js | Peinados, vestuario, fisonomía, gestos y movimiento secundario |
| cues.js, director.js | Reloj acumulado, partes, índice de escenas y recorrido por el callejón |
| butterfly.js | Alas articuladas, dibujo de las celdas y vuelo sobre el callejón |
| intro.js, plaza.js, friendship.js | Actuación, objetos y cámaras de los tres grupos de escenas |
| solar.js | Puesto, lona, cinemática y cámaras de las frutas solares en las escenas 07 y 11 |
| sequence.js, actor.js, market.js | Restablecimiento al saltar en el tiempo, gestos y utilería |
| speech.js, sound.js, main.js, voces/ | Tomas neurales, ambiente, efectos, subtítulos y reproducción |
| voiceBank.js | Banco empaquetado que genera `scripts/packVoces.py` al compilar |

Las intervenciones cuya toma dura más que su hueco prolongan la reproducción hasta el final de la voz. El pensamiento comparte la voz del viajero sin activar la boca. El cristal repite únicamente palabras que él ya pronunció. Se guarda durante la escena 03 y vuelve a asomar en la 16. Lira lo examina en la 20 y lo devuelve en la 21. Desde entonces el cristal permanece en el bolsillo. A solas en el baño, el viajero se quita la capucha y vuelve a ponérsela antes de abrir. El espejo utiliza el mismo personaje, visto por una segunda cámara con resolución ajustada a la calidad. En los planos con la puerta cerrada se omite el exterior. El montaje se puede recorrer en ambos sentidos.

### Animar una mano cerca de la cabeza

`armIK` calcula el codo en el espacio del torso. La clavícula gira sobre su base. La distancia entre pivote y hombro es de 0,225 unidades locales y la elevación máxima de 0,032. El cuello conserva su altura de 0,423. Los dos tramos miden 0,239 y 0,255 en reposo. La posición de la muñeca se limita al alcance del brazo. Las dos mangas se alargan por igual hasta un 15 % sin escalar la mano.

Para una nueva interacción utiliza `reachFor` con un anclaje de la mano, el objetivo en coordenadas del mundo, un vector de orientación del codo y los ejes de la palma. El peso entre cero y uno controla tanto el acercamiento como la retirada. `costumeHands` muestra cómo dirigir la yema del índice en lugar de la palma. `pattern` genera el borde de la tela y los puntos donde lo sujetan los guantes. Los contactos se reconstruyen desde el tiempo solicitado, incluso después de un salto en el montaje.

La escena 2 sigue a la rata y después funde al dormitorio de `recollection.js`. La cámara apunta a las cubiertas y el lector sujeta ambos cantos del libro. En las escenas 13 y 33 se reutiliza el decorado de `home.js` para mostrar dos recuerdos breves del desayuno. Los fundidos se calculan con el tiempo local de cada escena.

En la escena 30 el tiempo del teatro se detiene mientras vemos la cocina. Los diálogos y las expresiones usan el segundo local de la escena. El pensamiento «Mamá…» precede al recuerdo. Daro empieza a hablar mientras aún se ve el desayuno y el viajero pronuncia «A mi mamá.» después de regresar.

## Cierre y continuidad con N19

En la escena 33 los tiempos de `sections`, `lines`, `shots` y `fx` son locales. `stageTime` permite reproducir el mismo movimiento original durante el rebobinado. Los cuatro recuerdos usan los planos de las escenas 5, 12, 21 y 28. La banda del presente continúa debajo de esos cortes.

Sobre la tarima, los pensamientos usan una veladura fría y la narración tiene un tono sepia. El reloj de los gestos secundarios avanza al 42 % y al 29 % respectivamente. La pista de voz, los contactos y la duración de los planos conservan sus tiempos.

El cuento de la Corona usa dibujos 2D sobre las hojas del libro 3D. El reloj de la página actualiza a 10 fotogramas por segundo solo las texturas animadas. El papel conserva su grano y cada vecino cambia de capa al cruzar el umbral. Las manos del niño salen del mismo dibujo en las dos lecturas. Al final, `lastLight.js` dibuja el sol que se filtra entre las tablas y el polvo en el interior. La súplica final pertenece a otra puerta. Al montar N19, reutiliza `lastPlea` de `finalCues.js` con el mismo origen para golpes y voz, incluida la respiración. El HTML lleva las tomas neurales del capítulo, incluida la súplica de N19. La continuación de esa escena pertenece al capítulo 2 y reutilizará el mismo sistema de voces.

## Comprobación

```bash
node scripts/testSpeech.mjs
python3 scripts/verify.py
```

La primera prueba empaqueta el catálogo neural y comprueba reparto, tiempos, pausas e interrupciones. La segunda requiere Playwright para Python y Chromium con WebGL 2. Admite la ruta del HTML como argumento. Muestrea la actuación en cada plano e intervención y dibuja fotogramas seleccionados para comprobar la cámara, la geometría y los saltos. El archivo `scripts/bridgeChecks.js` verifica los extremos del haz de Milo, las piernas y los apoyos en las cajas, la entrega de la diadema, el espejo, la puerta, la cinta y la distancia de la punta de madera. Se comprueban también el paso bajo el campanario, el retorno al instante de edición y los controles de fotograma. Las tomas neurales son las mismas en cualquier equipo. Los gestos y los contactos entre manos y objetos se animan de forma procedural. La boca de quien habla sigue la amplitud de su toma.

Los barridos sin dibujo de GPU se ejecutan dentro de la misma página y se complementan con fotogramas WebGL de la película.

| Prueba a 30 Hz | Qué se mide |
|---|---|
| `recollectionChecks.js` | Encuadre de la rata, manos del lector, recuerdos de mamá, palmadas y agarres del bolsillo, el cristal, el pan y la cantimplora |
| `contactChecks.js` | Torre, andamio, señal del viajero, brocha, manos en reposo, cantimplora y cristal |
| `finaleChecks.js` | Distancia de la espada, señales, manos, rebobinado, selector de apartados y corte en negro |
| `polishChecks.js` | Ala del sombrero, base del pan, pasillo, barrido de la puerta y distancias de los brazos de Lira, Teo y el caballerito |
| `chestChecks.js` | Contacto de las manos, despeje del baúl, continuidad y apoyo de las piezas al soltarlas |
| `routeChecks.js` | Distancias entre personajes durante los 330 segundos, apoyos previstos y contraste con la posición de los modelos |
| `armChecks.js` | Clavícula, cuello, segmentos, límites de extensión, cápsulas frente a la cabeza, contacto de dedos, suelas, vestuario y repetibilidad |
| `memoryChecks.js` | Recuerdo de 18 segundos, plato, caricia, teléfono, voces, labios y continuidad del público |

Los radios de los personajes y las cápsulas de los brazos aproximan el volumen ocupado. Los contactos intencionados, como la caricia y el agarre de la tela, se miden por separado. Para revisar la silueta, compara las vistas de la [galería](../capturas/actual/README.md).

## Frutas solares

En el montaje diurno, la escena 07 empieza en 05:04,80 y la 11 en 08:51,80. Los tiempos siguientes son locales a cada escena. La demostración va de 24,9 a 35,6 s de la primera visita. El azul pierde intensidad al agotar la luz acumulada. La magia de Milo sobre las peras y la manzana conserva su haz independiente.

En la escena 11 se abre el nudo a los 34 s. El salto culmina a los 43,36 s y la fruta toca el borde a los 45,70 s. La tapa está a 0,58 m del suelo y el borde de lona plegado a 2,52 m. El apoyo de los pies se calcula en el espacio de la raíz, con la escala original de Teo de 0,97. El brazo de 0,48 m se mide del hombro a la muñeca. La altura de pie es de 1,78 m hasta el pelo y el alcance teórico de los dedos es de 1,55 m, antes del impulso de 0,36 m.

El despliegue empieza a los 68,48 s. La esfera queda en sombra hacia los 69,10 s. La caída libre usa 9,81 m/s² y termina al cruzar el plano de las palmas cerca de los 73,14 s. A partir de ese contacto la posición depende del agarre de Teo. El guion técnico recoge los demás cortes y sonidos.

La verificación de Chromium incluye `scripts/solarChecks.js`. Mide el alcance de los dedos, los apoyos, la descarga, la aceleración, la intercepción y la recarga, y vuelve a los mismos instantes tras visitar otra escena.

## Pruebas de la revisión del capítulo 1

El primer fotograma del reproductor muestra el farol del callejón. C001 y C002 comparten un recorrido continuo, desde el despegue de la mariposa hasta el rostro del viajero. La locución se mantiene entera y los subtítulos cambian de oración en 3,94 s. La interferencia ocupa de 7,20 a 8,00 s. El rescate se ve por primera vez en la escena 05. Al levantarse, el viajero recoge el costado derecho de la capa para apoyar la mano sobre el barro.

El comando `python3 scripts/verify.py` ejecuta también estas comprobaciones sobre el HTML ya compilado.

| Prueba | Qué comprueba |
|---|---|
| `openingChecks.js` | Continuidad del vuelo y del encuadre, distancia del guante a la rueda en el rescate, proyección de la mano, separación de la capa, gotas y saltos desde el final |
| `cityChecks.js` | Envolventes de casas, balcones, toldos, torre y tarima. Visibilidad desde cuatro puntos del recorrido |
| `crateChecks.js` | Posición de los dedos, los brazos y la carga de Milo respecto a la madera, incluido el cambio de escena |
| `clapChecks.js` | Apertura, contacto y orientación de las manos de cada intérprete en los instantes que disparan el sonido |
| `finaleChecks.js` | Entre otras pruebas, comprueba los cuatro golpes previos y los dos acentos de C494 al gritar. Verifica también la separación de las manos de la tabla, la luz y el negro final |
