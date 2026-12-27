import {chapters,duration,timecode} from './director.js'
export const el=id=>document.getElementById(id)
const icons={
 keyboard:'M2 5H22V19H2Z M6 9h.1 M10 9h.1 M14 9h.1 M18 9h.1 M6 12h.1 M10 12h.1 M14 12h.1 M18 12h.1 M8 15h8',
 clean:'M2 8V3H7 M17 3H22V8 M22 16V21H17 M7 21H2V16 M6 12Q12 4 18 12Q12 20 6 12ZM12 11v2',
 film:'M3 9H21V21H3Z M2 5L20 1L21 5L3 9Z M7 4l3 3 M13 3l3 3 M10 13l4 2-4 2Z',
 full:'M4 10V4H10 M14 4H20V10 M4 14V20H10 M14 20H20V14',
 reset:'M3 4V10H9 M3 10A9 9 0 1 1 5 18',prev:'M6 5V19 M18 5L9 12L18 19Z',next:'M18 5V19 M6 5L15 12L6 19Z',
 play:'M7 4L20 12L7 20Z',pause:'M7 5H10V19H7Z M14 5H17V19H14Z',
 cc:'M2 5H22V19H2Z M10 10Q6 8 6 12Q6 16 10 14 M18 10Q14 8 14 12Q14 16 18 14',
 mute:'M2 9H6L11 4V20L6 15H2Z M16 9L22 15 M16 15L22 9',
 sound:'M2 9H6L11 4V20L6 15H2Z M15 8Q19 12 15 16 M18 5Q25 12 18 19',
 user:'M8 8a4 4 0 1 1 8 0a4 4 0 1 1 -8 0M4 21q0-7 8-7t8 7',
 world:'M2 18L9 5L14 14L17 9L22 18Z M16 5a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
 camera:'M2 6H15V18H2Z M15 10L22 6V18L15 14Z',close:'M5 5L19 19M5 19L19 5'
}
export function icon(name){return '<svg viewBox="0 0 24 24" fill="'+(['play','pause'].includes(name)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[name]+'"/></svg>'}
const labels={
 pose:{idle:'En reposo',bow:'Reverencia',listen:'Escuchar',expect:'Manos en la cintura',conjure:'Gesto sonoro',look:'Mirar alrededor',lie:'Acostarse',wake:'Despertar',sit:'Sentarse',kneel:'Arrodillarse',crouch:'Agacharse',walk:'Caminar',slow:'Paso lento',fear:'Con miedo',back:'Retroceder',run:'Correr',jump:'Saltar',hands:'Mirar las manos',pickup:'Recoger objeto',putdown:'Dejar objeto',wave:'Saludar',point:'Señalar',guard:'En guardia',attack:'Ataque',slash:'Tajo',thrust:'Estocada',hit:'Recibir golpe',cast:'Conjurar'},
 emotion:{neutral:'Neutral',playful:'Pícara',curious:'Curiosidad',happy:'Feliz',sad:'Triste',angry:'Enojo',surprised:'Sorpresa',confused:'Confusión',scared:'Miedo',shy:'Vergüenza',worried:'Preocupación',suspicious:'Desconfianza',tired:'Cansancio',pain:'Dolor',determined:'Decisión',evil:'Sonrisa malvada'},
 role:{traveler:'Viajero',lira:'Lira · elfa de los Juglares',elf:'Exploradora elfa',squire:'Escudero humano'},
 power:{aether:'Éter',fire:'Bola de fuego',shield:'Escudo'},
 item:{gem:'Cristal',orb:'Orbe',fruit:'Manzana',none:'Ninguno'},
 place:{alley:'Callejón',city:'Valdoria',palace:'Castillo'},
 day:{day:'Día',sunset:'Atardecer',night:'Noche'},
 quality:{low:'Baja',medium:'Media',high:'Alta · 1080p'},
 cam:{manual:'Orbital manual',orbit:'Giro 360°',first:'Primera persona',third:'Tercera persona',follow:'Seguimiento',side:'Lateral',fixed:'Fija',free:'Libre',movie:'Cinematográfica'}
}
export const defaults={
 place:'alley',day:'day',quality:'medium',light:1,shadows:true,fog:1,dust:true,
 role:'traveler',power:'aether',pose:'idle',emotion:'neutral',hood:true,sword:false,magic:false,item:'gem',tempo:1,
 skin:'#e59a60',hair:'#251832',cape:'#4148a0',tunic:'#995537',scale:1,x:0,y:0,z:0,yaw:-12,
 talk:false,glow:false,gazeX:0,gazeY:0,blink:0,eyesOpen:1,pupil:1,mouth:0,brows:0,
 armR:0,armL:0,lean:0,curl:0,headYaw:0,headPitch:0,wind:1,
 cam:'manual',distance:3.25,height:.26,pan:0,tilt:0,fov:39,cameraSpeed:1,smooth:.12,safe:true,
 cx:0,cy:1.35,cz:4,focusX:0,focusY:.94,focusZ:0
}
export function bar(e){
 e.style.setProperty('--p',100*(e.value-e.min)/(e.max-e.min)+'%')
}
export function studio(s,edit,goto){
 document.querySelectorAll('[data-icon]').forEach(b=>{b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon));if(b.title)b.setAttribute('aria-label',b.title)})
 const controls={}
 function add(id,label,opts,step=.01){
  const row=document.createElement('label');row.className='row'
  row.innerHTML='<span>'+label+'</span>'
  const e=document.createElement(labels[id]?'select':'input')
  e.id=id;e.setAttribute('aria-label',label)
  if(labels[id])for(const [key,name] of Object.entries(labels[id]))e.add(new Option(name,key))
  else if(opts){e.type='range';e.min=opts[0];e.max=opts[1];e.step=step}
  else e.type=typeof defaults[id]==='boolean'?'checkbox':'color'
  row.append(e)
  const out=document.createElement('output')
  if(opts)row.append(out)
  controls[id]=()=>{if(e.type==='checkbox')e.checked=s[id]
   else e.value=s[id]
   if(opts){bar(e);out.textContent=Number(e.value).toFixed(step>=1?0:2)}
  }
  e.oninput=()=>{s[id]=e.type==='checkbox'?e.checked:opts?+e.value:e.value;controls[id]();edit(id)}
  return row
 }
 function block(parent,label,rows,fold=false){
  const b=document.createElement(fold?'details':'section');b.className='block'
  b.innerHTML=fold?'<summary>'+label+'</summary>':'<h3>'+label+'</h3>'
  for(const args of rows)b.append(add(...args))
  el(parent).append(b);return b
 }
 const n=(key,label,l,h,d)=>[key,label,[l,h],d]
 const r=(key,label)=>n(key,label,-1,1)
 const unit=(key,label)=>n(key,label,0,1)
 block('actor','Interpretación',[['pose','Movimiento'],['emotion','Expresión'],n('tempo','Ritmo',.1,2.5,.05),['talk','Hablar']])
 const equip=block('actor','Vestuario y utilería',[['hood','Capucha'],['sword','Espada'],['magic','Magia'],['power','Poder'],['item','Objeto']])
 equip.insertAdjacentHTML('beforeend','<div class="pair"><button id="pick">Recoger</button><button id="drop">Soltar</button></div>')
 block('actor','Apariencia',[['role','Personaje'],['skin','Piel'],['hair','Cabello'],['cape','Capa'],['tunic','Túnica'],n('scale','Tamaño',.6,1.45)])
 block('actor','Ubicación',[n('x','Posición X',-12,12),n('y','Altura Y',0,4),n('z','Posición Z',-34,17),n('yaw','Giro °',-180,180,1)],true)
 block('actor','Rostro',[r('gazeX','Mirada X'),r('gazeY','Mirada Y'),unit('blink','Párpados'),n('eyesOpen','Apertura',0,1.4),n('pupil','Pupilas',.4,1.4),r('brows','Cejas'),unit('mouth','Boca'),['glow','Ojos de luz']],true)
 block('actor','Articulaciones',[n('headYaw','Cuello',-1.2,1.2),n('headPitch','Inclinación',-.72,.72),n('lean','Torso',-.5,.6),n('armR','Brazo der.',0,2.5),n('armL','Brazo izq.',0,2.5),unit('curl','Dedos'),n('wind','Viento',0,3)],true)
 block('world','Localización',[['place','Entorno'],['day','Hora']])
 block('world','Iluminación',[n('light','Luz',.15,2),['shadows','Sombras'],n('fog','Niebla',0,3),['dust','Partículas']])
 block('world','Render',[['quality','Calidad']])
 block('camera','Óptica',[['cam','Cámara'],n('fov','Campo °',22,85,1),n('distance','Distancia',.7,16),n('height','Altura',-1,6),n('pan','Giro °',-180,180,1),n('tilt','Vertical °',-85,85,1),n('cameraSpeed','Velocidad',.1,4),n('smooth','Suavizado',0,.6),['safe','Evitar muros']])
 block('camera','Punto de enfoque',[n('focusX','X',-15,15),n('focusY','Y',0,14),n('focusZ','Z',-36,18)],true)
 block('camera','Posición libre o fija',[n('cx','X',-15,15),n('cy','Y',.1,16),n('cz','Z',-36,18)],true)
 for(const b of document.querySelectorAll('nav button'))b.onclick=()=>{
  for(const e of document.querySelectorAll('nav button')){
   el(e.dataset.tab).hidden=b!==e;e.classList.toggle('active',b===e)
  }
  el('inspector').scrollTop=0
 }
 el('guide').onclick=()=>document.querySelector('dialog').showModal()
 el('close').onclick=()=>document.querySelector('dialog').close()
 for(const [k,l] of Object.entries({'W A S D':'Desplazarse','Shift':'Correr','Espacio':'Saltar','V':'Cambiar perspectiva','H':'Capucha','F':'Recoger o soltar','E':'Espada','P':'Pausa y reproducción','R':'Reiniciar','C':'Ver secuencia','Tab':'Modo limpio','← →':'Avanzar un fotograma','F11':'Pantalla completa'}))
  el('shortcuts').insertAdjacentHTML('beforeend','<kbd>'+k+'</kbd><span>'+l+'</span>')
 el('end').textContent=timecode(duration)
 el('seek').max=duration
 for(let i=0;i<=6;i++)el('ticks').insertAdjacentHTML('beforeend','<span>'+timecode(duration*i/6).split('.')[0]+'</span>')
 chapters.forEach(([t,title],i)=>{const b=document.createElement('button');b.textContent=title;b.onclick=()=>goto(t);el('chapters').append(b)})
 function sync(){Object.values(controls).forEach(f=>f())}
 sync();return sync
}
