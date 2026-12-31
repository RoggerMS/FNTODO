// Node 22.7+. Sin paquetes. Usa los mismos tiempos y textos que el montaje.
import {mkdirSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {score,voices,duration,marks,parts,partStart} from '../assets/cues.js'
function timecode(n){const cs=Math.round(n*100);return pad(Math.floor(cs/6000))+':'+pad(Math.floor(cs/100)%60)+'.'+pad(cs%100)}
const dest=process.argv[2]??fileURLToPath(new URL('../../guiones/',import.meta.url))
mkdirSync(dest,{recursive:true})
const pad=n=>String(n).padStart(2,'0')
const stamp=n=>timecode(n).replace('.',',')
const span=(a,b)=>stamp(a)+'–'+stamp(b)
const who=n=>n==='Viajero'?'Protagonista':n
const sounds={
 flutter:'Aleteo',wheels:'Ruedas del carruaje',tap:'Toque en el escudo',door:'Golpe en la puerta',cover:'Nudillos sobre la tapa',gasp:'Respiración entrecortada',
 ovation:'Aplausos',distant:'Aplausos lejanos',cheer:'Respuesta de la plaza',reverse:'Rebobinado',
 plate:'Plato sobre la mesa',kitchen:'Ambiente de cocina',
 drip:'Goteo',breath:'Respiración',latch:'Cerrojo',
 coins:'Tintineo de cobres',hinge:'Bisagra del baúl',breakMagic:'Interrupción del hechizo',
 drain:'Descarga solar',charge:'Recarga solar',fray:'Fibras del nudo',land:'Aterrizaje',pulley:'Polea',clap:'Aplausos',
 glitch:'Interferencia digital · 0,80 s',drop:'Gota en el rostro',slip:'Barro y deslizamiento',steps:'Pisada',step:'Paso',pocket:'Roce de la capa',tin:'Rebote del cristal',sparkle:'Destello',heat:'Calor repentino',blow:'Soplido',echo:'Resonancia del cristal',hoof:'Cascos',cloth:'Tela',splash:'Agua',magic:'Magia',portal:'Portal',paper:'Papel',stomach:'Estómago',wood:'Caja',rope:'Cuerda tirante',knock:'Golpe de madera',jump:'Salto',catch:'Captura',bread:'Pan',laugh:'Aire de la risa',bell:'Brillo del emblema',pulse:'Vibración bajo la tela'
}
const motives=[
 'En el callejón, una mariposa nos guía hasta el viajero dormido. El narrador anuncia un encuentro y la interferencia oculta a quién lleva tres años entrenando para matar ese chico.',
 'El frío y la piedra desmienten el recuerdo de la cama. El viajero busca una explicación y descubre la ropa ajena.',
 'Primero quiere deshacerse de la piedra caliente. Al oír su propia voz, hace una prueba antes de confiarle la posibilidad de volver a casa.',
 'Una voz humana promete indicaciones y quizá un teléfono. La ciudad lo distrae justo cuando debería mirar la calzada.',
 'Teo se ensucia al salvarlo. El viajero busca un pañuelo y decide seguir al único desconocido que se ha preocupado por él.',
 'El movimiento independiente de una oreja lo distrae de su presentación. La hipótesis del disfraz empieza a fallar.',
 'Milo muestra cómo la fruta solar pierde su energía a la sombra. De noche vuelve a pesar y se cosecha de madrugada. El viajero intenta repetir lo que hace Milo, confunde el resultado y recibe una palmada de Teo entre risas.',
 'El portal descarta la feria. El campanario a medio terminar le resulta familiar y necesita contrastar el nombre con alguien de allí.',
 'El nombre podría ser casualidad. Busca un detalle absurdo de la primera viñeta y encuentra al trabajador, todavía colgado.',
 'El hambre le hace considerar vender la piedra. Conservar la posibilidad de volver a casa pesa más. Detecta una tarea por la que pedir comida.',
 'Sujetar todas las frutas le impide atrapar una sola. Recuerda la demostración de Milo, extiende el toldo y confía en Teo.',
 'El desayuno existe gracias a ambos. El viajero llama a Teo antes de que se vaya y le reserva más queso.',
 'El gesto automático de buscar un teléfono lo devuelve a casa por un instante. Teo le ofrece agua sin exigir explicaciones.',
 'La insignia abre una conversación. Los dos admiran al mismo caballero por haber protegido a las familias.',
 'La niña dirige la mirada al aviso. Teo cree tranquilizar a un amigo al prometerle que lo defenderá.',
 'La segunda interrupción del nombre le recuerda que tiene una pista. Teo conoce a alguien que podría descifrarla y el viajero decide ir con él.',
 'Teo reconoce a Lira. El viajero se abre paso entre los espectadores para ver qué sucede en la tarima.',
 'Al viajero le fascina ver a una elfa de cerca. Lira se da cuenta y bromea con él para romper el hielo.',
 'Lira presta su voz a una silla. El viajero reconoce en ese truco la misma capacidad que tiene el cristal.',
 'La piedra es su única pista. El asentimiento de Teo lo anima a prestársela a Lira. Hay más sonidos, pero ella necesita sus herramientas para recuperarlos.',
 'El viajero acepta actuar pese a su vergüenza. El trato incluye dos cobres y la visita al taller de Lira.',
 'Por un instante se imagina como Aldren. Lira le ofrece el papel del enemigo. Los tres creen que la diadema es un simple accesorio de teatro.',
 'La diadema cambia de mano. Se sabe de memoria el libreto del puente, igual que el niño de las gradas.',
 'La madre y el niño se han apartado del público. Sus palabras todavía tranquilizan al viajero.',
 'El espejo le muestra algo que no coincide con los cuernos de la repisa. Las tres marcas ya estaban en el cartel.',
 'La primera persona en quien confía es también la que más teme. Al otro lado de la puerta, Teo solo quiere ayudar.',
 'El color del atrezo lo obliga a vestirse exactamente como espera Lira. Las puntas violetas quedan ocultas.',
 'Teo nota el nudo suelto y los nervios de su amigo. Cree que es miedo al escenario.',
 'Daro le enseña la distancia de seguridad. Lira prepara las varillas y llama al público.',
 'Una madre le acomoda el pelo a su hijo. El viajero recuerda el desayuno en casa, busca su teléfono y encuentra la piedra. Por primera vez responde con lo que de verdad quiere encontrar. Daro toma aire para improvisar.',
 'El niño, Lira y Teo entienden el error antes que el viajero. Daro lo tapa con el escudo.',
 'Cuatro cobres en el sombrero. Una señal evita que Lira cierre el telón. Daro prepara al viajero.',
 'Los tres golpes despiertan una lección aprendida en casa. La edición de la Corona y el manga cuentan la misma versión. Nadie en la plaza oye la última súplica.'
]
const head='# Flip Nuclear · ¿Qué pasaría si reencarnaras en un demonio?'
const timing='**'+stamp(duration)+'** de montaje base · '+score.length+' escenas · '+marks.length+' planos · '+voices.length+' intervenciones'
const book=[head,'## Valdoria · Guion de animación 01–06',timing,
 'El narrador habla de tú. Los pensamientos se oyen en primera persona, con la voz del viajero y sin gesto de habla. En el diálogo habla quien aparece indicado. El cristal solo repite dos frases ya dichas en alto. Las acotaciones en cursiva no se leen.',
 'Hasta el espejo, el viajero cree ser humano. Solo él ve las franjas violetas. La voz recordada de Teo conserva las palabras de la escena 15.']
const tech=[head,'## Valdoria · Guion técnico 3D 01–06',timing,
 'Formato HTML autónomo, 16:9, paso de revisión de 1/30 s. Los tiempos son de montaje, no de pared. Si una voz local tarda más, la reproducción espera al final de la intervención. El recorrido de edición en pausa conserva los tiempos indicados.',
 '### Continuidad de rodaje',
 '- Cámara entre fachadas y primer plano de gotas. La introducción termina la frase en «los…». No hay palabras ocultas en el audio ni en los subtítulos. El defecto de señal ocupa 00:07,20–00:08,00.\n- Escena 03, segundo local 25,29. La mano derecha toma el cristal tras medio segundo de duda. A los 81,62 s ya está dentro. En la escena 10 vuelve a sacarlo del bolsillo y lo guarda antes de ofrecerse a ayudar a Milo. Durante el rescate, el trabajo y la conversación sobre demonios, ambas manos quedan libres de la piedra.\n- Escena 05. Sacudida entre 2,50 y 3,25 s. El ambiente se retira entre 3,82 y 5,25 s. En la escena 09 el cambio a tinta se aplica al mundo 3D y deja legibles los subtítulos.\n- Escena 13. Tras la pregunta sobre mamá, dejar tres segundos sin voces. Mantener el mercado. Escena 16. Dos destellos detrás de la tela, una repetición conocida y una muestra parcial antes de volver a guardar el cristal.',
 '### Geografía y reparto',
 'Unidades en metros. +Y hacia arriba. El callejón desemboca en el mercado hacia −Z. El carro cruza en +X por Z −17,20. El séptimo campanario tiene una sola campana de bronce de 7,13 m, entre dos torres de 50,75 m. El andamio del tejador cuelga a 29,36 m del suelo, junto al pilar derecho. En la entrega del pan, las palmas de Milo y el viajero coinciden bajo la corteza antes de separarse. La cámara sigue las golondrinas al entrar en el mercado y al cambiar de calle camino de los Juglares. Entre las partes 2 y 3 retrocede desde Milo hacia el conjunto del puesto. La voz de Lira llega desde fuera de campo en la escena 16. La 17 continúa el mismo recorrido hasta la tarima, sin fundido. En la 20 el cristal pasa del guante derecho a la mano izquierda de Lira. Solo se oye la prueba que hizo en el callejón. En la 21 se invierte la entrega y la piedra queda guardada a los 3,73 s. En la 22 la espada del viajero pertenece a su imaginación. La diadema pasa de Lira al viajero en la 23. En la 25 se retira la capucha frente al espejo. Antes de abrir la puerta en la 28 los dos cuernos verdaderos ya están cubiertos y la cinta sujeta la diadema. En la 30 Teo mueve los labios sin voz. El viajero piensa «Mamá…» con la boca quieta. Del segundo 38 al 56 vemos la cocina por sus ojos. Daro se oye antes del regreso. «A mi mamá.» sí llega a los espectadores.',
 '### Color y movimiento del cierre',
 'En la plaza, los gestos secundarios se ralentizan. El pensamiento toma un tono frío y la voz del narrador un tono sepia. El libro conserva su propia paleta. En Neral giran las aspas y los vecinos cruzan el umbral de la empalizada. El guardia vigila con la lámpara en la mano. El niño tiembla ante la puerta. El mismo par de manos aparece al volver a la página. En la última súplica se filtra un rayo tenue entre las tablas. El exterior queda oculto hasta el corte a negro.',
 '### Lectura de la tabla',
 'C indica el plano. Las intervenciones llevan tiempo de entrada y de salida. Los efectos puntuales figuran por escena. Se superponen viento y murmullo, ruedas lejanas en la apertura, pasos de marcha y campanas en la salida.']
let count=0
for(const [i,s] of score.entries()){
 const p=s.part
 if(partStart[p]===s.start)for(const doc of [book,tech])doc.push('## Parte '+(p+1)+' · '+parts[p], '**'+span(s.start,partStart[p+1]??duration)+'**')
 const h='### '+pad(i+1)+' · '+s.title+' · '+span(s.start,s.start+s.duration)
 for(const doc of [book,tech])doc.push(h,motives[i])
 for(const [,kind] of s.fx)if(!sounds[kind])throw Error('Falta el nombre del efecto '+kind)
 const rows=['| Tiempo | Pista | Dirección o texto |','|---|---|---|']
 const items=s.shots.map(([t,desc],j)=>[t,s.shots[j+1]?.[0]??s.duration,'C'+String(++count).padStart(3,'0'),desc,true])
 for(const [a,b,text,role] of s.lines)items.push([a,b,who(role),text,false])
 for(const [a,b,key,text,visual] of items.sort((a,b)=>a[0]-b[0])){
  book.push(visual?'*'+text+'*':'**'+key.toUpperCase()+'**  \n'+text)
  rows.push('| '+span(s.start+a,s.start+b)+' | '+key+' | '+text+' |')
 }
 tech.push(rows.join('\n'),'**Efectos** · '+s.fx.map(([t,kind])=>stamp(s.start+t)+' '+sounds[kind]).join(' · '))
}
book.push('*La luz entra por la rendija. El niño mantiene una mano en la madera y con la otra golpea dos veces durante el último grito. Retira la mano. Corte a negro. Fin del capítulo 1.*')
tech.push('### Fuentes de esta versión','El índice temporal se calcula en `FN/assets/cues.js` desde los siete bloques de diálogos. Los contactos y la tela usan `arms.js`, `chest.js` y `headwear.js`. El hogar y la madre se construyen en `home.js`. La dirección está en `intro.js`, `plaza.js`, `solar.js`, `friendship.js`, `greeting.js`, `offer.js`, `bridgeScene.js` `bridgeCamera.js`, `finale.js`, `finalCamera.js` y `storyRoom.js`. El montaje reutiliza el reparto y los escenarios de HISTORIA_VALDORIA. Para actualizar ambos guiones ejecuta `node scripts/guiones.mjs` dentro de FN. Consulta el README para compilar y validar el HTML autónomo.')
for(const [name,doc] of [['Montaje',book],['Tecnico',tech]])writeFileSync(join(dest,name+'.md'),doc.join('\n\n').replaceAll('  \n','<br>')+'\n')
