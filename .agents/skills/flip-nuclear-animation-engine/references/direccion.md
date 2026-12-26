# Dirección de Valdoria

## Del estudio anterior al nuevo

El original de referencia usa un rasterizador de triángulos en Canvas 2D y tres vistas WebP incrustadas. El motor actual reconstruye la misma identidad con un rig de Three.js y una cámara perspectiva. Ninguna vista anterior forma parte del decorado. El lienzo auxiliar de ojos y boca se aplica a la cabeza esférica. La iluminación y las partículas usan geometría, luces y pequeñas texturas procedurales.

## Despertar · prueba de montaje

| Intervalo | Acción | Decisión de cámara |
| --- | --- | --- |
| 0–4,60 | El viajero yace solo en el callejón | Avance desde Z 13,65 junto al farol de la izquierda |
| 4,60–8,70 | Abre los ojos, se incorpora y se levanta | Órbita de 180° con elevación central |
| 8,70–11,70 | Busca una explicación, baja la mirada | Corte al rostro con leve acercamiento |
| 11,70–14,10 | Se mira los guantes | Primera persona, manos y dedos articulados |
| 14,10–17,10 | Se agacha y recoge un cristal | Cámara a ras del suelo. Contacto a los 15,28 s |
| 17,10–26,70 | Gira y avanza hacia el arco | Seguimiento de espalda, capa y gema conservadas |
| 26,70–30 | Se abre la plaza de los siete campanarios | La cámara asciende hacia las torres |

La historia transcurre en Valdoria, en el reino de Aurelion, continente de Aetherion. Por ahora usa pensamientos breves y segunda persona. La secuencia es una prueba técnica, no explica la reencarnación. No introduzcas la revelación de los cuernos ni habitantes en esta toma.

## Flujo de un cuadro

`main.js` toma el tiempo de la interfaz y elige `shot(t)` para la película o `rehearsal` para ensayar. Aplica la raíz, el rig, los poderes, el objeto, la iluminación y la cámara, en ese orden. Ejecuta las funciones de `Flip.extras`, un posible `Flip.override`, y dibuja con WebGL. Cuando está pausado sólo se recalcula al cambiar la escena. El audio se activa con un gesto del usuario.

Los capítulos del montaje están en segundos. Para alargar el capítulo ajusta `duration` en `director.js` y extiende los planos, diálogos y sonidos. El contador y el transporte toman su duración de esa constante. El editor modifica poses y cámaras en vivo. Los cambios permanentes de montaje se escriben en los módulos. Los botones de capítulo recuperan la dirección automática. Las teclas de ensayo vuelven al control manual.

## Programar una cámara y un personaje

Ejemplo para una producción posterior. Dentro de la función de inicialización o en la consola del HTML ya cargado, registra una pista una sola vez. Para la incorporación permanente, coloca el código en `main.js` después de definir `window.Flip`. Muestrea primero los actores. Si una toma anterior ocultó una cabeza, el siguiente `actor.update` restaura su visibilidad.

```js
const F = window.Flip
F.restore()
F.location('city')
const extra = new F.Performer(F.world.scene,{
  position:[1,0,-18], horns:false, hood:false, ears:true,
  hair:'#732e24', cape:'#166454'
}).setEmotion('happy').pose('wave',2).wait(5)
const cam = new F.CameraTrack(F.camera)
  .travel([0,1.6,-12],[.5,1.45,-14],[0,1,-17],[0,1,-17],2,44)
  .orbit(F.actor,180,3,{radius:2.4})
  .follow(F.actor,2)
F.extras.push(t=>{extra.sample(t);cam.sample(t)})
F.seek(0)
F.play(true)
```

`CameraTrack.setFirstPerson(actor, segundos, {pitch, fov})` funciona con un Actor y usa radianes para la inclinación positiva hacia el suelo. El giro de `orbit` y el campo de visión usan grados. En las tomas manuales la órbita se centra en la raíz más el desplazamiento de enfoque. El modo Fija apunta a coordenadas mundiales. Libre usa posición y orientación explícitas. La opción de evitar muros acorta el brazo de cámara orbital y compensa el campo de visión. Las cámaras de dirección explícita pueden entrar en la geometría. Revisa los recorridos entre los extremos.

Para utilizar el palacio en una película, cambia el destino de `location` en `movie` y los planos de `shot`. En el salón se mira al trono desde Z positiva, con el actor en el origen. Para plaza sitúa al intérprete cerca de Z −17 y la cámara cerca de −12. Al usar la utilería fuera del origen cambia también el cálculo de `rest` en `paint` para el nuevo punto de recogida.

## Luz y rendimiento

- Baja usa 640 × 360 y sombras de 512. Media usa 1280 × 720 y sombras de 1536. Alta usa 1920 × 1080 y sombras de 2048. El tamaño visible sigue la ventana. Una pantalla mayor puede ampliar el búfer.
- Conserva las semillas y comparte geometrías y materiales. La plaza y el salón usan instancias agrupadas por forma. Las fachadas y sus detalles usan lotes. El salón se construye al visitarlo. Para centenares de extras, crea versiones simplificadas por distancia antes de poblar una escena.
- Inspecciona `Flip.renderer.info.render` y mide en el equipo de grabación. La velocidad depende del navegador, GPU y resolución. Si el equipo se satura usa calidad baja, desactiva sombras y partículas. El renderizador por software de un servidor sirve para revisar cuadros, no para estimar la fluidez de una GPU de escritorio.
- Los mapas de sombra siguen al protagonista. La penumbra pintada bajo algunos elementos del decorado es estática. Las luces de faroles, el halo, los haces transparentes y las motas simulan dispersión. No hay trazado de rayos, simulación de fluidos ni colisión de tela por vértice.
- Las colisiones son límites y rectángulos sobre el suelo. Los edificios y el altar son decorados. Los caminos de montaje se escriben a mano. La marcha libre debe evitar las esquinas, los movimientos extremos y los obstáculos. La recogida del panel coloca la pieza seleccionada en el alcance previsto. Los proyectiles son efectos visuales sin daño ni física de impacto.

## Compilación y mantenimiento

`scripts/build.py` transforma los imports con nombre o espacio de nombres y las declaraciones exportadas de los módulos incluidos en cierres dentro de un script clásico. Si añades un módulo, insértalo en la lista después de sus dependencias y antes de sus consumidores. No admite imports dinámicos ni sintaxis de bundlers arbitraria. Conserva los marcadores de estilo y script de la plantilla.

`assets/three.min.js` contiene Three.js 0.180.0 junto con mergeGeometries y mergeVertices de BufferGeometryUtils. El global del paquete es FNLib. La licencia MIT está en `assets/THREE-LICENSE.txt` y en el HTML. El empaquetado normal no necesita un registro externo. Para regenerar sólo ese archivo de biblioteca con las versiones originales, en un directorio temporal con Node.js ejecuta

```bash
npm install --no-audit --no-fund three@0.180.0 esbuild@0.25.10
echo "export * from 'three';export {mergeGeometries, mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'" > deps.js
./node_modules/.bin/esbuild deps.js --bundle --minify --format=iife --global-name=FNLib --outfile=three.min.js
```

Copia también la licencia desde el paquete. Revisa los shaders si cambias de versión. Tras compilar, comprueba que el archivo contiene la licencia y se abre sin solicitudes de red. En la revisión visual mira los cuatro perfiles, la distancia al suelo, el filo y la mano de la espada, el instante anterior y posterior al agarre, la vista de los ojos y el arco al fondo. Comprueba pausa, retroceso, reinicio, ocultación de la interfaz y continuidad al volver a un instante anterior.
