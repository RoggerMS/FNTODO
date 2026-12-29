# Encargo para Codex · Valdoria 01–05

> Encargo histórico de la parte 5. El [cuaderno de producción](../produccion/README.md) recoge el estado actual.

Trabaja en la versión actual de `RoggerMS/FNTODO`, dentro de `HISTORIA_VALDORIA`. Lee primero las instrucciones del repositorio, [el guion de la parte 5](../capitulos/01_El_enemigo/guiones/23-30_Parte_05.md), [las reglas de continuidad](../produccion/Continuidad.md) y [la guía del motor](../capitulos/01_El_enemigo/FN/README.md). Ejecuta las correcciones y programa la parte 5 completa. Conserva el montaje anterior salvo los ajustes especificados aquí. Si el repositorio ya avanzó, contrasta estos puntos con el código actual y conserva las mejoras ajenas.

El producto es una película animada en HTML 3D. El Estudio 3D sirve para ensayar y recorrer los escenarios. El espectador ve la secuencia completa sin conducir al protagonista. Mantén el aspecto cartoon, los modelos aprobados, el funcionamiento sin conexión, el editor, el modo limpio y la licencia de Three.js. No generar MP4 ni convertirlo en un juego.

## Referencia para localizar los cambios

La [versión de referencia](https://github.com/RoggerMS/FNTODO/tree/0071ec840b0e9a329e54f541f42840620afbf98a/HISTORIA_VALDORIA) suma 1124,8 segundos en 22 escenas. Las marcas absolutas siguientes corresponden a esa revisión. Si alargas el montaje, guíate por el número de escena y el segundo local. Los módulos mencionados están en `FN/assets/`.

| Escena | Tiempo de referencia | Revisar |
|---|---|---|
| 07 · Su primer contacto con la magia | 05:04,8 + 42,19–65 s | Quién mueve las peras y la manzana |
| 08 y 09 · Una ciudad conocida y El manga | 06:09,8–07:42,8 | Torre central, andamio, ropa y reconocimiento de la viñeta |
| 12 · Compartiendo el desayuno | 10:14,8 + 29,7–36 s | Ambos cuerpos al caminar y sentarse, sobre todo hacia 10:47,2 |
| 15 · Los demonios | 11:58,8 + 5,12–9,43 s | Añadir un detalle gráfico en el aviso ya existente |
| 22 → 23 | 18:44,8 antes de cambios | Lira lleva la diadema en la derecha, todavía no la ha entregado |
| 23–30 | Unos 5 min adicionales | Espejo, decisión, vuelta al tablado y primera frase improvisada |

## A. Resolver la confusión de la magia

Conservar la explicación de las frutas solares y el rescate que ya se hicieron. Las azules ascienden al sol por naturaleza. La manzana roja y las peras verdes obedecen al hechizo de Milo. El viajero imita una postura, se ilusiona y descubre que cayó en la broma. Todavía no ha controlado ninguna magia.

En la escena 07, tras las peras y antes de que él copie el gesto, añadir un intercambio corto.

> **Viajero** «¿Eso se aprende?»  
> **Milo** «Claro. Mi hija empezó a los seis con una arveja.»  
> **Piensa** «Bueno… si una niña puede, a ver qué tal me sale.»

Sustituye el pensamiento redundante sobre intentarlo, conserva «A ver… hizo así con los dedos» si queda aire. Deja que pruebe con la manzana y celebre demasiado pronto. Después del segundo «¡Lo hice!» abre el plano. Él baja y abre ambas manos. La manzana sigue arriba. Milo mueve un dedo, la fruta sigue ese dedo, se ve el hilo completo entre ambos y el viajero mira sus manos vacías.

> **Viajero** «Espera… ¿la estás moviendo tú?»  
> **Milo** «Desde el principio. ¿La vas a comprar o seguimos jugando?»

Teo se tapa la boca con el trapo. El viajero, avergonzado, puede conservar «Bueno… casi». La mano de Milo y la fruta deben permanecer juntas en el encuadre el tiempo suficiente para leer la causa sin audio. Evita que salga luz de la palma del viajero. No afirmes que el viajero es incapaz de aprender después.

**Atención al reloj.** `sequence.js` deriva la primera sección de la 07 a `solarScene`. Desde 42,19 s envía a `plaza.js` el tiempo local con 20 s restados en esta base. Revisa `plazaCues.js`, `plaza.js`, `solar.js` y esa conversión antes de añadir segundos. Actualiza planos, labios, efectos, movimientos y continuidad ambiental. No desplaces por error el rescate de la escena 11.

## B. Corregir a los dos amigos al sentarse

En la escena 12 revisar `friendship.js` (rama `isPay`), `market.js` (`seat1`, `seat2`, `crate`) y los obstáculos vecinos. En esta base el centro de cada asiento está cerca de (−14,84, −13,55) y (−15,82, −13,55) en X,Z. El cuerpo de cada cajón mide aproximadamente 0,72 × 0,61 m en planta, con herrajes fuera de ese volumen.

En torno a 32,4 s locales la raíz de Teo llega aproximadamente a (−14,77, −13,73), **dentro de la planta del primer cajón**. El viajero también entra de frente en el suyo antes de bajar la pelvis. Comprueba estos valores con las matrices reales y revisa si alguna caja adicional estorba. El diagnóstico viene de las trayectorias, no de una prueba visual.

1. Mantén los cajones presentes y visibles. Calcula un corredor libre por delante de ambos, con margen para botas, cadera, capa y el volumen de la persona que camina al lado. Respeta también la mesa, las cajas decorativas y los transeúntes.
2. Teo va primero hasta el asiento lejano. El viajero toma el próximo. Usa un pequeño desfase para que ninguno corte el paso del otro. Mantienen el pan en las manos.
3. Frenan delante del borde. Miran hacia atrás, pivotan con pasos reales, apoyan los pies fuera de la caja, flexionan rodillas y cadera y llevan la pelvis atrás hasta apoyar sobre la tapa. Las piernas no atraviesan la madera. Corregir el apoyo del cuerpo en el modelo, sin elevar toda la figura y dejar los pies flotando.
4. Mantén el apoyo en el cambio 12–13 y durante la conversación. Revisa también el movimiento inverso al salir en la 16. No resolverlo escondiendo la caja, cortando antes del contacto o desactivando la colisión.
5. Examina la toma normal y una vista lateral o cenital desde 29,7 s hasta dos segundos después del corte. Distingue el contacto permitido de pelvis sobre tapa de la penetración de piernas y pies.

## C. Reconstruir el séptimo campanario como edificio visitable

La broma «Seis y medio» necesita dos torres altas terminadas y una más baja, aún en obras, entre ellas. Respetar el hueco que deja el portal y el encuadre de la primera página. La torre debe aguantar una vuelta de cámara de 360 grados.

**Pista del código actual.** En `market.js` hay un grupo `towers` alrededor de (−8,67, 0, −30). Hay bloques, paneles oscuros y cilindros sobre sus caras. En `main.js` se oculta `filmSet.m.p` al salir de la película. Eso deja la arquitectura del mercado ligada a la disponibilidad de la escena. `sequence.js` coloca al obrero y sus cuerdas con varias coordenadas fijas. La calle de acceso y las viviendas de relleno están en `city.js`. Las zonas caminables están en `world.js`.

- Traslada la estructura estática del conjunto a la ciudad persistente o a un módulo compartido que pertenezca al mundo. Conserva una sola instancia visible en cada modo y separa a los actores temporales. Sincroniza el punto de referencia de cámara, andamio y edificio. Evita duplicar la plaza de la fuente o la basílica que ya existen en otros sectores.
- Levanta una base de piedra que llegue al suelo, acceso desde la calle, esquinas, puerta, vanos profundos, pisos y una caja de campanas abierta de verdad. Construye la campana en volumen con labio, interior, badajo, yugo, eje, travesaño y apoyos. Debe verse por el vano desde la calle y también de costado. Añade vigas y cubierta incompleta a la torre central. Mantén los dos remates completos a los lados.
- Reserva la huella del conjunto, la vista desde el mercado y un paso alrededor de la base antes de generar las casas de relleno. Reubica o elimina únicamente las viviendas del decorado que se solapen u obstruyan el acceso. Revisa sus obstáculos invisibles, el suelo y las fachadas que queden expuestas. Evita regenerar por azar barrios ajenos a esta corrección.
- Revisa en `world.allowed`, `constrain` y en los bloques de la ciudad el corredor estrecho hacia Z negativa. Debe ser posible caminar desde el mercado hasta la puerta y rodear la base en el Estudio 3D, además de usar cámara libre para inspeccionar la campana. No hace falta jugabilidad, misiones ni escaleras interiores transitables. El modo película conserva el recorrido dirigido.
- Cuelga la plataforma de vigas reales con anclajes independientes. Mantén cuerdas tensas, tablas con grosor, balde apoyado y línea de seguridad al arnés. Calcula los puntos desde el edificio y el andamio. La brocha toca una superficie alcanzable. El obrero y su equipo se ven también al inspeccionar el lugar en el estudio, aunque sea en una pose de trabajo de bajo coste.
- **Vestuario del obrero.** Camisa clara de lino remangada, chaleco corto de faena, pantalón de lona con remiendos, cinturón con herramientas, botas gastadas, pañuelo de cabeza, arnés y salpicaduras de cal en manga y rodilla. Sin capa, traje de fiesta ni uniforme de caballero. Apoya los pies en el tablón, flexiona las rodillas ante el balanceo, carga la brocha y pinta un arco del piso superior.
- Comprueba el plano desde el portal, la vista enmarcada por los dedos, la transición a tinta, la vuelta al color, la gota de pintura y la vista desde detrás del edificio. El trabajador debe reconocerse por el oficio incluso sin diálogo.

## D. Preparar el descubrimiento sin adelantarlo

En la escena 15, dentro del aviso ya existente, incorpora un pequeño dibujo lateral de un cuerno con sus tres franjas. Deja tiempo de lectura. Evita montar en ese instante un contraplano de su cabeza. Mantén el fallo digital del prólogo sin subtitular las palabras ocultas.

## E. Animar las escenas 23–30

Sigue [23-30_Parte_05.md](../capitulos/01_El_enemigo/guiones/23-30_Parte_05.md) para los diálogos, tiempos de ensayo, actuación y cámaras. Su contenido termina cuando Daro va a improvisar. Las líneas sobre el futuro de la serie que figuran en [Continuidad.md](../produccion/Continuidad.md) no son diálogos ni adelantos.

- Añade una quinta parte seleccionable, por ejemplo **05 · Al otro lado**, y escenas relativas a sus propios relojes. Revisa el índice de `cues.js`, las condiciones de `sequence.js` que ahora envían todo desde la 20 a `offer`, los elementos de `studio.html`, los controles en `main.js`, los personajes en `speech.js`, los efectos, el montaje y las pruebas. Añade los módulos al empaquetador en el orden correcto.
- Arranca exactamente en la pose final de `offer.js`. Reutiliza una sola diadema de `requisites.js`, con su arco y clavijas. Agrega los dos ojales y una cinta manipulable. Conserva las tres franjas violetas del viajero que ya genera `actor.js`. La cabeza con cuernos, la capucha y la diadema son tres elementos diferentes. La tela se levanta desde los bordes y libera el pelo antes de caer sobre los hombros. Ninguna punta atraviesa el tejido.
- El baño individual se conecta con el lateral de la tarima. Puerta, cerrojo, repisa, palangana y espejo deben mantener escala y posición. Es un interior breve. Usa un módulo separable, conserva una sola reproducción continua y la posibilidad de saltar a cualquier instante sin recargas ni perder el reloj.
- Resuelve el espejo con reflexión 3D o una segunda cámara reflejada sincronizada. Revisa la normal, el recorte del plano y el lado de cada mano. La vista de primera persona oculta a veces la cabeza del actor. Debe aparecer en el reflejo aunque se oculte para la cámara principal. Para equipos modestos se puede limitar la resolución y usar un plano sobre el hombro, conservando el reflejo. No sustituir por una foto o por una cabeza desincronizada.
- Mantén en un mismo encuadre los dos rojos sobre la repisa y las dos puntas violetas en el reflejo. La aparición se produce al descubrir la cabeza. Los cuernos nunca crecen a cámara. Comprueba también el instante inverso. Al abrir la puerta nadie puede ver los reales, ni siquiera de perfil o en un reflejo secundario.
- Teo llega con la cinta porque Lira olvidó entregarla. Mostrarla en su mano, al cruzar por la rendija, en los guantes y en el nudo. La capucha permanece cerrada cuando él acomoda el extremo. Lira, Teo y el público creen que ven utilería.
- Incorporar a Daro, actor humano que interpreta a Aldren, sin reutilizar la identidad visual definitiva del héroe real. Conservar a la madre y al niño del público de la plazuela. Hacer comprensible cuándo vuelven a la grada. No duplicar extras. Mostrar miedo y rechazo a los demonios en todas las especies de la ciudad.
- La línea de tiza y las barandas bajas ya se ven cuando Lira las señala en la escena 23. Mientras el viajero está dentro se terminan de desplegar las barandas y se instala el lienzo del río. Mantener el pasillo despejado. La espada es de madera, su arco de movimiento queda separado del protagonista y el colchón existe. Daro no ataca en este corte.
- Mantén la actuación facial de cada voz, los pensamientos sin boca, la memoria de Teo como recuerdo sonoro y la segunda indicación muda de «Mi cena» sin voz ni subtítulo. Para el público a coro, una sola entrada de voz guiada más animaciones desfasadas de los participantes. Para el primer «Mi cena» sincroniza la boca del niño con la del viajero. Si el motor de voz solo permite una pista, prioriza la voz del viajero. No usar voces que se interrumpan entre sí. El cristal permanece apagado y guardado. Tras «A mi mamá» respetar tres segundos sin locución.
- Deja a la historia respirar. Ajusta segundos donde haga falta, incluso si el total supera los veinte o veinticinco minutos. No ralentices acciones para alcanzar una duración. No reveles la reencarnación, la identidad del villano ni los sucesos futuros. No programes todavía la parte 6.

## F. Comprobación y entrega

1. Usa la fuente editable de `FN`. Trabaja con salida de prueba primero. Regenera los dos guiones automáticos desde los datos de escenas y el HTML y ZIP con los scripts del proyecto. Conserva los nombres enlazados por los README salvo migración coordinada. Respeta esta carpeta de producción, que contiene los documentos de autor.
2. Desde `HISTORIA_VALDORIA/capitulos/01_El_enemigo/FN`, contrasta las opciones de la versión actual de los scripts. El flujo de referencia para el resultado final es el siguiente.

```bash
node scripts/guiones.mjs
python3 scripts/build.py
node scripts/testSpeech.mjs
python3 scripts/verify.py
```

3. Extiende las pruebas que supongan cuatro partes, 22 escenas o la capucha puesta en todas las tomas. Revisa en el navegador la 07, 08–09, 11–13, 15–16, 22–23 y las ocho escenas nuevas. Repite desde el selector, desde el inicio y después de saltar al espejo, al principio, a la diadema puesta y de nuevo al espejo. Sin fugas de objetos, ropa ni audio entre escenas.
4. Recorre el mercado y el campanario en el Estudio 3D. Regresa al montaje sin perder el tiempo. Comprueba la vista en calidad baja y alta, la reproducción sin red, las voces y CC por separado, la pausa y el retroceso por fotogramas.
5. Entrega el enlace al HTML, duración final y puntos de revisión. Aporta capturas de la manzana con Milo, los dos apoyos en las cajas, las torres desde dos ángulos, el trabajador, el espejo con ambos pares de cuernos, la cinta y el último plano. Si no pudiste verificar algo visualmente, indícalo de forma explícita.

Mantén los cambios dentro del proyecto. No alteres la visibilidad del repositorio.
