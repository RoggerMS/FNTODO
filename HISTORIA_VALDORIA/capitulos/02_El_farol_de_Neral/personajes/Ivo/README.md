# Ivo · El niño de la puerta

[Descargar el visor 3D](Ivo_3D.html?raw=true) · [Capítulo 2](../../README.md) · [Guion de Neral](../../guiones/N01-N22_Neral.md) · [El mismo plano al cerrar el capítulo 1](../../../01_El_enemigo/capturas/cierre/README.md)

Ivo tiene seis años. Cuando llega a Neral lo primero que vemos son los pies descalzos. Veintiún días después, las botas que le quedan grandes y la camisa remendada cuentan que alguien lo ha cuidado. La bufanda roja, el flequillo negro y los dos cuernos violetas permiten reconocerlo en las dos puertas.

[![Ivo en el visor de Neral](vistas/visor.jpg)](Ivo_3D.html?raw=true)

## Probar el modelo

Descarga **Ivo_3D.html** y ábrelo en Chrome o Edge con WebGL 2. Funciona sin conexión. Es un ensayo visual sin audio. Para ver los últimos pasos y el gesto de la puerta, selecciona **Llamar a la puerta**. La madera se oculta al girar al lado opuesto para que puedas examinar las manos.

- Arrastra para girar e inclinar la cámara. Usa la rueda para acercarte o pulsa la lupa para ver la expresión.
- Elige el vestuario, el movimiento y la expresión. Puedes pausar y arrastrar la barra de tiempo. **Girar 360°** funciona también en pausa.
- El botón de las cuatro esquinas oculta la interfaz. Vuelve con **Esc** o doble clic. **PNG** guarda el personaje con fondo transparente, sin el decorado de ensayo.

## Continuidad

| N01–N05 · Camino | N06 · Enfermería |
|---|---|
| [![Descalzo, barro en la cara y en la camisa](vistas/camino.jpg)](vistas/camino.jpg) | [![Perfil con las vendas bajo las perneras](vistas/vendas.jpg)](vistas/vendas.jpg) |
| **N07 · Las botas de Tom** | **N19 · Camisa remendada por Elna** |
| [![Paso con las botas grandes y las medias gruesas](vistas/botas.jpg)](vistas/botas.jpg) | [![Perfil, puños y medias](vistas/derecha.jpg)](vistas/derecha.jpg) |
| **Nudo, flecos y nuca** | **Primer plano** |
| [![Vista posterior](vistas/espalda.jpg)](vistas/espalda.jpg) | [![Mechones, cuernos y mirada](vistas/noche.jpg)](vistas/noche.jpg) |
| **Los dos últimos pasos hacia la puerta** | **Contacto de los dedos con la tabla** |
| [![Acercamiento](vistas/acercarse.jpg)](vistas/acercarse.jpg) | [![Manos en la madera](vistas/puerta.jpg)](vistas/puerta.jpg) |

## Reutilizar en el capítulo 2

[ivo.js](ivo.js) usa el esqueleto articulado de [Actor](../../../01_El_enemigo/FN/assets/actor.js). El origen está entre los pies, con +Y hacia arriba y +Z hacia la mirada. La altura hasta las puntas de los cuernos ronda 1,16 m. Los ojos, la boca, los dedos y la tela siguen el reloj del plano. La misma instancia cambia de ropa.

```js
import {createIvo} from './ivo.js'
import {atDoor,plank} from './door.js'

const ivo=createIvo()
scene.add(ivo.root)
ivo.update(t,{stage:'road',pose:'walk',emotion:'worried',gazeY:.45})
// Durante la prueba de N07, una sola bota y el otro pie vendado.
ivo.update(t,{stage:'care',bootL:true,emotion:'curious'})
```

Para el ensayo de N19 usa [door.js](door.js). Sitúa el plano interior de la puerta a `plank * ivo.root.scale.z` metros del punto de llegada. En cada fotograma llama a `const toma = atDoor(ivo, t)` y aplica `ivo.root.position.z = llegadaZ + toma.offset` en el eje de avance. El tiempo local va de −2 a 7,56 s. Los pasos preceden al primer golpe, que marca el segundo cero. Los cuatro contactos siguen los efectos originales de [lastPlea](../../../01_El_enemigo/FN/assets/finalCues.js). En el capítulo 1 solo se ven las manos y las mangas. Reservar el nombre para N04.

Desde esta carpeta ejecuta `python3 compilar.py` para regenerar el visor y `python3 verificar.py` para probarlo en Chromium con Playwright. Al editar el personaje compartido, vuelve a [compilar el capítulo 1](../../../01_El_enemigo/FN/README.md#editar-y-compilar) para actualizar el plano C494 y el ZIP de fuentes.
