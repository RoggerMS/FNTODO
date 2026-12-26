# Reparto y acciones por tiempo

Cada intérprete tiene su propio esqueleto, vestuario, cara y pista. En un módulo de la producción importa `Performer` desde `./choreography.js`. Para una aparición usa `new Performer(scene)`. No añadas un segundo protagonista si ya estás animando el primero con el director de la película.

## Una toma con utilería

Este ejemplo supone que `scene` es la escena de Three.js y que sus coordenadas coinciden con las del mundo. Construye una vez los intérpretes y los objetos, fuera del bucle de render. Pasa el tiempo local en segundos antes de dibujar el plano.

```js
import * as T from 'three'
import {Performer} from './choreography.js'

const gem = new T.Mesh(
  new T.OctahedronGeometry(.075),
  new T.MeshStandardMaterial({color:0x47fff2, emissive:0x158f99})
)
scene.add(gem)
const viajero = new Performer(scene, {position:[0,0,0], hood:true})
  .setEmotion('surprised').lookAt([-.31,.075,.38]).wait(1)
  .lookAt(null).pickUp(gem)
  .walkTo(0,0,2.24).putDown()
  .turnTo(Math.PI,.5).castMagic('fire',2)
  .setEmotion('determined').equipSword().pose('guard',1)

// Repite esta llamada por fotograma. Puedes saltar en ambas direcciones.
viajero.sample(5)
```

La toma dura `viajero.duration` segundos. En el ejemplo son 12,5 s. A los 5 s, el intérprete ha avanzado 1,12 m y sostiene la gema en `viajero.actor.grip`. Los estados instantáneos como `setHood(false)`, `setEmotion('worried')`, `lookAt(target)` y `equipSword(false)` afectan a los clips siguientes. Añade una espera para sostener una reacción. Al llegar al final de la pista queda en reposo con su configuración final. La llamada a `sample(t)` devuelve la instancia de `Actor`.

- `walkTo(x,y,z,style)` gira por el arco corto y avanza en línea recta a la velocidad de la marcha. Admite `walk`, `slow`, `fear`, `back` y `run`. También puedes usar `runTo(x,y,z)`. Encadena puntos despejados a nivel del suelo. Esta pista no calcula rutas entre obstáculos.
- `lookAt` copia la posición al montar el plano. Admite `[x,y,z]`, Vector3 u Object3D. Para seguir un blanco móvil calcula los ángulos en cada muestra con el control directo del rig.
- `pickUp` sitúa una pieza de radio aproximado 0,075 m en un punto alcanzable del suelo, a la derecha del actor. Cada recogida usa su propio Object3D, añadido previamente al mundo y sin parentesco con el rig. `putDown()` invierte el gesto en la ubicación actual. La pista sólo manipula la posición, por lo que puedes animar por separado el brillo y la rotación. Deja libre la mano derecha antes de usar la espada o un poder.
- `castMagic(kind,seconds)` concentra una esfera en la palma. Las variantes `fire`, `ice`, `arcane` y `aether` cambian el color. Admite también un color de Three.js. Para un proyectil independiente, muestrea la posición mundial de `actor.orb` en el instante de lanzamiento, crea una malla aparte en la escena y calcula su trayectoria a partir del tiempo transcurrido.
- `pose(name,seconds,controls)` aplica una acción y controles temporales. En modo `pose`, las marchas se ejecutan en el sitio. Usa `walkTo` para el desplazamiento. Para superponer habla y postura de espada, encadena `equipSword().pose('guard',1.4,{talk:true})`.

## Variaciones visuales

Mantén la cara redonda, el flequillo, el tono de piel, la capa índigo y el broche del viajero. La capucha le oculta ambos cuernos. Para la apertura de Valdoria deja la capucha puesta y las calles vacías. En capítulos posteriores puedes crear otra persona con parámetros propios.

```js
const exploradora = new Performer(scene, {
  position:[1.1,0,2], yaw:-1.2, size:.94, hood:false,
  horns:false, ears:true, skin:'#bc7950', hair:'#5b2d21',
  tunic:'#854635', cape:'#286d69'
}).setEmotion('confused').pose('wave',1.8).wait(3)
```

Esto conserva proporciones y corte de cabello. Para cambiar el peinado modifica la generación de mechones en `makeHead`. Para prendas nuevas añade las mallas al torso en `makeSuit`. Cada variante puede reutilizar las mismas acciones.

## Rig directo y poses

En el montaje principal puedes dirigir `Actor` sin crear una pista. Usa `actor.root.position`, `actor.root.rotation.y` y `actor.root.scale.setScalar(size)`. El origen es el suelo entre las botas, +Y arriba y +Z delante. La mano derecha está en −X. El viajero mide unos 1,85 m con capucha. Las rotaciones están en radianes.

```js
actor.update(t,{
  pose:'walk', hood:true, sword:true, talk:true, emotion:'worried',
  headYaw:-.25, headPitch:.06, gazeX:-.2, gazeY:.3
})
```

Para caminar en +Z mueve la raíz con `zInicial + t * Actor.speed.walk * size`. Usa el mismo reloj local en el movimiento y el ciclo de piernas. `move` entre 0 y 1 regula la amplitud de la marcha. El motor combina balanceo, torsión de las cinturas, fase de apoyo, impulso y flexión de rodillas. Los pies resuelven un plano horizontal.

- Poses de base y movimiento — `idle`, `look`, `walk`, `slow`, `run`, `fear`, `back`, `jump`, `crouch`, `kneel`, `sit`, `lie`, `wake`. El despertar dura 4 s. `sit` apoya al personaje en el suelo.
- Interacción y combate — `hands`, `wave`, `point`, `pickup`, `guard`, `attack`, `slash`, `thrust`, `hit`, `cast`. El ciclo de ataque dura 2,34 s. La recogida dura 3 s con contacto en 1,18 s. En modo directo conserva `holding:true` en la siguiente toma y coloca la pieza en `actor.grip.getWorldPosition(new T.Vector3())`.
- Expresiones — `neutral`, `happy`, `sad`, `angry`, `surprised`, `confused`, `scared`, `shy`, `worried`, `suspicious`, `tired`, `pain`, `determined`, `evil`. Ajusta `blink` y `mouth` de 0 a 1, `gazeX`, `gazeY` y `brows` de −1 a 1, `eyesOpen` de 0 a 1,4 y `pupil` de 0,4 a 1,4. `glow` activa el brillo ocular.
- Articulaciones — `armR` y `armL` elevan los brazos, `curl` cierra los dedos de 0 a 1 y `lean` inclina el torso. `target:[x,y,z]` resuelve la palma derecha con IK en coordenadas locales dentro de un radio de 0,494 m desde el hombro. Los nodos `actor.right` y `actor.left` exponen `shoulder`, `elbow`, `hand`, `thumb`, `fingers`, `hip`, `knee` y `foot`. Cada dedo tiene `knuckle` y `tip`. Para una corrección adicional anima estos nodos después de `update`.
- Primera persona — activa `first:true` para ocultar la cabeza. Tras actualizar el actor, coloca la cámara en `actor.eyes.getWorldPosition(camera.position)`. Para inspeccionar los guantes usa la pose `hands`, campo vertical de 70° e inclinación hacia abajo de 0,75 rad. Vuelve a `first:false` para planos exteriores.
