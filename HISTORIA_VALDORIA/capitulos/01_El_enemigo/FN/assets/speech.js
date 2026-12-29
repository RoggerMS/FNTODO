import {voices} from './cues.js'

// Índice preferido, tono, cadencia y proyección. El eco conserva la toma vocal del viajero.
const cast={
 'Niño del libreto':[2,1.47,1.06,.9], 'Lira · pensamiento':[5,1.19,1,.76],
 Caballerito:[6,1.58,1.05,.99], 'Madre del caballerito':[7,1.04,.94,.92],
 'Niño del cuento':[4,1.35,.88,.84], 'Niño · voz real':[4,1.44,.9,1],
 'Milo · recuerdo':[3,.77,.91,.62],
 'Viajero · recuerdo':[0,1.04,1.02,.98], Mamá:[7,.995,.95,.96],
 Viajero:[0,1.04,1,.98], Pensamiento:[0,1.04,.92,.76], Cristal:[0,1.04,1,.91],
 Narrador:[1,.86,.93,1], Teo:[2,1.17,1.03,.96], Milo:[3,.77,.96,1],
 Vendedor:[3,.77,.96,.57], Bram:[4,.69,1.08,1], Lira:[5,1.19,1.03,.99],
 Silla:[5,.73,.83,.91], 'Niño':[2,1.47,1.06,.9], Espectador:[4,.91,1.04,.85],
 Daro:[6,.88,.99,.97], Madre:[5,1.03,.96,.97], Elfa:[5,1.29,1.1,.99],
 'Público':[3,1.19,.89,1], 'Teo · recuerdo':[2,1.17,1.03,.58],
 'Otra voz':[6,.94,1.02,.67]
}
export class Narration {
 constructor(button,warning,refresh){
  this.synth=window.speechSynthesis
  this.enabled=true
  this.button=button;this.warning=warning;this.refresh=refresh
  this.voices=[];this.failed=false;this.active=null;this.last=null
  this.load=()=>{
   this.voices=(this.synth?.getVoices()||[]).filter(v=>v.localService&&/^es(?:[-_]|$)/i.test(v.lang))
   if(this.started)this.status()
   refresh()
  }
  this.synth?.addEventListener?.('voiceschanged',this.load)
  this.load()
 }
 get available(){return !!(this.voices.length&&window.SpeechSynthesisUtterance&&!this.failed)}
 get fallback(){return this.enabled&&!this.available}
 status(){
  this.button.setAttribute('aria-pressed',this.enabled)
  this.warning.hidden=!this.fallback
  this.warning.textContent=this.failed?'No se pudo reproducir la voz. Subtítulos activos.':'Sin voz local en español. Subtítulos activos.'
 }
 start(){
  this.started=true;this.load()
  if(this.active&&this.paused){this.synth.resume();this.paused=false}
 }
 toggle(){
  this.cancel()
  this.enabled=!this.enabled
  this.failed=false
  this.load();this.status()
 }
 pause(){
  if(this.active&&!this.paused){this.synth.pause();this.paused=true}
 }
 cancel(){
  const cancel=this.active
  this.active=this.last=null
  clearTimeout(this.timeout)
  if(cancel)this.synth.cancel()
  if(this.paused)this.synth.resume()
  this.paused=false
 }
 // No se interrumpe una locución porque el reloj haya alcanzado el corte.
 // Las cancelaciones se reservan para saltos explícitos, cambio de modo y salida.
 advance(t,target){
  if(!this.enabled||!this.available)return target
  if(this.active)return Math.min(target,this.active[1]-.0001)
  const next=voices.find(q=>q!==this.last&&q[1]>t&&q[0]<=target)
  return next?Math.min(target,Math.max(t,next[0])):target
 }
 play(q,rate){
  if(!this.enabled||!this.available||!q||this.last===q||this.active)return
  this.last=this.active=q
  const [a,b,text,person,direction={}]=q
  const [index,pitch,pace,level]=cast[person]
  const u=this.utterance=new SpeechSynthesisUtterance(text)
  // La silla es una interpretación de Lira, con su mismo timbre y otra cadencia.
  const lira=person==='Lira'||person==='Silla'||person==='Lira · pensamiento'
  const feminine=v=>/Elvira|Helena|Sabina|M[oó]nica|Paulina|Dalia|Marisol|Luc[ií]a|Conchita|Paloma|female|mujer/i.test(v.name)
  const preferred=person==='Mamá'||person==='Madre del caballerito'?this.voices.filter(feminine).at(-1):lira&&this.voices.find(feminine)
  u.voice=preferred||this.voices[index%this.voices.length];u.lang=u.voice.lang
  u.pitch=direction.pitch??pitch
  u.rate=(direction.pace??pace)*Math.max(.72,Math.min(1.18,rate))
  u.volume=direction.volume??level
  const finish=failed=>{
   if(this.utterance!==u||this.active!==q)return
   clearTimeout(this.timeout);this.active=null
   if(failed){this.failed=true;this.status()}
   this.refresh()
  }
  u.onend=()=>finish(false)
  u.onerror=()=>finish(true)
  // Algunos motores fallan sin emitir onerror. No congelar el montaje en ese caso.
  const check=()=>{
   if(!this.active||this.utterance!==u)return
   if(this.paused||this.synth.speaking)this.timeout=setTimeout(check,2000)
   else finish(true)
  }
  this.timeout=setTimeout(check,Math.max(8000,3000*(b-a)))
  try{this.synth.speak(u)}catch{finish(true)}
 }
}
