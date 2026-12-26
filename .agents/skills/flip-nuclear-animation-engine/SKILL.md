---
name: flip-nuclear-animation-engine
description: Dirigir, animar y validar historias de Flip Nuclear con el viajero articulado, Valdoria, cámara en primera persona y Three.js. Usar para crear nuevos capítulos o modificar el estudio 3D en HTML autónomo.
---

# Flip Nuclear · Estudio de animación 3D

La entrega reproducible es un HTML de 16:9 que se abre en un navegador moderno con WebGL 2. Trabaja en los módulos de `assets/`. Conserva el archivo aprobado, los tiempos de las acciones ajenas al cambio y la licencia MIT de Three.js. Genera la nueva versión en otra carpeta cuando estés probando cambios. No necesitas un servidor para reproducirla.

## Preparación

Desde la carpeta que contiene este archivo ejecuta con Python 3.9 o posterior

```bash
python3 scripts/build.py ../salida
python3 scripts/verify.py ../salida/FlipNuclear_Engine_3D.html
```

El primer comando usa la biblioteca estándar. Crea el HTML y el ZIP de la skill a partir del código incluido, sin red. El segundo necesita Playwright para Python y Chromium. La reproducción del HTML no necesita Python, Playwright, npm, claves ni conexión. Para comprobar la navegación local directa en un navegador que la permita añade `--file`. Para inspección opcional añade `--frames ../revision`. Las capturas son pruebas internas.

## Preparar una escena

1. Lee [Dirección y montaje](references/direccion.md) y [Reparto y acciones](references/reparto.md). Define duración, intención de cada plano, posiciones, manos ocupadas y el espacio que verá la cámara. Mantén una sola instancia por actor y objeto.
2. Usa el protagonista existente de `assets/main.js` y `assets/actor.js`. La esfera de la cara, cejas, pelo negro, piel morena, broche, capucha índigo, guantes y capa con estrella identifican al viajero. La capucha oculta los cuernos. En el despertar conserva el misterio de la reencarnación y mantén Valdoria deshabitada.
3. Para otro personaje crea un `Performer` de `assets/choreography.js`. Configura vestuario, tono, cuernos, orejas y escala. La guía de reparto explica la pista, expresiones, mirada, controles de brazos, dedos y cinemática inversa. Para extender el esqueleto añade geometría bajo un nodo existente y anima sus rotaciones después de resolver la pose.
4. Elige `alley`, `city` o `palace` en `location()` de `main.js`. El callejón y la plaza comparten mundo. Ajusta `world.js` para luz, ambiente, niebla y límites. Edita `alley.js` y `city.js` para cambios de arquitectura. Mantén el volumen real de elementos que una cámara pueda rodear.
5. Edita `chapters`, `lines`, `shot(t)` y `movieCamera` en `director.js`. Cada fotograma se evalúa desde el tiempo en segundos. Para tomas programadas usa `CameraTrack`. En primera persona actualiza el rig antes de leer los ojos y oculta sólo la cabeza del sujeto de cámara. Mantén brazos y cuerpo activos.
6. Para agarrar un objeto usa `pickUp` y `putDown` o calcula una sola vez la posición de reposo y cambia a `actor.grip` al contacto. La espada y el cristal necesitan la misma mano. Ajusta los blancos en espacio local. Para nuevos poderes amplía `powers.js` y el selector `power` en `studio.js`. La mano aporta el punto de emisión y la malla del proyectil pertenece al mundo.
7. Distingue diálogos escritos, voz y sonido. `sound.js` contiene una partitura original sintetizada con Web Audio, campanas y pulsos de pasos. El estudio abre silenciado. La prueba no incluye voz grabada. Sincroniza acentos, subtítulos y acciones con el mismo reloj.
8. Ajusta calidad y límites de render según [Dirección y montaje](references/direccion.md). Compila, prueba y mira fotogramas reales antes de entregar. Para cambiar la historia, actualiza también las aserciones dependientes del guion en `scripts/verify.py`. Conserva los controles de integridad, agarre, marcha, aislamiento y rebobinado.
9. Entrega el HTML y la skill actualizada. Describe qué se verificó, qué requiere GPU y qué acciones quedan pendientes. Esta producción se graba desde el navegador. Mantén el área de grabación libre de controles y no exportes vídeo.

## Comprobación rápida

Con el HTML abierto, usa **Ver secuencia** o C. P pausa, R vuelve al inicio y las flechas avanzan o retroceden 1/30 s. Los botones bajo la línea de tiempo abren cada plano en pausa. Tab oculta o recupera la interfaz. F11 activa la pantalla completa del navegador. Para grabar desde el primer fotograma activa el audio o los subtítulos que quieras, pulsa F11, Tab y después C. La toma se detiene en su último cuadro.

En ensayo, elige una acción en Viajero. V cambia de vista, H cambia la capucha, F recoge o deposita la pieza preparada y E equipa la espada. Usa WASD, Mayús y Espacio para desplazarte, correr y saltar. Arrastra con el ratón para orbitar, botón derecho para desplazar el enfoque y rueda para acercarte. En Cámara libre, WASD desplaza la cámara. Para volver al encuadre original usa Restaurar estudio.
