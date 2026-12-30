// Simula la API de voz para ensayar el montaje aun en equipos sin voces instaladas.
import { readFileSync,existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import {voices, score, cueAt, duration, parts, partStart} from '../assets/cues.js'
import {Narration} from '../assets/speech.js'
import {Sound} from '../assets/sound.js'

assert.equal(parts.length,6)
assert.equal(score.length,33)
assert.equal(partStart[3],score[16].start)
assert.ok(score.slice(16,22).every(scene=>scene.part===3))

assert.equal(partStart[4],score[22].start)
assert.ok(score.slice(22,30).every(s=>s.part===4))
assert.equal(score[29].lines.at(-1)[2],'A mi mamá.')
assert.equal(partStart[5],1467.8)
assert.ok(score.slice(30).every(s=>s.part===5))
assert.equal(voices.at(-1)[2],'¡DÉJEME SALIR!')
assert.ok(duration-voices.at(-1)[1]<1/30)
const end=score[32]
assert.equal(end.shots.at(-1)[0]-end.lines.at(-4)[1],3)
assert.deepEqual(end.fx.filter(([t])=>t>=623.84).map(q=>q[1]),['door','door','door','breath','door','gasp','gasp','door','door'])
for(const s of score){
 assert.equal(s.shots[0][0],0)
 assert.ok(s.shots.every(([a],i)=>a<s.duration&&(!i||a>s.shots[i-1][0])))
}
assert.equal(voices.find(q=>q[3]==='Teo · recuerdo')[2],score[14].lines.find(q=>q[2].includes('corre hacia mí'))[2])
// En el ZIP aislado solo se incluyen los originales de FN. En el repositorio
// se contrasta cada palabra con el guion de autor, sin las acotaciones.
const script=new URL('../../guiones/31-33_Parte_06.md',import.meta.url)
if(existsSync(script)){
 const spoken=readFileSync(script,'utf8').split(/\r?\n/).map(s=>s.trim())
  .filter(s=>s&&!/^(#|\*|\[|---|Toc\.)/.test(s)).map(s=>s.replace(/^—/,'')).join(' ')
 assert.equal(score.slice(30).flatMap(s=>s.lines.map(q=>q[2])).join(' '),spoken)
}
const locals=Array.from({length:7},(_,n)=>({name:'voz '+n,lang:'es-ES',localService:true}))
let available=[], current, paused=false, cancelled=0
globalThis.window=globalThis
globalThis.SpeechSynthesisUtterance=class {constructor(text){this.text=text}}
globalThis.speechSynthesis={
 getVoices:()=>available,
 speak(u){current=u},
 cancel(){cancelled++},
 pause(){paused=true},
 resume(){paused=false}
}
const warning={}
const n=new Narration({setAttribute(){}},warning,()=>{})
n.start()
assert.ok(n.enabled && n.fallback && !warning.hidden)
assert.equal(n.advance(0,10),10)
available=[{lang:'es',localService:false},{lang:'en',localService:true},...locals]
n.load()
assert.ok(n.available && warning.hidden)

const roles=new Map()
let t=0
for(const q of voices){
 const [start,end,text,role]=q
 assert.ok(start>=t && start<end && end<=duration)
 // Incluso con cuadros perdidos debe entrar en la frase, sin saltarla.
 assert.equal(n.advance(t,duration),start)
 assert.equal(cueAt(start),q)
 n.play(q,1)
 assert.equal(current.text,text)
 assert.ok(locals.includes(current.voice))
 if(q[4]?.volume)assert.equal(current.volume,q[4].volume)
 if(q[4]?.pitch)assert.equal(current.pitch,q[4].pitch)
 if(q[4]?.pace)assert.equal(current.rate,q[4].pace)
 if(role==='Cristal')assert.ok(voices.some(v=>v[3]==='Viajero'&&v[2]===text&&v[1]<start))
 roles.set(role,current)
 n.pause()
 assert.ok(paused)
 n.start()
 assert.ok(!paused)
 t=n.advance(start,end+1)
 assert.equal(cueAt(t),q)
 assert.equal(n.active,q)
 current.onend()
 assert.equal(n.active,null)
 n.play(q,1)
 assert.equal(n.active,null)
 t=end
}
assert.equal(cancelled,0)
const hero=roles.get('Viajero')
assert.equal(hero.voice,roles.get('Cristal').voice)
assert.equal(hero.pitch,roles.get('Cristal').pitch)
assert.equal(hero.voice,roles.get('Pensamiento').voice)
assert.ok(hero.volume>roles.get('Pensamiento').volume)
assert.equal(new Set(['Narrador','Viajero','Teo','Milo','Bram','Lira'].map(r=>roles.get(r).voice)).size,6)
const lira=roles.get('Lira'), chair=roles.get('Silla')
assert.equal(chair.voice,lira.voice)
assert.ok(chair.pitch<lira.pitch && chair.rate<lira.rate)
assert.ok(roles.get('Niño').pitch>roles.get('Espectador').pitch)
const echoes=voices.filter(([a,,,role])=>a>=partStart[3]&&role==='Cristal')
assert.deepEqual(echoes.map(q=>q[2]),['Probando… uno, dos…'])
assert.ok(!voices.some(q=>q[2].includes('de tu especie') || (q[0]<8 && q[1]>7.2)))
assert.equal(voices[0][2],'Estás a punto de conocer a un chico que te va a salvar. Lleva tres años entrenando para matar a los…')
assert.equal(voices[0][1],7.2)
assert.deepEqual(score[0].fx.filter(([t])=>t<8).map(q=>q[1]),['flutter','flutter','glitch'])
const nostalgia=score[12].lines
assert.equal(nostalgia[4][0]-nostalgia[3][1],3)
// Cambiar el orden de las voces no debe hacer que Lira pierda su voz local.
const female={name:'Microsoft Elvira',lang:'es-ES',localService:true}
available=[{...female,localService:false},...locals,female]
n.load()
for(const role of ['Lira','Silla']){
 n.play(voices.find(q=>q[3]===role),1)
 assert.equal(current.voice,female)
 current.onend()
}
n.play(voices[0],1)
const previous=current
n.cancel()
n.play(voices[1],1)
previous.onerror()
assert.equal(n.active,voices[1])
current.onerror()
assert.ok(n.fallback && !warning.hidden)
n.toggle()
assert.ok(!n.enabled && warning.hidden)
console.log('OK ·',voices.length,'intervenciones con motor simulado, pausas, saltos y errores')

// AudioContext mínimo para detectar efectos de la plazuela sin fuente sonora.
const sound=new Sound()
let starts=0
const param={setTargetAtTime(){},setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}}
const node=()=>({gain:param,frequency:param,Q:{},connect(next){return next},start(){starts++},stop(){}})
sound.ctx={currentTime:0,createOscillator:node,createBufferSource:node,createBiquadFilter:node,createGain:node}
sound.on=true
sound.resetBus()
sound.air()
const fx=sound.fx.filter(([at])=>at>=partStart[3])
for(const kind of ['hinge','coins','breakMagic','echo','pulse','magic','laugh'])
 assert.ok(fx.some(([,name])=>name===kind),'Falta el efecto '+kind)
for(const [at,kind] of fx){
 const scene=score.findLast(s=>s.start<=at),before=starts
 assert.ok(at<scene.start+scene.duration)
 sound.prev=at-.00001
 sound.sample(at,1,!!cueAt(at),score.indexOf(scene)+1,at-scene.start)
 assert.ok(starts>before,'Efecto sin audio '+kind+' en '+at)
}
console.log('OK ·',fx.length,'efectos de la plazuela')
