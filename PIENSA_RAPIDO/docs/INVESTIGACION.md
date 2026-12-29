# Investigación y selección de herramientas

## Skills y repositorios revisados

| Proyecto | Licencia | Qué se aprovechó |
| --- | --- | --- |
| [VUXXE/cartoon-3d-short](https://github.com/VUXXE/cartoon-3d-short) | MIT | Arquitectura base: mundo 3D posado según el tiempo de cada fotograma, escenas con planos y cámaras, cadena de posprocesado (desenfoque, bloom, tono y color) y efectos de sonido sintetizados por código. |
| [remotion-dev/skills](https://github.com/remotion-dev/skills) | Sin licencia declarada en el repositorio; solo se siguieron recomendaciones | `ThreeCanvas` con tamaño explícito, animación guiada únicamente por `useCurrentFrame` y ausencia de animación propia dentro del bucle de render. |
| [Roblox Shorts Engine](https://guide.nocodehack.io/roblox-engine/) v1.16.0 | Apache-2.0 | Principios de dirección: curva de intensidad, un estímulo cada 1–1,5 s, plantar un detalle antes de cobrarlo, la cara antes que el cuerpo y planos de situación. El motor usa Blender y no se incorporó. |
| [Roblox What If Shorts](https://cwyz.com/skills/shorts-roblox-en) | Requiere iniciar sesión | Se revisó [celticmatheus/claude-shorts-roblox](https://github.com/celticmatheus/claude-shorts-roblox) (MIT), en el que se basa: narración en segunda persona, situación hipotética, final en bucle, voz con Edge-TTS y subtítulos por fragmentos. |
| [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) | Apache-2.0 | Convierte HTML en video. Se descartó porque duplicaría lo que ya hace Remotion. |
| [mohamedabubasith/basivo-toons](https://github.com/mohamedabubasith/basivo-toons) | MIT | Guías de encuadre, lente, movimiento de cámara y dirección de actuación. |
| [drawcall-ai/animate](https://github.com/drawcall-ai/animate) | MIT | Ideas de actuación, contacto y movimiento secundario del cabello. Requiere modelos ya riggeados, así que no se usó su código. |
| [cloudai-x/threejs-skills](https://github.com/cloudai-x/threejs-skills), [cesartevisual/threejs-skills](https://github.com/cesartevisual/threejs-skills), [iart-ai/webgl-animation-skills](https://github.com/iart-ai/webgl-animation-skills) | MIT | Referencias de buenas prácticas de Three.js, shaders y partículas. |
| [hackbuild/hackbuild-motion](https://github.com/hackbuild/hackbuild-motion), [PabloMesquida/three-procedural-locomotion](https://github.com/PabloMesquida/three-procedural-locomotion) | MIT | Referencias de IK y locomoción procedural. La locomoción incremental no sirve para saltar a cualquier fotograma, por eso se escribió un sistema propio que depende solo del tiempo. |
| [nirholas/motion](https://github.com/nirholas/motion) | Apache-2.0 | Orden de resolución de la pose del esqueleto. |
| [greensock/gsap-skills](https://github.com/greensock/gsap-skills) | MIT | Uso de las curvas de GSAP. |
| [rkstory1/shortcast](https://github.com/rkstory1/shortcast), [WinkLore/cartoon-shorts-kit](https://github.com/WinkLore/cartoon-shorts-kit), [kelano86/what-if-animation](https://github.com/kelano86/what-if-animation), [mromidev/claude-animated-shorts](https://github.com/mromidev/claude-animated-shorts) | MIT | Otros enfoques de cortos animados por código. Usan personajes 2D o formatos distintos. |
| [codesiddhant/3d-animator-lite](https://github.com/codesiddhant/3d-animator-lite) | Todos los derechos reservados | Descartado por su licencia. |

## Ejemplos publicados en X

Localizados a través de la recopilación [lookbkdev/awesome-ai-motion-videos](https://github.com/lookbkdev/awesome-ai-motion-videos):

- [Corto de acción en three.js con 31 planos](https://x.com/anstapnever/status/2125334916305231885)
- [Webtoon animado en three.js sin recursos externos](https://x.com/RezAIT00/status/2125625555328405599)
- [Mundo procedural en three.js con sonido generado](https://x.com/AndreiProvkin/status/2103919236653428985)
- [Paper Odyssey, recorrido en papel en three.js](https://x.com/xikhar/status/2129317488941048166)
- [Pip the butterflyfish, corto 3D en Blender](https://x.com/Kisalay_/status/2131504247506411712)
- [Corto animado en Blender con Python](https://x.com/marcthecreatorr/status/2136905911130046634)
- [Claude Pop, videoclip](https://x.com/donaldjewkes/status/2102801274173587569)

## Video de referencia

[Fall (2022) explicado](https://www.youtube.com/watch?v=9pCB0UJcKfc). Solo se pudo consultar la ficha del video; la descarga del metraje fue rechazada. Se tomó el concepto general de vértigo, aislamiento y duda con una historia, personajes y escenarios propios.

## Decisiones

- **Three.js + React Three Fiber + @remotion/three + Remotion** como única base de animación y exportación.
- **Rig procedural propio** con cinemática inversa de dos huesos: ambos personajes se evalúan en cualquier instante sin estado previo, imprescindible para previsualizar y exportar de forma idéntica.
- **Física determinista** (caídas balísticas y cables precalculados) en lugar de Rapier, para no tener que simular en orden.
- **GSAP** solo para curvas de aceleración.
- **Sin Drei ni Blender:** la geometría, los materiales y las texturas se generan por código y el acabado usa un posprocesado propio.
- **Sonido y música** sintetizados desde cero con numpy, sin bibliotecas de terceros.
- **Voz** con Edge-TTS y tiempos por palabra. Puede reemplazarse por grabaciones propias.
