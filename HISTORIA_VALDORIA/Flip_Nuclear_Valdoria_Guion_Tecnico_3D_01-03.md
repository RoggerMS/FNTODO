# Flip Nuclear · Valdoria
## ¿Qué pasaría si reencarnaras en un demonio?

**Guion de rodaje para HTML 3D · Partes 1, 2 y 3**  
**Duración prevista 05:50 · 16 escenas · 16:9 · Paso de edición 1/30 s**  
Historia en curso. El último plano enlaza con una escena futura. Esta entrega no resuelve el capítulo.

[Encargo](#encargo) · [Mapa y cámara](#mapa) · [Parte 1](#parte-1) · [Parte 2](#parte-2) · [Parte 3](#parte-3) · [Implementación](#motor) · [Pruebas](#pruebas)

<a id="encargo"></a>

## Encargo para el chat que programa

Implementa este guion en [RoggerMS/FNTODO](https://github.com/RoggerMS/FNTODO) sobre el motor existente. Lee el documento completo antes de tocar el montaje. Entrega una secuencia reproducible y editable en un HTML autónomo para navegador y deja los módulos fuente sincronizados. Conserva el editor, sus controles, el avatar aprobado, la geometría real y la licencia de Three.js. Trabaja en una copia de salida y mantén recuperable el montaje previo. Sin MP4, GIF, fondos prerenderizados, dependencias remotas ni publicaciones externas. No avances a la parte 4.

**Comprobación antes de compilar.** En la [revisión consultada](https://github.com/RoggerMS/FNTODO/tree/69744fed6bfad6b302110ea92230f0d1e5bace6f), el archivo de la raíz `FlipNuclear_Engine_3D.html` contiene una ciudad más amplia que los módulos sueltos de `.agents/skills/flip-nuclear-animation-engine/assets/`. En el HTML hay una calle de mercado, un objeto `carriage` y una tarima en la plazuela de los Juglares. Faltan en esa versión suelta de `city.js`. También difieren `world.js` y `main.js`. Compilar sin comparar puede borrar parte del escenario.

1. Lee las instrucciones del repositorio y comprueba la rama actual. Si ya se corrigió la divergencia, utiliza la versión actual. Si continúa, compara los bloques `modules["city"]`, `modules["world"]` y `modules["main"]` del HTML con los fuentes y traslada a los módulos los avances que falten, conservando las ediciones ajenas. Respeta las importaciones y exportaciones de los fuentes.
2. Genera primero una copia de prueba. Compara el mercado, el carruaje, los límites de movimiento, el fondo lejano y la tarima con el HTML de referencia. Los ZIP son candidatos para contrastar. El nombre de una carpeta no demuestra qué versión es la más reciente.
3. Programa por tramos consecutivos. Comprueba 0–60 s, luego 60–188 s y después 188–350 s. Al terminar, prueba las uniones, el avance y retroceso por fotogramas y el archivo sin red. Informa de qué funciona y qué permanece pendiente.

### Intención dramática

El primer humano que te salva pertenece a una orden que caza demonios. La gracia de la escena es que ambos se caerían bien incluso si nadie necesitara un rescate. Primero se hacen reír, después resuelven un problema juntos y por fin descubren que admiran al mismo héroe.

- **El viajero** cree que es humano. Ha nacido en un cuerpo de la raza demoníaca sin elegirlo. El antagonista es otra persona. No le asignes al viajero un crimen, una muerte predestinada, un nombre ni un papel de villano. Mantén ambos cuernos tapados, incluso en sombras y reflejos.
- **Teo** es un escudero genuinamente servicial. Cree en lo que le enseñaron. Cuando ofrece protección, lo dice de corazón. No pongas una mirada maliciosa ni un golpe musical siniestro.
- **Los espectadores** oirán un fallo en la introducción. Solo en la escena 15 entenderán qué lleva tres años aprendiendo Teo. No adelantes la respuesta con rótulos, retratos, carteles legibles, títulos del editor en la imagen limpia ni subtítulos.
- El manga se llama *Las crónicas del héroe sagrado*. El viajero reconoce una composición dibujada, no una melodía que hubiera oído al leer. Ningún flashback explica la reencarnación. La piedra repite lo que alguien dijo en voz alta. Que exista un registro más antiguo sigue siendo una hipótesis.

### Lectura y prioridades

Cada escena incluye una tabla de planos seguida de la acción y las voces en orden. Los códigos `Vnn` señalan entradas de voz. **Tiempos absolutos en segundos desde el inicio** con punto decimal, intervalos cerrados al inicio y abiertos al final. No empieces de cero en cada parte. Las etiquetas, horas y acotaciones no se pronuncian. Un pensamiento se escucha en la voz íntima del viajero y no mueve su boca. El narrador trata al espectador de tú.

Los tiempos son una propuesta de montaje para probar en el motor. Con una locución definitiva, ajusta primero respiraciones y silencios, después la duración del plano si hace falta. Conserva el orden causal y el contacto físico. No aceleres voces para entrar en una casilla. Cualquier cambio de tiempo debe mover también los gestos, efectos, subtítulos y pruebas asociados.

| Bloque | Tiempo | Objetivo visible | Cambio al salir |
|---|---|---|---|
| 1 · La piedra que te contestó | 00:00–01:00 | Entender dónde estás y evitar perder la única pista | El cristal va en el bolsillo. Confías en un desconocido. |
| 2 · En mi manga, esto no se movía | 01:00–03:08 | Comprobar que conoces la ciudad y conseguir comida | Eliges trabajar para conservar la pista. |
| 3 · El primero que te tendió la mano | 03:08–05:50 | Ganarte el desayuno y averiguar quién puede leer la piedra | Teo se convierte en tu aliado y te lleva a buscar a Lira. |

<a id="mapa"></a>

## Mapa, actores y reglas de cámara

Trabaja en metros con Y vertical, suelo de referencia en Y = 0, cámara perspectiva de 16:9 y campo de visión vertical en grados. Al abrir el montaje el viajero mira hacia +Z. Después de girarse sale hacia −Z. Al mirar en esa dirección, la izquierda del viajero es −X. La acera del puesto rojo está del lado del callejón. Verifica las posiciones con la geometría de la rama que realmente vayas a usar.

| Referencia | Punto o zona de partida | Puesta en escena |
|---|---|---|
| Despertar | Raíz (0, 0, 0). Gema (−0.31, 0.075, 0.38). | Mantén la mano derecha para la gema y la manga izquierda libre para Teo. |
| Salida | Eje X ≈ 0. Arco hacia Z ≈ −12. Viajero en Z ≈ −15.53 al segundo 30 si conserva la marcha inicial. | El pie se acerca al carril y se retira. La raíz nunca se mete debajo del carro. |
| Carruaje | Centro Z = −17.2, sentido +X. Rueda de nuestro lado cerca de Z = −16.27. | El conductor se proyecta hacia la derecha. Teo llega desde −X, tira hacia +Z y se queda junto al viajero. |
| Toldo rojo | Centro X = −5.6, Z = −12.3. Frente orientado a −Z. | Compradores en torno a Z = −13.7 a −14.5. Trabajar con Milo junto al extremo abierto. Evitar encajarlo entre un mostrador macizo y la fachada. |
| Cajas para sentarse | Lateral del puesto hacia −X, zona propuesta X ≈ −8.0 a −9.3 y Z ≈ −13.3. | Dos asientos bajos fuera de paso, de unos 0.34 m. Ajustar la pelvis y los pies al apoyo real. |
| Vista del techador | Desde el borde del puesto, hacia la abertura de la calle al otro lado del mercado, cerca de X = −8.7. | Comprobar línea de visión en primera persona. Si faltan las tres siluetas, construir tres remates 3D en profundidad. La torre baja lleva un tejadito provisional. No trasladar a los actores a otra plaza. |
| A los Juglares | Seguir −X por la acera, cruzar hacia −Z en la abertura X ≈ −30. Tarima cerca de (−31.5, 0.2, −31.5). | Salto temporal explícito en el plano de marcha. Llegar a la entrada de la plazuela, no al centro de la tarima. Lira solo se oye. |

### Cómo leer las cámaras de la tabla

- **C** es la posición mundial de la cámara y **A** el punto al que mira. En planos móviles, «ojos», «hombro», «guante» y «hebilla» son blancos 3D tomados después de actualizar las articulaciones. Las medidas de planos nuevos son puntos iniciales para ensayar, no una garantía de visibilidad.
- **Medidas relativas.** En los planos de dos personas, centrar entre los rostros a 2.2–3.1 m, altura de ojos media, 40–48°. Para un primer plano usar 0.85–1.35 m y 32–42°. Para un detalle usar 0.4–0.8 m y 28–42°. Ajustar con una prueba real al tamaño de cabeza cartoon. Distancia siempre al blanco. Acercarse desplaza la cámara en el espacio.
- **Eje de conversación.** En el puesto, encuadrar al viajero a la izquierda y a Teo a la derecha desde el lado del carril. Si cambian posiciones, mostrar el cambio en un plano abierto continuo. Para cruzar el eje, intercalar una vista frontal del objeto de interés y restablecer posiciones. Durante el rescate conservar el paso de izquierda a derecha.
- **Movimiento.** Un tramo de viaje continuo conserva la velocidad al atravesar claves. Frena solo para una mirada, una pausa o un contacto. Para un movimiento aislado se puede usar `u²(3−2u)` sobre el tiempo local normalizado. No interpolar entre dos planos separados por corte. Evitar bamboleo en diálogos. El balanceo al caminar nace de la marcha, con desplazamiento vertical de cámara menor de 2 cm.
- **Primera persona.** Usar los ojos reales y la orientación mundial del viajero. Ocultar solo su cabeza en esa vista. Conservar guantes, mangas, pecho y pies. Evitar que la cámara mire dentro de la capucha. Restituir la cabeza al cortar a otra cámara o al rebobinar.
- **Luz y aire.** Mañana de luz oblicua. Callejón frío, suelo húmedo, farol cian. El cambio de exposición hacia la calle tarda unos 0.6 s. Bajo el toldo entra luz roja reflejada sin teñir toda la escena. Un mismo viento desde el mercado mueve primero los elementos expuestos y después los resguardados. No mover todos los toldos a la vez.
- **Fondo.** Dejar aire sobre las cabezas y la franja inferior disponible para subtítulos. Comprobar que desde cada cámara haya oclusión correcta, que se vean los contactos y que el carro no tape una réplica importante. Mantener el ambiente urbano durante las pausas.

### Reparto y objetos

| Personaje | Aspecto y actuación | Trayectoria |
|---|---|---|
| Viajero | Modelo aprobado, piel morena, guantes oscuros, capucha índigo, broche dorado. Mira primero y actúa después. | Del suelo al arco, al puesto, a los cajones y finalmente tras Teo. |
| Teo | Variación del escudero, pelo rojizo, capa roja y túnica azul. Reacciona antes de pensar, se ríe de sí mismo. | Se distingue al fondo antes del tirón. Conserva una mancha junto a la oreja después de limpiarse. |
| Milo | Vendedor corpulento con delantal, bigote y paciencia limitada. Magia precisa, casi distraída. | Atiende en el extremo del puesto rojo, primero a la clienta y luego al viajero. |
| Bram | Conductor con sombrero. Una mano lleva las riendas. | Pasa una vez durante el rescate. La voz y los cascos se alejan en +X. |
| Madre e hija liebre | Una cesta de pan, orejas articuladas. La niña es curiosa. | Caminan juntas, esperan en el puesto vecino, aplauden y leen el aviso. La niña hace la única palmada. |
| Transeúntes | Clienta de peras, dos cargadores, elfa de pelo plateado, hombre del portal, repartidora y pregonero. | Entran por calles visibles, terminan su tarea y salen o quedan ocluidos. La elfa del bolso es distinta de Lira. |
| Techador | Silueta pequeña, cuerda tensa y cubo de pintura. | Solo en lo alto de la torre provisional. |
| Lira y una voz del público | La elfa pelirroja de capa verde se reserva para después. | Voces desde la tarima. Sin primer plano ni presentación anticipada. |


---

<a id="parte-1"></a>

# Parte 1 · La piedra que te contestó

**00:00–01:00 · Callejón de los Tintoreros y boca del mercado**

### 01 · 00:00–00:08,7 · Alguien duerme en el suelo

| Tramo | Segundos | Cámara 3D y punto de interés | FOV | Acción y punto de corte |
|---|---|---|---|---|
| C01 | 0.00–4.60 | Avance entre paredes. C (0.24,1.53,13.65) → (0.08,1.05,2.47). A pasa del farol al cuerpo. | 55→45° | Negro breve y roce de página. Mantener la curva de entrada existente. El cuerpo se reconoce antes de ver la cara. |
| C02 | 4.60–8.70 | Órbita de 180° por −X. Radio 2.48→2.03→2.48 m. Altura 1.05→2.35→1.37 m. A sube del pecho al rostro. | 45→53° | A 5.60 entra el fallo. A 6.40 se limpia. Gota a 6.48. Mano al suelo antes de estirar la rodilla. Terminar de pie. |

**Guion y actuación**

**Cámara y aire.** Un instante de negro. El roce de una página se funde con el aleteo de una tela tendida. Entramos por el callejón rozando el farol izquierdo. Una corriente de aire entra desde la calle del mercado, levanta una esquina de la capa y empuja dos hojas secas hacia nosotros. El viajero está de costado sobre los adoquines. Bajo la mejilla se ha formado una pequeña marca.

> `V00 · 0.10–5.60 s` **Narrador, con calma** —El chico que está a punto de salvarte la vida lleva tres años entrenando para matar a los…  

En «salvarte la vida» lo encontramos en el suelo. En el segundo 4.60 la cámara comienza la órbita.

**Glitch de audio e imagen · unos 0,8 s.** La intención es que el narrador siga hablando y el audio falle. Justo después de «los», sustituir el resto de la locución por dos breves repeticiones digitales de la última sílaba y una interferencia entrecortada a volumen de voz. Ajustar la duración a la locución para que no se oiga ninguna palabra oculta. La calle sigue sonando por debajo.

En el primer chasquido, dos franjas horizontales de la imagen se desplazan durante tres fotogramas. El subtítulo se distorsiona al llegar a «los…» y desaparece sin mostrar las palabras tapadas. La cámara continúa su órbita. El fallo afecta al espectador y el viajero no reacciona a él.

**Vuelta al ambiente.** Ya limpia la imagen, una gota del alero le cae en la oreja. Arruga la cara, sacude la cabeza y se incorpora apoyándose en la palma. El guante resbala un par de centímetros. Corrige el apoyo con el codo. Termina la vuelta de cámara al quedar de pie.

**Sonido.** Una rueda con un eje que chirría, muy lejos. Un pregón incomprensible. Nadie entra al callejón. No poner acento dramático al final de la frase. La incomodidad de la gota da el primer cambio de tono.

### 02 · 00:08,7–00:14,1 · Hace un segundo estaba en casa

| Tramo | Segundos | Cámara 3D y punto de interés | FOV | Acción y punto de corte |
|---|---|---|---|---|
| C03 | 8.70–11.70 | Corte frontal. C (0.32,1.49,1.63) → (−0.30,1.49,1.44). A rostro. | 40° | Una mirada a cada lado. Que la boca articule la pregunta. Bajar los ojos antes del corte. |
| C04 | 11.70–14.10 | Primera persona. Inclinación de 26° a 46° hacia abajo. A ambas palmas. | 70° | La mano viene al ojo, frena y baja. Mostrar el barro y terminar con un destello en el guante. |

**Guion y actuación**

> `V01 · 9.00–10.05 s` **Viajero, en voz alta, todavía ronco** —¿Dónde estoy?  

Busca una voz que le responda. A un lado, una puerta cerrada. Al otro, el farol. Baja la vista. Al pasar a primera persona intenta frotarse el ojo y frena al notar el cuero contra la cara. Gira las dos palmas, dobla los dedos.

> `V02 · 11.20–14.00 s` **Pensamiento** —Si yo estaba en mi cama… leyendo el manga.  

**Detalle.** La mano izquierda roza la derecha y deja una raya de barro en el guante derecho. Mantenerla en los siguientes planos. Ningún flashback muestra al protagonista en su habitación.

### 03 · 00:14,1–00:17,1 · El destello

| Tramo | Segundos | Cámara 3D y punto de interés | FOV | Acción y punto de corte |
|---|---|---|---|---|
| C05 | 14.10–17.10 | Tres cuartos bajo. C (−1.04,0.64,2) desciende hasta Y 0.23 y acompaña el ascenso. A gema → guante. | 48° | A 15.28 enlazar la gema a la mano. El pulgar se aparta, la palma se abre y se mantiene debajo. |

**Guion y actuación**

Al girar la palma, un reflejo turquesa le cruza los nudillos. Baja la vista para encontrar el origen. Hay una gema suelta en la huella seca que dejó su cuerpo, junto a la piedra mojada. Las demás incrustaciones del suelo son opacas.

> `V03 · 14.20–14.90 s` **Pensamiento** —¿Y eso?  

Se agacha. A los 15,28 segundos la levanta con la derecha. El brillo sube de golpe. Abre la mano por reflejo y la gema queda sobre la palma extendida.

> `V04 · 15.65–16.92 s` **Viajero** —¡Au! Está caliente.  

### 04 · 00:17,1–00:26,7 · La respuesta

| Tramo | Segundos | Cámara 3D y punto de interés | FOV | Acción y punto de corte |
|---|---|---|---|---|
| C06 | 17.10–21.70 | Seguimiento posterior del montaje original, C a 2.14→3.49 m detrás, Y 1.14→1.23. A hombro derecho. | 45→51° | Dejar que gire. Inicio de marcha a 18.25. Enseñar la mano por fuera de la silueta. La voz de la piedra frena los dedos. |
| C07 | 21.70–26.70 | Continuar sin corte. Deslizar el encuadre desde la mano hacia la salida. A sube a partir de 25.30. | 51→54° | Comprobar temperatura con el pulgar. Campanas desde 23.00. Primer indicio de toldo y contraluz. |

**Guion y actuación**

Desde la calle llega un «¡A un lado!» lejano. Se vuelve hacia la voz humana porque quiere pedir ayuda. Empieza a caminar. Inclina la mano derecha fuera del cuerpo para dejar caer la piedra.

> `V05 · 19.65–20.70 s` **Cristal, muy bajito, con la voz ronca de hace diez segundos** —¿Dónde estoy?  

Los dedos se cierran justo antes de soltarla. Sigue andando, pero mira de reojo su mano.

> `V06 · 21.05–22.45 s` **Pensamiento** —Esa es mi voz.  

El color desciende. Prueba la piedra con el pulgar. Ya puede apretarla sin dolor. Empiezan las campanadas. El eco de la calle gana presencia.

> `V07 · 23.00–26.55 s` **Pensamiento** —Si graba lo que oye… quizá grabó cómo llegué aquí.  

Mantiene la piedra en la mano hasta salir del callejón. El objeto ya tiene valor para él. La posibilidad de que exista una grabación anterior sigue sin comprobarse.

### 05 · 00:26,7–00:33 · El tirón

| Tramo | Segundos | Cámara 3D y punto de interés | FOV | Acción y punto de corte |
|---|---|---|---|---|
| C08 | 26.70–30.00 | Continuación del ascenso visual del original. A se eleva hacia las torres. Cámara detrás del viajero. | 54→59° | Última campana a 28.76. Entre 28 y 30 asoma la capa de Teo desde −X. La voz del vendedor queda a la izquierda. |
| C09 | 30.00–32.00 | Corte a ras de calle desde el lado del callejón. C aprox. (−0.25,0.48,−13.3). A puntera → rueda. | 45° | El caballo ya quedó a la derecha. La manga se tensa hacia 30.65. Bota retirada antes de 31.5. La rueda posterior cruza X = 0 hacia 31.82. |
| C10 | 32.00–33.00 | Primer plano de Teo desde el lateral de la acera. A mejilla. Inmóvil. | 38° | Salpicadura en la cara. Bajar 0.5 s el ambiente y recuperar sin perder el chirrido del eje. |

**Guion y actuación**

**Cámara.** La cámara sube por encima de su hombro hacia los campanarios. Se ve la calle entre los tejados. El toldo rojo se infla con una ráfaga. Las siete campanadas terminan en esa subida. El nombre de la ciudad se reserva para una conversación posterior.

**Voces que ya se entienden**

> `V08 · 26.85–29.45 s` **Milo, a la izquierda** —¡Dos por un cobre! ¡Las azules, dos por un cobre!  
> `V09 · 29.66–30.62 s` **Bram, desde el carro** —¡Ojo con la rueda!  

Los cascos pasan de izquierda a derecha. Una figura de capa roja que venía de la frutería ve al viajero distraído. Al bajar la cámara, el caballo ya ha pasado, pero el viajero está por pisar delante de la rueda trasera. Un muchacho lo agarra de la manga izquierda y lo tira hacia atrás. La rueda atraviesa el charco donde iba a poner la bota.

**Tres detalles en rápida sucesión.** Tela tensa. Rueda contra el adoquín. Barro en la cara del muchacho. El ruido de la ciudad se apaga medio segundo con el susto. La gema sigue en la derecha.

### 06 · 00:33–01:00 · El muchacho de la capa roja

| Tramo | Segundos | Cámara 3D y punto de interés | FOV | Acción y punto de corte |
|---|---|---|---|---|
| C11 | 33.00–39.00 | Reencuadre a plano de dos. Retroceder 0.85 m sin perder el agarre. | 40→46° | Bram se aleja. Teo suelta al viajero cuando recupera el equilibrio. |
| C12 | 39.00–45.00 | Primer plano de Teo. Desplazar el foco narrativo de la gota al guante con una leve inclinación. | 37° | La mano del viajero aparece en primer término. Dar aire a la risa. |
| C13 | 45.00–52.00 | Detalle oblicuo del pecho. C a 0.62 m. A bolsillo interior derecho. | 40° | Guardar la gema hacia 49.00. La tela la tapa antes de ocultar su geometría. Revisar el otro bolsillo. |
| C14 | 52.00–60.00 | Plano de dos abierto. Arco corto de 18° que termina mirando hacia el puesto. | 47° | Teo ofrece su mano. El viajero comprueba ambos sentidos. Empezar a caminar al final de la toma. |

**Guion y actuación**

El conductor se aleja sin parar. La tela que cubre una caja aletea en la parte trasera. Dejar libre la calzada detrás del carro.

> `V10 · 33.17–35.68 s` **Bram, ya de lejos** —¡Que tiene cuatro ruedas, muchacho! ¡Cuatro!  
> `V11 · 36.10–37.06 s` **Teo, sin soltarle la manga** —¿Estás entero?  
> `V12 · 37.80–38.70 s` **Viajero, mirándose de arriba abajo** —Creo que sí.  

Una gota de barro desciende por la nariz de Teo. El viajero se señala su propia mejilla para avisarle.

> `V13 · 40.10–41.60 s` **Viajero** —Tienes un poquito de…  
> `V14 · 43.00–44.20 s` **Teo, al limpiarse y ver el guante entero marrón** —Ah. Un poquito.  

Teo se ríe primero. El viajero suelta el aire y se ríe con él. Ahora ve que el chico se ha ensuciado por salvarlo. Quiere ayudarle.

> `V15 · 45.70–48.30 s` **Pensamiento** —A ver si tengo algo para limpiarlo.  

Toca el bolsillo interior con la izquierda. Nota el forro seco. Comprueba que el cristal ya está frío y lo mete con la derecha hasta el fondo. Presiona la tela por fuera para asegurarse de que no se va a caer. Busca en el otro bolsillo. Nada.

> `V16 · 51.10–52.90 s` **Viajero** —No tengo ni un pañuelo. Perdón.  
> `V17 · 53.45–57.40 s` **Teo** —Hay agua en el puesto. Ven, antes de que pase otro.  

Teo le ofrece la mano limpia. El viajero mira primero a ambos lados de la calle. Teo lo ve y sonríe. Caminan juntos por la orilla, hacia el toldo rojo, sin cruzar el carril.

---

<a id="parte-2"></a>

# Parte 2 · En mi manga, esto no se movía

**01:00–03:08 · Primer puesto de fruta y acera del mercado**

### 07 · 01:00–01:25 · Una calle que ya estaba despierta

| Tramo | Segundos | Cámara 3D y punto de interés | FOV | Acción y punto de corte |
|---|---|---|---|---|
| C15 | 60.00–85.00 | Cámara delante de la pareja, 2.6 m por delante en −X, altura 1.32. Retroceder con ellos hasta el puesto. | 48° | Una sola toma con dos pausas de marcha. La madre cruza en sentido contrario. Los cargadores siguen al fondo. Durante la pregunta deslizar el encuadre hacia la oreja y volver a Teo. |

**Guion y actuación**

**Una sola caminata, con dos pausas.** La cámara retrocede delante de los dos. El viajero se abre un poco para dejar pasar a una mujer con orejas de liebre y una cesta de pan. Su hija va agarrada al asa y, por mirar al viajero, casi se lleva por delante un poste. La madre la endereza sin interrumpir su conversación con una vecina. Una pareja de cargadores avanza por la acera opuesta, con un tablón largo al hombro.

> `V18 · 62.30–65.50 s` **Viajero** —Oye… gracias por lo de antes. ¿Cómo te llamas?  
> `V19 · 66.30–67.65 s` **Teo** —Teo. ¿Y tú?  

El viajero abre la boca. Una de las orejas de la mujer gira hacia el grito del vendedor mientras la otra sigue inclinada hacia la niña.

> `V20 · 70.60–72.86 s` **Pensamiento** —¿Acaba de mover una sola oreja?  

> `V21 · 74.30–75.03 s` **Teo** —¿Hola?  
> `V22 · 75.65–77.10 s` **Viajero** —Perdón. Me distraje.  
> `V23 · 77.52–79.36 s` **Teo** —Sí, eso ya lo vi.  

Antes de que consiga presentarse, Milo les alcanza un trapo mojado. Durante la acción se oye a la clienta pedirle a Milo «Medio kilo de peras, por favor». Teo queda a la espera de que le diga su nombre.

### 08 · 01:25–01:55 · La primera magia

| Tramo | Segundos | Cámara 3D y punto de interés | FOV | Acción y punto de corte |
|---|---|---|---|---|
| C16 | 85.00–92.00 | Corte al canto de mesa a Y 1.12. Viaje lateral de 0.55 m. A hilo → hueco bajo la fruta. | 43° | Mostrar la mano pasar por debajo. El trapo gotea al suelo al fondo. |
| C17 | 92.00–99.00 | Plano medio de Milo hacia la clienta. A dedos y después bolsa. Evitar primer plano del techo. | 42° | Tres peras cruzan separadas. La última tropieza y el codo completa el movimiento. |
| C18 | 99.00–106.00 | Sobre el hombro del viajero, encuadre cerrado que excluye la mano de Milo. A manzana roja. | 35° | Establecer contacto visual → imitar dedos → levantar la manzana. La voz llega tras el movimiento. |
| C19 | 106.00–115.00 | Alejar C 1.25 m y abrir hacia Milo. Acabar con los tres rostros legibles. | 35→45° | Revelar quién levita la manzana. Dos barridos cortos y risa contenida. La fruta baja antes de cortar. |

**Guion y actuación**

**Lugar.** Debajo del toldo rojo la luz se vuelve cálida. En la mesa hay una balanza, tres cestas y una palangana. Desde el borde del toldo cuelga un lazo a la altura de su codo. Una fruta azul flota dos dedos por encima de las demás, sujeta por el rabito a un cordel. El viajero le pasa la mano por debajo buscando un soporte.

> `V24 · 88.25–92.50 s` **Milo** —Si vas a soltarla, cierras el puño. Que ayer perdí seis.  

Teo se limpia la cara. Teo escurre el trapo junto al poste. Milo pesa las peras sin dejar de atender a la clienta. Al cerrar dos dedos, levanta tres frutas a la vez y las hace entrar una a una en su bolsa. Una pera se atasca en el borde. Milo la empuja con el codo, aburrido.

> `V25 · 99.10–101.82 s` **Pensamiento** —A ver… hizo así con los dedos.  

El viajero copia el gesto apuntando a una manzana roja de la mesa. Un segundo de concentración. La manzana sube lentamente. Él abre la boca, emocionado.

> `V26 · 104.55–105.55 s` **Viajero, en un susurro** —Lo hice.  

La cámara se abre. Al otro lado de la mesa, Milo tiene los dedos levantados. Mueve la manzana de lado a lado. El viajero la sigue con la cabeza.

> `V27 · 110.05–112.80 s` **Milo** —¿La vas a comprar o seguimos jugando?  

Teo se tapa la boca con el trapo. La clienta se marcha con sus peras. La manzana vuelve al mismo sitio.

### 09 · 01:55–02:22 · ¿En qué ciudad estoy?

| Tramo | Segundos | Cámara 3D y punto de interés | FOV | Acción y punto de corte |
|---|---|---|---|---|
| C20 | 115.00–121.00 | Plano general de calle entre dos postes, C a altura del pecho. Paneo en dirección del hombre. | 48° | La elfa ilumina su bolso. Esperar a que se aparte para abrir el portal. Cae el sombrero. |
| C21 | 121.00–129.00 | Primera persona desde el borde exterior del toldo. A mano → vacío del portal → torre central. | 62° | Cerrar el óvalo tras recuperar el sombrero. Seguir la mirada hacia arriba. Mantener las torres despejadas. |
| C22 | 129.00–139.00 | Plano medio lateral de amigos, con Milo un paso más atrás. | 43° | El viajero pregunta sin perder de vista el tejado. Teo contesta. Milo interviene sin levantar la vista. |
| C23 | 139.00–142.00 | Contrapicado desde la mirada del viajero. A remate de madera entre las otras dos torres. | 34° | El viento descubre el tejadito. Sostener su silueta dos segundos. |

**Guion y actuación**

Pasa una elfa de pelo plateado con una pequeña esfera luminosa que alumbra el interior de su bolso mientras busca una moneda. Detrás, un hombre apurado se mete en un portal ovalado. El portal se cierra, vuelve a abrirse a la altura de una mano y recoge el sombrero que se le cayó. Ninguno de los vendedores interrumpe su trabajo.

**Cámara.** Primera persona. Seguimos la mano del portal hasta que se cierra. A través del hueco que deja aparece la torre más baja, encajada entre dos altas. El viajero se desplaza medio paso hacia el borde del toldo para ver mejor.

> `V28 · 125.70–128.65 s` **Pensamiento** —Esas dos torres… ¿y la chiquita en medio?  

> `V29 · 129.17–132.58 s` **Viajero** —Teo, una pregunta medio rara. ¿Cómo se llama esta ciudad?  
> `V30 · 132.95–133.76 s` **Teo** —Valdoria.  
> `V31 · 134.15–135.88 s` **Viajero** —¿La de los siete campanarios?  
> `V32 · 136.05–139.25 s` **Milo, desde la balanza** —Seis y medio. El alcalde todavía nos debe medio.  

Una ráfaga levanta el borde del toldo. La torre pequeña termina en un tejadito de madera provisional. Darle dos segundos a la silueta. La broma del «medio» explica por qué el viajero recuerda esa composición.

### 10 · 02:22–02:46 · Una página de papel

| Tramo | Segundos | Cámara 3D y punto de interés | FOV | Acción y punto de corte |
|---|---|---|---|---|
| C24 | 142.00–148.00 | Plano de perfil que incluye manos y límite de la calzada. Acompañar medio paso atrás. | 46° | Teo toma la manga por segunda vez. Componer un cuadro con los dedos sin tapar el tejado. |
| C25 | 148.00–158.00 | Corte subjetivo a las torres. Después inserto más cerrado desde el mismo eje óptico, A cubo. | 42→22° | Cuando el cubo se inclina, mantener 0.6 s la composición en tinta. Restituir color en el mismo ángulo. El cubo vuelve y cae una gota. |
| C26 | 158.00–166.00 | Plano corto del viajero. Acercarse 0.16 m al ver que reconoce el lugar. | 36° | Teo mira arriba y luego a él. Dejar dos segundos finales de felicidad sin palabras. |

**Guion y actuación**

El viajero se pone a la altura desde la que recuerda la ilustración. Levanta los índices y pulgares formando un rectángulo. Un paso a la izquierda, otro medio hacia atrás. Teo, por precaución, vuelve a agarrarlo de la manga antes de que pise el carril.

> `V33 · 144.10–147.65 s` **Viajero, muy bajito** —En la primera página… había un tipo colgando de ahí.  

Señala el tejadito. En lo alto, un techador diminuto cuelga de una cuerda con un cubo de pintura. Balancea las piernas para acercarse a la pared. La imagen pasa un instante a tinta en blanco y negro. El cubo queda inclinado exactamente como en el recuerdo. Regresamos al color. Una gota blanca cae sobre la nariz de una estatua.

> `V34 · 148.50–157.78 s` **Narrador** —Te pasaste meses leyendo Las crónicas del héroe sagrado. Y cada vez que volvías al primer capítulo te preguntabas si ese pobre tipo habría conseguido terminar el techo.  

> `V35 · 158.57–159.52 s` **Viajero** —Sigue ahí.  

Teo mira al techador. Después lo mira a él, desconcertado.

> `V36 · 161.00–163.12 s` **Pensamiento** —Estoy dentro de mi manga.  

Dejar que sonría. Dos segundos de alegría, sin amenaza, sin voz de narrador. Se oye el mercado entero otra vez.

### 11 · 02:46–03:08 · La primera decisión en Valdoria

| Tramo | Segundos | Cámara 3D y punto de interés | FOV | Acción y punto de corte |
|---|---|---|---|---|
| C27 | 166.00–171.20 | Tres cuartos del viajero desde el borde del puesto, recorrido de 20° hacia su sonrisa. | 41° | La mirada busca el puente imaginado. El hambre lo interrumpe a 171.20. No mostrar el tesoro. |
| C28 | 171.20–176.30 | Abrir a los tres, breve inclinación al estómago y vuelta al rostro de Teo. | 48° | Teo busca el ruido debajo de la mesa. La repartidora entra por el lado libre y arrastra la mirada. |
| C29 | 176.30–188.00 | Detalle del bolsillo y contraplano de Milo, con un corte motivado por el golpe de caja a 181.0. | 40° | Palpar sin sacar la piedra. Hacer visible la necesidad de Milo antes de ofrecer ayuda. Terminar en la cuerda. |

**Guion y actuación**

> `V37 · 166.10–171.20 s` **Pensamiento, acelerándose** —Si esto es Valdoria… sé dónde está la espada enterrada. Y debajo del puente hay un cofre con…  

El estómago le ruge. Milo levanta la cabeza. Teo mira debajo de la mesa.

> `V38 · 171.85–173.01 s` **Teo** —¿Eso fuiste tú?  
> `V39 · 173.30–175.96 s` **Viajero** —Estoy tratando de que no vuelva a pasar.  

Huele el pan caliente de la cesta que lleva una repartidora junto al puesto. Da un paso tras ella y busca dinero. Encuentra el cristal. Lo palpa por encima de la tela y se detiene.

> `V40 · 176.92–181.06 s` **Pensamiento** —Podría venderlo… ¿y si ahí quedó grabado cómo volver a mi casa?  

Aparta la mano. Ve a Milo intentando acomodar una caja con la cadera mientras sostiene la balanza.

> `V41 · 181.73–185.45 s` **Viajero** —Señor, ¿le ayudo a descargar a cambio de algo para comer?  

Milo le da un rápido vistazo a las botas, las manos y la caja.

> `V42 · 186.16–187.74 s` **Milo** —¿Sabes hacer un nudo?  

---

<a id="parte-3"></a>

# Parte 3 · El primero que te tendió la mano

**03:08–05:50 · Desde la frutería hasta la entrada de la plazuela de los Juglares**

### 12 · 03:08–03:50 · Se escapa el desayuno

| Tramo | Segundos | Cámara 3D y punto de interés | FOV | Acción y punto de corte |
|---|---|---|---|---|
| C30 | 188.00–197.00 | Plano medio de Milo que baja siguiendo el cordel desde los frutos a la clavija. | 44° | Establecer los extremos y la dirección de la fuerza. El nudo cede un poco con cada ráfaga. |
| C31 | 197.00–205.00 | Plano entero, ligero contrapicado, Y 0.77. A manos → bota → cara. | 49° | Milo transfiere la carga, suelta después de que los dedos se cierran. Apoyo sobre zona mojada y corrección de peso. |
| C32 | 205.00–213.00 | Plano general bajo el toldo, A bucle que se suelta. Subir con la fruta y abrir a Teo. | 51° | La niña señala. Mantener en la misma toma las dos manos del protagonista sujetando el cabo. |
| C33 | 213.00–222.00 | Lateral abierto desde el carril despejado. C fija hasta que Teo aterriza, luego pequeña corrección vertical. | 47° | Primer salto fallido. Teo sube a un cajón. El viajero sigue la sombra, engancha el lazo que cuelga del toldo con el codo y baja el borde. |
| C34 | 222.00–230.00 | Detalle de captura a la altura de las manos, abrir hasta la niña en segundo término. | 40→48° | Teo recibe la fruta. Nudo asegurado antes de liberar la cuerda. Palmada, descenso y reverencia. |

**Guion y actuación**

Milo señala el cordel enrollado en una clavija. Un extremo pasa por los rabitos de una docena de frutas azules. El otro está a punto de soltarse del poste. El toldo inflado acaba de aflojar el nudo.

> `V43 · 188.94–194.74 s` **Milo** —Sujeta aquí mientras cambio la cuerda. Si no se escapa ninguna, te doy un pan con queso.  
> `V44 · 195.10–196.92 s` **Viajero** —¿Solo sujetar esto? Trato hecho.  

Toma el cabo con ambas manos. La tensión tira de sus brazos hacia arriba. Las suelas patinan un poco sobre el agua que Teo dejó al escurrir el trapo. Planta la bota izquierda contra el pie del puesto y aguanta.

> `V45 · 201.49–203.43 s` **Pensamiento** —Ah. Por eso las amarran.  

Un bucle se abre y una fruta asciende. La niña de orejas de liebre, ahora junto al puesto vecino, la señala. El viajero mira sus dos manos ocupadas. Ve a Teo guardar el trapo.

> `V46 · 207.90–208.98 s` **Viajero** —¡Teo, la azul!  
> `V47 · 209.51–210.59 s` **Teo, mirando las doce** —¡¿Cuál de todas?!  
> `V48 · 210.95–212.05 s` **Viajero** —¡La que se va!  

Teo salta. Falla por muy poco. Ve un cajón junto al poste y se sube. El viajero mira la sombra de la fruta deslizándose por el toldo. Engancha con el codo un lazo que cuelga del borde del toldo sin soltar el cabo y tira hacia abajo. La tela se inclina. La fruta sube pegada a la cara inferior de la tela, siguiendo la pendiente hasta las manos de Teo, que ya está de pie sobre un cajón. Milo aprieta el nudo nuevo.

**Sonido.** Una sola palmada de la niña. Los demás siguen comprando. Teo baja con la fruta abrazada al pecho y hace una pequeña reverencia exclusivamente para ella.

### 13 · 03:50–04:21 · La mitad con más queso

| Tramo | Segundos | Cámara 3D y punto de interés | FOV | Acción y punto de corte |
|---|---|---|---|---|
| C35 | 230.00–237.00 | Plano sobre mesa. C a 0.85 m. A nudo → caja de hojalata → pan. | 40° | Milo comprueba la cuerda dos veces. Teo devuelve la fruta. El pan llega a las manos del viajero. |
| C36 | 237.00–242.00 | Plano medio con Teo alejándose al fondo. Lento cambio de atención del pan a Teo. | 41° | El viajero detiene el mordisco. Esperar la llamada antes de que Teo se vuelva. |
| C37 | 242.00–252.00 | Detalle de la partición y plano de dos a la misma altura. Ver ambas porciones. | 38→44° | Separar las dos mitades en el contacto. Duda breve y entrega de la que tiene más queso. Se sientan antes del diálogo íntimo. |
| C38 | 252.00–261.00 | Subjetiva corta del pan con el mercado detrás. Volver a su rostro al salir vacía la mano. | 53→39° | Tras «mamá», sostener tres segundos de ambiente. La cantimplora entra por el lado de Teo. |

**Guion y actuación**

Milo prueba el nudo con dos tirones, saca su almuerzo de una caja de hojalata y cumple el trato. Pan redondo, todavía tibio, con una loncha de queso que sobresale por un lado. El viajero se lo acerca a la boca. Teo le devuelve a Milo la fruta, recoge su bolsa de cuero y se prepara para marcharse.

> `V49 · 237.08–240.13 s` **Pensamiento** —Si no la atrapaba, yo me quedaba sin comer.  

> `V50 · 240.48–241.80 s` **Viajero** —Oye, Teo. Espera.  

Parte el pan. Mira las dos mitades. Vacila apenas un instante antes de ofrecerle la que tiene más queso.

> `V51 · 244.76–245.95 s` **Teo** —Era tu pago.  
> `V52 · 246.24–248.59 s` **Viajero** —Y tú hiciste la mitad del trabajo.  
> `V53 · 249.03–250.65 s` **Teo, aceptando** —La parte difícil, además.  

Se sientan en dos cajones vacíos junto al costado del puesto, fuera del paso. Teo le hace sitio con el codo. Antes de morder el pan, el viajero lo encuadra un instante con el mercado al fondo. Busca por costumbre el teléfono en el bolsillo del pantalón. Saca la mano vacía.

> `V54 · 255.16–257.75 s` **Pensamiento, con una pequeña sonrisa que se le apaga** —Esto se lo habría mandado a mamá.  

Dejar tres segundos de ambiente. Teo ve el cambio en su cara y le acerca la cantimplora sin preguntar.

### 14 · 04:21–04:50 · El oficio de Teo

| Tramo | Segundos | Cámara 3D y punto de interés | FOV | Acción y punto de corte |
|---|---|---|---|---|
| C39 | 261.00–267.00 | Inserto a 0.55 m del bordado, A sol → cara del viajero. | 34° | Teo sostiene todavía la correa hasta que el viajero sujeta el recipiente. La vista sigue el hilo suelto. |
| C40 | 267.00–279.00 | Plano medio de Teo, contrapunto con el hombro del viajero. Cámara a la altura de ambos sentados. | 39° | Teo levanta el pecho, hace una pausa involuntariamente solemne y remata «dos veces». |
| C41 | 279.00–290.00 | Plano de dos estable, acercamiento final de 0.14 m. | 43° | Se ríen y bajan la voz al hablar del puente. Dejar terminar la respuesta sin distraer con extras. |

**Guion y actuación**

Al recibir la cantimplora, el viajero distingue en la correa un bordado de una espada sobre un sol de ocho puntas. El hilo de un borde está suelto. Acerca el emblema para verlo mejor.

> `V55 · 263.14–266.85 s` **Viajero** —¡Yo conozco esa espada! ¿Eres de la Orden del Sol?  
> `V56 · 267.25–268.78 s` **Teo, enderezándose** —Escudero. Tercer año.  
> `V57 · 269.26–271.15 s` **Viajero** —¿Y has conocido a Aldren?  
> `V58 · 271.48–275.47 s` **Teo** —Lo vi una vez. Me pidió que me hiciera a un lado.  
> `V59 · 275.81–276.48 s` **Viajero** —¿Te habló?  
> `V60 · 276.65–279.39 s` **Teo, orgullosísimo** —Dos veces. A la primera no lo escuché.  

Los dos se ríen con la boca llena. El viajero ha encontrado a alguien tan fanático del héroe del manga como él. Se anima a contarle lo que más le gusta de Aldren.

> `V61 · 280.87–286.30 s` **Viajero** —Mi parte favorita es cuando se mete solo en el puente para que crucen las familias.  
> `V62 · 286.83–289.16 s` **Teo** —La mía también. Por eso entré.  

Hacer una pausa breve. El orgullo de Teo es sincero.

### 15 · 04:50–05:14 · Un consejo entre amigos

| Tramo | Segundos | Cámara 3D y punto de interés | FOV | Acción y punto de corte |
|---|---|---|---|---|
| C42 | 290.00–295.00 | Mirada sobre el hombro hacia la niña. Paneo corto hasta el cartel que se despliega. | 46° | Introducir por primera vez la silueta de cuernos. El pregonero cuelga el cartel a la vista de la madre. |
| C43 | 295.00–301.00 | Volver al mismo eje de los cajones. Plano cercano de Teo. | 38° | Conservar el tono amistoso. El público relaciona la frase con el fallo inicial sin repetir el efecto. |
| C44 | 301.00–314.00 | Plano de dos algo más cerrado. A mano sobre el hombro → rostro aliviado. | 41° | El viajero devuelve el agua. Teo la guarda, pregunta el nombre y espera. Mantener las manos despejadas. |

**Guion y actuación**

La niña de orejas de liebre deja de jugar. Junto a la esquina, un pregonero acaba de desplegar una lámina de la guardia con la silueta de dos cuernos. Su madre se agacha para leerle la advertencia. El viajero sigue la mirada de la niña.

> `V63 · 293.44–294.92 s` **Viajero** —¿Hay demonios por acá?  
> `V64 · 295.12–299.27 s` **Teo** —Eso dicen. Nos tienen entrenando para cazarlos desde el primer día.  

Teo habla con la misma naturalidad con que hace un momento le prestó la cantimplora. Ve que el viajero mira la lámina y supone que tiene miedo. Le toca el hombro para tranquilizarlo.

> `V65 · 301.24–305.39 s` **Teo** —Si alguna vez ves uno, tú corre hacia mí. ¿Ya?  
> `V66 · 305.97–306.61 s` **Viajero, aliviado** —Ya.  

El viajero le devuelve el agua. Teo guarda la cantimplora y se termina el pan.

> `V67 · 309.46–312.71 s` **Teo** —Oye, al final no me dijiste cómo te llamas.  

El viajero toma aire para responder. Nada de ojos rojos, sombras siniestras o música de traición. En este momento los dos se sienten más seguros juntos.

### 16 · 05:14–05:50 · Alguien que entiende de cristales

| Tramo | Segundos | Cámara 3D y punto de interés | FOV | Acción y punto de corte |
|---|---|---|---|---|
| C45 | 314.00–319.00 | Detalle del pecho. Luz breve a través de la tela. C a 0.68 m. | 39° | Dos pulsos a 314.2 y 314.7. El viajero cubre el bolsillo. La gema repite V01 antes de abrir el bolsillo. |
| C46 | 319.00–331.00 | Plano de dos desde el lado de Teo. A abertura del bolsillo y ojos del escudero. | 42° | Sujetar la gema dentro del bolsillo. Teo se acerca a escuchar. Al mencionar a la elfa, señalar el camino. |
| C47 | 331.00–337.00 | Cámara lateral que gira detrás de los dos al incorporarse. Seguimiento hacia −X. | 49° | Cerrar el bolsillo antes de ponerse de pie. Teo avanza primero. El poste o el paso de una cesta tapa brevemente el cuadro. |
| C48 | 337.00–345.00 | Corte en el mismo paso a la entrada de la plazuela de los Juglares, X ≈ −30. Desde la acera acompañar el cruce hacia −Z. | 51° | Han recorrido parte de la calle fuera de campo. Ver ambos lados antes de cruzar. Tres golpes en la tarima. Las voces llegan desde delante. |
| C49 | 345.00–350.00 | Seguimiento a 2.35 m detrás, altura 1.26. A hombros → borde de la tarima. | 48° | Teo acelera. El viajero alarga el paso. Cerrar a 350 con un pie en avance y espacio hacia la plaza. Sin negro ni rótulo final. |

**Guion y actuación**

El cristal emite dos pulsos contra el pecho del viajero. Reconoce la vibración anterior y lo cubre con el guante para amortiguarlo. El murmullo viene de dentro del bolsillo.

> `V68 · 316.00–317.05 s` **Cristal, con su propia voz** —¿Dónde estoy?  

Teo se inclina.

> `V69 · 318.62–320.68 s` **Teo** —Ya te dije. En Valdoria.  
> `V70 · 321.03–322.56 s` **Viajero** —Esta vez no fui yo.  

Abre el bolsillo apenas lo suficiente para enseñarle el brillo. Mantiene la piedra sujeta.

> `V71 · 323.00–326.45 s` **Viajero** —¿Sabes cómo escuchar lo que grabó antes de eso?  
> `V72 · 326.98–331.58 s` **Teo** —Yo no. Pero conozco a una elfa que hace hablar hasta a las sillas.  

Teo baja del cajón. El viajero mira el cristal, después la calle que le indica Teo. Lo guarda y se levanta para acompañarlo. La cámara los acompaña por la orilla del mercado. Unos segundos después, cortamos al extremo de la calle, donde miran a ambos lados y cruzan hacia la plazuela. Al fondo, desde la plazuela, se oyen tres golpes de madera y una voz de mujer.

> `V73 · 340.68–343.37 s` **Lira, aún fuera de cuadro** —¡Se busca actor! ¡Dos cobres por diez minutos!  
> `V74 · 343.63–346.05 s` **Otra voz, desde el público** —¿Y qué le pasó al de ayer?  
> `V75 · 346.56–348.94 s` **Lira** —¡Hoy buscamos uno que sepa caer!  

Teo reconoce la voz y acelera. El viajero intenta seguirlo mirando hacia donde sonaron los golpes. Avanzan hacia el escenario. El siguiente fragmento puede empezar en el mismo paso, sin fundido ni cierre de capítulo.

---

<a id="motor"></a>

## Implementación y continuidad de la toma

### 1. Montaje, reloj y editor

- Usar la misma instancia del viajero y del mundo en todo el montaje. El estudio de referencia monta ciudad y callejón juntos. Mantener esa continuidad. Coloca a los habitantes que esperan cerca del mercado fuera de la visual del callejón y revela la calle a través del arco.
- En `assets/director.js` hay una película de 30 s. El caso final de `shot(t)` sigue caminando indefinidamente. Acotarlo en el empalme del rescate y añadir los demás estados. No prolongar la fórmula de andar hasta los 350 s. Añadir una pista de 16 escenas y otra de 49 tramos de cámara. Separar la navegación editorial de las poses. En 16:9, ofrecer selector o desplazamiento horizontal para que quepan los capítulos.
- En `assets/main.js` actualizar primero la raíz, la pose y los blancos de manos de cada actor. Después, resolver objetos, luz, cámara y efectos. La cámara no debe consultar una pose del cuadro anterior. Si se utiliza `Flip.extras`, aislar la película del modo de ensayo y no reelegir una cámara después de aplicar la toma correcta.
- La función `movieCamera` actual fija el rumbo subjetivo cerca de cero. Hacer que acepte el rumbo mundial o la orientación de los ojos para las vistas posteriores al giro. Aplicar el giro de raíz una sola vez. En una toma de pantalla limpia, desactivar los elementos del editor y comprobar que la distorsión sigue afectando al lienzo.
- En `assets/actor.js` y `assets/choreography.js`, aprovechar el movimiento ya resuelto para andar, recoger y mirar. Preparar gestos aditivos o destinos de mano para la manga izquierda, el bolsillo, la cuerda, el intercambio y la cantimplora. Los objetivos que se mueven se muestrean en cada tiempo. `lookAt` de la pista actual toma una copia del blanco. Revisar los límites del codo y la distancia mano–objeto.
- El reloj de película es la única fuente de tiempo. Cada fotograma se reconstruye para cualquier segundo, sin depender de cuántas veces se reprodujo antes. No encadenar temporizadores reales. Usar funciones de tiempo absoluto para el viento, la cuerda, las manchas, los peatones y la geometría cambiante. Las reacciones orgánicas pueden tener fase individual estable. Conservar el modo manual y la reproducción sin conexión.
- Si se crean módulos nuevos, incluirlos en `scripts/build.py` en orden de dependencia. Validar el HTML que se entrega, además de los fuentes. Evitar editar únicamente el bloque empaquetado.

### 2. Contactos que requieren tratamiento específico

| Tiempo | Decisión de animación | Prueba visual |
|---|---|---|
| 4.60–8.70 | Mantener la órbita. El rig de despertar original abre los ojos antes del fallo. Separar los tiempos de la cámara y de la reacción. Antes de 6.48 pueden verse respiración y un leve movimiento de sueño, después entra la reacción a la gota. | El glitch no provoca el despertar. Palma, codo y pies toman el peso en ese orden. |
| 15.28 | El módulo actual decide el estado de recogida y `Prop.show` sitúa la gema. Conservar la toma del suelo, el contacto y la transición a la palma sin salto. | Antes del contacto la piedra no persigue al actor. Después conserva la posición con respecto al guante. |
| 30.0–32.2 | En el HTML de referencia, `x = -48 + 1.9 × ((t + 54.1) % 60)`. La rueda trasera está a X local −1.25. Su eje llega a X mundial 0 hacia 31.82 s. La referencia escrita en el comentario del código sobre 45 s difiere de la fórmula. En película fijar el recorrido de peligro a esta pasada. | Bram ya cruzó al dar el aviso. Teo agarra la tela antes de mover el cuerpo. Retirar la bota antes del paso de la rueda. Mostrar el agua desplazada y la mancha en Teo. |
| 32–350 | Fijar posiciones de apariciones posteriores de tráfico con el montaje. Desactivar el ciclo automático del carro durante primeros planos y cruce final si interfiere. Si el modelo aún es rígido, separar ruedas y extremidades del caballo. | Ruedas de radio 0.55 m giran con el avance. Velocidad angular en magnitud ≈ 3.45 rad/s a 1.9 m/s. Las patas alternan apoyos. |
| 49–50 | Añadir un punto de sujeción en el interior de la capa, unido al torso. Pasar la gema al bolsillo bajo la tela. En `main.js`, modificar el caso que siempre muestra la gema durante la película. | No vuelve a aparecer en el adoquín ni se queda flotando cuando el viajero abre la mano. |
| 85–115 | Separar las frutas animadas de la geometría estática. Ocultar de la cesta los duplicados. Mantener al menos una fruta azul reconocible junto al cordel desde su presentación. | La imagen revela los dedos de Milo solo después de «Lo hice». Nada sugiere que el viajero controla la manzana. |
| 115–142 | Colocar el portal en un plano del mundo. Usar un recorte para que la mano emerja, agarre y retire el sombrero. Validar el fondo sin portal. | El portal se cierra y deja visible la silueta entre torres, sin saltos de perspectiva. |
| 148–158 | Para el recuerdo, derivar contornos y luminancia de la misma cámara. Mantener posición del cubo, cuerda y línea del horizonte al entrar y salir de la tinta. | La transición visual se reconoce como una página de manga y es distinta del glitch de la voz. |
| 188–230 | El borde del toldo actual supera los dos metros. Añadir antes un lazo lateral colgante accesible al codo. Desvincular una franja de lona de la geometría agrupada para deformarla. Definir clavija, manos, hilo y anclajes en el espacio del puesto. | Mostrar una fruta que se libera, once sujetas y una recuperada. Con ambas manos del viajero ocupadas, Teo recibe la fruta. El cajón ya estaba visible antes del salto. |
| 230–261 | El pan parte de la caja. En el instante en que las manos tiran, sustituir el pan entero por dos mitades coincidentes. Teo toma la mitad con más queso. Usar asiento con altura compensada para la pose sentada. | Ninguna mitad se duplica. La mano que busca el teléfono está libre. La cantimplora se entrega después del silencio. |
| 261–314 | Una mano del viajero sostiene la cantimplora y la otra su pan. Teo usa la mano libre para la promesa. Hacer visible que acaban de comer y devuelven el agua antes de levantarse. | Al bajar de los cajones la cantimplora está con Teo. Los bocados cambian entre gestos, nunca a mitad de una frase. |
| 314–350 | Dos pulsos desde el bolsillo derecho. Revelar parte de la gema al abrirlo, sin cambiarla por una segunda copia. Cerrarlo. En el corte de marcha a 337 conservar pie adelantado y dirección. | Los caminantes vuelven a comprobar el tráfico e inician el cruce hacia la plazuela. El cristal permanece bajo la capa. |

### 3. Sonido, voces y subtítulos

**Mezcla de referencia.** Mantener canales independientes de narración, pensamiento, diálogo en escena, ambiente y efectos. Bajo una voz importante reducir pregones y golpes competidores. En el callejón filtrar agudos de la calle. Abrir el sonido hacia el arco. En el puesto, pasos, tela, hojas y balanza dan profundidad. En el cierre, las tres percusiones secas vienen desde la tarima. La calma de la comida conserva ruido de fondo.

**Glitch inicial.** La única frase inteligible es V00. Automatizar un corte completo de la voz clara de 5.60 a 6.40 s, ajustándolo a las palabras si cambia la toma de voz. Repetir dos veces 45–70 ms del final de «los», intercalar pequeños vacíos y una ráfaga de interferencia filtrada sin subir el volumen. Mantener el ambiente. Desplazar dos franjas locales durante 3 fotogramas de referencia, sin destello a pantalla completa. La distorsión de texto afecta al subtítulo, aunque se dibuje en DOM. En la edición muda el fallo debe entenderse por la imagen.

**Una sola toma de «¿Dónde estoy?».** V01 es la voz original, V05 y V68 reutilizan esa misma toma, con menos volumen y color de cristal. La primera repetición procede de la mano derecha y la segunda está amortiguada por el bolsillo. No animar la boca del viajero en las repeticiones. El cristal no reproduce pensamientos. Conservar la distinción gráfica o sonora entre el cristal y la interferencia inicial.

**Voces menores.** El «¡A un lado!» de 17.20 se oye detrás del arco. La petición de peras se oye hacia 81.5. Son ambiente de baja prioridad. Las entradas V00–V75 están marcadas en el cuerpo del guion. Para subtítulos dividir por sentido en un máximo de dos líneas, con márgenes seguros. Nunca incluir etiquetas de producción ni texto censurado. El rótulo que hoy nombra Valdoria al segundo 27 debe salir del montaje. La primera mención hablada y subtitulada corresponde a Teo en V30.

**Si no se han suministrado voces grabadas**, entregar igualmente una película funcional con subtítulos, marcadores de audio, movimientos de boca en diálogo y efectos sincronizados. Programar puntos de entrada para las grabaciones futuras. No atribuir al HTML una narración grabada si no existe. El audio se habilita mediante gesto del usuario. Al pausar o saltar, cancelar eventos pendientes y retomar en la posición elegida. Evitar que la secuencia sonora de los primeros 30 s vuelva a empezar en cada parte.

<a id="pruebas"></a>

## Validación antes de entregar

Usar `scripts/build.py` y adaptar `scripts/verify.py` a este montaje. El verificador anterior comprueba que a 29.65 s se lea «Valdoria». Sustituir esa expectativa por la comprobación de que se reserva hasta la conversación de la escena 09. Mantener pruebas independientes de mano, marcha, cabeza, navegación, editor y funcionamiento sin red. Actualizar las condiciones dependientes de la duración y del nuevo estado de bolsillo.

Desde la carpeta de la skill, en una copia de trabajo y en un entorno con Python, Playwright y Chromium disponibles para las pruebas:

```bash
python3 scripts/build.py ../salida_rodaje
python3 scripts/verify.py ../salida_rodaje/FlipNuclear_Engine_3D.html --file
```

La salida queda fuera del árbol de fuentes para que el empaquetador no incluya su propio HTML. La reproducción final se hace con doble clic en el archivo sin instalar estas herramientas.

| Comprobación | Qué debe verse u oírse |
|---|---|
| 0, 5.55, 5.65, 6.45, 8.70 | Avance y órbita sin salto. La interferencia oculta el final de la voz y del subtítulo. La gota suena después. |
| 13, 15.27, 15.28, 16.30, 19.65, 23 | Cabeza oculta solo en subjetiva. Un cristal pasa del suelo al guante y contesta antes de que el viajero decida guardarlo. |
| 29.65, 30.65, 31.50, 31.82, 32.40 | Entrada de Teo, mano en manga, pie retirado, rueda en el charco, barro. Sin nombre de ciudad ni contacto rueda–bota. |
| 48, 50, 59, 61, 87, 105, 110 | Piedra guardada. Posición de ambos continua al cambiar de parte. La manzana se ve en una sola posición y luego se descubre la intervención de Milo. |
| 122, 133.30, 145, 153, 161 | Se despeja la visión de las torres, Teo nombra la ciudad y la tinta coincide con la escena en 3D. |
| 187.90, 188.10, 201, 208, 216, 224, 229 | Encadenar el nudo y las manos. Comprobar apoyos, tensión del cordel, altura del lazo, captura y devolución. |
| 245, 258, 263, 298, 304, 316, 325 | Pan repartido, silencio tras «mamá», correa, promesa sin malicia y eco sin labios en movimiento. |
| 336.97, 337.03, 349.97, 350 | La elipsis conserva dirección y fase de marcha. Último cuadro estable al pausar. Lira se oye fuera de campo. |
| 349 → 15 → 320 → 31 → 100 → 0 | Repetir el salto dos veces. Sin dobles actores, voces acumuladas, cuerda rota antes de tiempo, barro prematuro, pan flotante ni cristal extraviado. |

**Revisión final.** Reproducir las tres partes de corrido, realizar también saltos hacia atrás y comprobar todo en modo limpio, con subtítulos activados y desactivados. Comprobar errores de consola, carga sin red, rueda trasera, cámara atravesando paredes, manos penetrando objetos y aparición accidental de cuernos. Indicar qué se probó realmente, qué ajustes se hicieron con respecto a los tiempos propuestos y qué queda pendiente. Detener la historia en el paso hacia la tarima.
