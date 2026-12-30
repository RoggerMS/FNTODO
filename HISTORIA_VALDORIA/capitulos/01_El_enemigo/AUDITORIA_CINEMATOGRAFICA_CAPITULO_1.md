# Auditoría cinematográfica · Capítulo 1 · El enemigo

**Alcance:** solo `HISTORIA_VALDORIA/capitulos/01_El_enemigo/`.

**Base revisada:** `main` en `35c2797` (PR #32).

**Duración y montaje:** 35:56,20 · 33 escenas · 494 planos · 442 intervenciones.

Esta auditoría distingue las correcciones heredadas de los hallazgos de esta revisión. Los cambios de #27 y #31 cubren la torre, el mercado, los aplausos, los contactos y el cierre. #30 aporta el contacto de Ivo con la puerta; sus fuentes locales ya estaban incluidas en el ZIP. #32 reemplaza el anticipo del carruaje por la apertura del callejón y conserva literalmente la narración y el fallo de señal. No se repiten como trabajo nuevo.

| ID | Escena | Tiempo | Problema | Prioridad | Corrección | Estado | Evidencia |
|---|---:|---:|---|---|---|---|---|
| PERF-01 | 01 | 00:00 | La apertura ejecuta 806 draw calls y 645.051 triángulos en el fotograma inicial. | alto | Registrar el valor de referencia y vigilar las regresiones; optimización adicional pendiente. | pendiente | Chromium local, WebGL 2; `renderer.info.render` |
| PERF-02 | 05 | 03:21,80 | Plano de alta carga: 1.403 draw calls y 991.353 triángulos. | alto | Añadir un presupuesto automatizado con margen de regresión; reducir el coste base queda pendiente. | pendiente | [Fotograma](capturas/revision/rendimiento-escena-05.jpg) · medición WebGL |
| PERF-03 | 26 | 20:50,80 | Mayor pico medido: 1.878 draw calls y 1.130.681 triángulos. En calidad baja: 1.768 y 1.096.647. | crítico | Añadir una comprobación reproducible de draw calls y triángulos; investigar batching/LOD sin degradar a los protagonistas. | pendiente | [Fotograma](capturas/revision/rendimiento-escena-26.jpg) · calidad media/baja |
| PERF-04 | 29 | 22:51,80 | 972 draw calls y 690.493 triángulos en la toma muestreada. | medio | Incluirla en el presupuesto automatizado; optimización adicional pendiente. | pendiente | [Fotograma](capturas/revision/rendimiento-escena-29.jpg) · medición WebGL |
| QA-01 | 01–33 | montaje completo | No se obtuvo una ejecución integral automatizada en esta sesión; las pruebas se bloquearon al intentar invocar los scripts desde la raíz y el permiso ligado a ese intento impide repetirlos. La revisión manual del navegador cubre los 33 inicios, no todos los fotogramas ni las siete vistas de cada interacción. | alto | El HTML sí se abrió en Chromium local; se incorporó `performanceChecks.js` al verificador para la siguiente ejecución autorizada. Mantener sin marcar como verificado el barrido completo. | pendiente | Chromium: 33 escenas/494 planos presentes, 6 partes, 35:56,20; WebGL 2 activo |
| BUILD-01 | compilación | — | El compilador leía `door.js` e `ivo.js` desde el capítulo 2, fuera del alcance permitido para esta tarea. | alto | Añadir instantáneas versionadas bajo `FN/assets/`, apuntar la importación a `./door.js` y compilar solo desde el contenido del capítulo 1. | corregido y reconstruido | Fuentes copiadas del ZIP actual; reconstrucción del ZIP reproduce HTML y ZIP byte a byte |

## Revisión inicial y cobertura existente

- Se leyeron los guiones narrativo y técnico, la documentación del capítulo y la guía de pruebas.
- Se consultaron el issue #28 y los PR #27, #30, #31 y #32. El inicio vigente es el del callejón: farol, mariposa, recorrido continuo, viajero dormido, gotas, corte audiovisual de 0,8 s y la frase aprobada. No se reintroduce el carruaje como anticipo.
- El repositorio ya incluye verificaciones específicas de apertura, brazos, contactos, rutas, ciudad, cajas, frutas solares, aplausos, recuerdos, baúl y final. Deben conservarse sus umbrales.
- Se añadió un presupuesto de draw calls y triángulos para tres tomas de carga alta. No equivale a una optimización; los hallazgos PERF-01–04 siguen abiertos hasta bajar y medir el coste.

## Límites de esta revisión

El HTML local carga sin conexión aparente, muestra 33 escenas y seis partes, y crea un contexto WebGL 2. Las capturas de esta sesión son observaciones puntuales, no una comparación completa de antes/después. No se verificaron visualmente todas las interacciones desde las siete orientaciones ni cada movimiento a 30 Hz. Las pruebas integrales, la reconstrucción final del HTML/ZIP y el ensayo del editor deben ejecutarse antes de cerrar los hallazgos pendientes. No se declara resuelto aquello que no se volvió a medir.
