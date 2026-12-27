// Simula la API de voz para ensayar el montaje aun en equipos sin voces instaladas.
import assert from 'node:assert/strict'
import {voices, score, cueAt, duration} from '../assets/cues.js'
import {Narration} from '../assets/speech.js'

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
assert.ok(!voices.some(q=>q[2].includes('de tu especie') || (q[0]<8 && q[1]>7.2)))
const nostalgia=score[12].lines
assert.equal(nostalgia[4][0]-nostalgia[3][1],3)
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
