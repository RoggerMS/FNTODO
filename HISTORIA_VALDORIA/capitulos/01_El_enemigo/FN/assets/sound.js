import {effects,score} from './cues.js'
import {palmHits} from './applause.js'
// Partitura original para el montaje. Cada entrada se sincroniza con el cabezal.
export class Sound {
 constructor(){
  this.on=false;this.prev=-1
  this.events=[]
  const add=(...e)=>this.events.push(e)
  const chords=[[43,50,57,62],[39,46,55,60],[41,48,55,57],[38,45,53,60],[43,50,58,62],[46,53,60,65],[41,48,57,64],[48,55,62,64]]
  chords.forEach((c,i)=>c.forEach((m,j)=>add(i*3.75+j*.12,m,4.8,.048/(j+1)**.4,'sine',.7)))
  for(const [t,n] of [[1,74],[1.8,69],[3,67],[6,62],[8.9,70],[9.8,69],[11,65],[12.8,62],[15.31,79],[15.43,86],[16.3,81],[18,74],[19,72],[22,69],[24,76],[26.3,74],[27,79],[27.7,81],[28.47,86]]){
   add(t,n,2.48,.045,'sine',.024);add(t,n+12,1.22,.012,'sine',.012)
  }
  // Los motivos del montaje aprobado acompañan de nuevo el hallazgo y la salida.
  const jewel=score[2].start,street=score[3].start
  for(const note of this.events){
   const t=note[0]
   if(t>=18)note[0]=street+11+(t-18)*1.7
   else if(t>=15)note[0]=jewel+25+(t-15)
   else if(t>=7)note[0]=score[1].start+(t-7)*2
  }
  for(let i=0;i<7;i++)for(const d of [0,12,19,28])add(street+22+i*.96,55+d,2.3,.025/(1+d*.06),'sine',.018)
  // Las marcas de la hoja de montaje describen cada tanda. La mezcla
  // dispara una sola percusión por cada contacto real, incluso tras buscar.
  this.fx=effects.filter(([at,kind])=>!(kind==='clap'&&at>=score[28].start||kind==='ovation'||kind==='distant'))
  for(const hit of palmHits)this.fx.push([score[hit.scene-1].start+hit.at,'palm',hit])
  const steps=(scene,a,b,dt)=>{for(let t=a;t<b;t+=dt)this.fx.push([score[scene-1].start+t,'step'])}
  steps(4,14.89,26.45,.48);steps(12,31.31,34.83,.51);steps(16,60.73,78,.49)
  for(let t=1.67;t<4.7;t+=.55)this.fx.push([t,'wheels'])
  for(const t of [1.15,2.95,5.18,11.56,16.6,21.21,32.2,44.48])this.fx.push([t,'drip'])
  this.fx.sort((a,b)=>a[0]-b[0])
  this.loops=[]
 }
 unlock(){
  if(!this.ctx){
   const AC=window.AudioContext||window.webkitAudioContext
   if(!AC){this.on=false;return}
   const c=this.ctx=new AC()
   this.buffer=c.createBuffer(1,c.sampleRate*3,c.sampleRate)
   const ar=this.buffer.getChannelData(0)
   for(let i=0,w=13;i<ar.length;i++){w=w*16807%2147483647;ar[i]=2*w/2147483647-1}
   this.resetBus()
  }
  this.ctx.resume()
 }
 resetBus(){
  const c=this.ctx
  this.bus=c.createGain();this.bus.connect(c.destination)
  this.bed=c.createGain();this.bed.connect(this.bus)
 }
 stop(){
  for(const q of this.loops)q.source.stop()
  this.loops=[]
  if(this.bus){this.bus.disconnect();this.resetBus()}
  this.prev=-1
 }
 air(){
  const c=this.ctx
  // Viento y bandas de resonancia vocal lejanas. Ninguna contiene palabras.
  for(const [hz,type,q] of [[530,'lowpass',.5],[310,'bandpass',4],[685,'bandpass',6],[1310,'bandpass',8]]){
   const source=c.createBufferSource(),gain=c.createGain(),filter=c.createBiquadFilter()
   source.buffer=this.buffer;source.loop=true;filter.type=type;filter.frequency.value=hz;filter.Q.value=q
   gain.gain.value=0;source.connect(filter).connect(gain).connect(this.bed)
   source.start(0,this.loops.length*.37)
   this.loops.push({source,gain,filter,hz})
  }
 }
 sample(t,rate,talking,n,local){
  if(!this.on||!this.ctx)return
  const c=this.ctx,now=c.currentTime
  if(!this.loops.length)this.air()
  const inside=n===24&&local>17.7||n===25||n===26&&!(local>=15&&local<20||local>=31&&local<38.3)||n===27
  // Al reconocer el gesto de la madre se apagan primero las voces agudas.
  // En el flashback solo hay aire doméstico y ruidos de cocina.
  const fade=(a,b)=>Math.min(1,Math.max(0,(local-a)/(b-a)))
  const hush=n===30?fade(32.7,38.3)-fade(55.24,57.62):0
  // El cuento ocupa el espacio sonoro de la plaza. En negro solo queda la puerta.
  const finale=n===33
  const town=finale?(1-fade(51,57))*.76+.24*(1-fade(317,324)+fade(519,520)-fade(539,540)+fade(561,562)-fade(577,584)):1
  const busy=n===31?.009:n===32?.16:finale?town:inside?.13:n===30&&local>33?(1-hush)*(1-.991*fade(68.18,70.34)):n===28&&local<15?.35:n>4?1:n===4?.22+.78*Math.min(1,local/27):.19
  const silent=n===5&&local>=3.82&&local<5.25||finale&&(
   local>=190.5&&local<192.5||local>=453.2&&local<455.2||local>=620.84&&local<623.84)
  const airLevel=finale?(1-fade(320,324)+fade(519,520)-fade(577,584))+.13*(fade(323,324)-fade(518,519)):1
  this.bus.gain.setTargetAtTime(silent?0:1,now,.016)
  this.bed.gain.setTargetAtTime(talking?.26:t>=7.2&&t<8?.04:1,now,.055)
  this.loops.forEach(({gain,filter,hz},i)=>{
   const drift=Math.sin(t*(i+1)*2.37)
   filter.frequency.setTargetAtTime(hz*(1+.14*drift)*(1-.72*hush),now,.14)
   gain.gain.setTargetAtTime(i?busy*(.036+.018*drift)*(1+.4*Math.sin(t*9+i)):airLevel*(.052+.012*drift)*(1-.71*hush),now,.11)
  })
  if(this.prev<0||t<this.prev)this.prev=t-.05
  const play=(source,output,delay,d,a,rise=.008,bus=this.bus)=>{
   const g=c.createGain(),start=now+delay/rate
   output.connect(g).connect(bus)
   g.gain.setValueAtTime(.00001,start);g.gain.linearRampToValueAtTime(a,start+rise/rate)
   g.gain.exponentialRampToValueAtTime(.00001,start+d/rate)
   source.start(start);source.stop(start+d/rate+.01)
  }
  function tone(hz,d,a,end=hz,delay=0,type='sine',rise=.008,bus){
   const o=c.createOscillator()
   o.type=type;o.frequency.setValueAtTime(hz,now+delay/rate)
   o.frequency.exponentialRampToValueAtTime(end,now+(d+delay)/rate)
   play(o,o,delay,d,a,rise,bus)
  }
  const noise=(hz,d,a,delay=0,q=1.3)=>{
   const b=c.createBufferSource(),f=c.createBiquadFilter()
   b.buffer=this.buffer;f.type='bandpass';f.frequency.value=hz;f.Q.value=q;b.connect(f)
   play(b,f,delay,d,a)
  }
  for(const [at,pitch,d,a,type,rise] of this.events)if(at>this.prev&&at<=t){
   const hz=440*2**((pitch-69)/12)
   tone(hz,d,a,hz,0,type,rise,this.bed)
  }
  for(const [at,kind,hit] of this.fx){
   if(at<=this.prev||at>t)continue
   switch(kind){
    case 'tap':tone(262,.132,.147,162);noise(1480,.086,.209);break
    case 'cover':tone(311,.093,.106,217);noise(1132,.087,.117);break
    case 'door':tone(127,.54,.26,67);tone(232,.28,.11,170);noise(487,.217,.39);break
    case 'gasp':noise(1210,.39,.111,0,.72);noise(521,.51,.103,.083);break
    case 'palm':{
     const gain=hit.volume*(talking?.52:1)
     noise(hit.hz,.084,gain,0,1.06)
     noise(hit.hz*.37,.109,gain*.7,.006,.91)
     break
    }
    case 'cheer':
     for(let j=0;j<13;j++){
      const shift=j*.051+.018*Math.sin(j*13)
      noise(861+719*(1+Math.sin(j*17)),.11,j%3?.079:.106,shift,1.12)
      noise(393,.137,.044,shift+.017)
     }
     break
    case 'reverse':
     for(let j=0;j<22;j++)noise(2410-85*j,.14,.118-.004*j,.119*j)
     tone(142,2.69,.127,754,0,'sine',1.7);break
    case 'plate':noise(479,.084,.09);tone(1264,.21,.044,1226);tone(2401,.14,.022,2345,.049);break
    case 'kitchen':noise(826,.84,.031);tone(1448,.21,.016,1433,.18);tone(2007,.18,.019,1992,.27);noise(338,.49,.039,.52);break
    case 'latch':noise(1340,.19,.13);tone(612,.092,.09,371,.16);break
    case 'breath':noise(663,.69,.082,0,.62);noise(1340,.43,.045,.16);break
    case 'flutter':
     for(let j=0;j<4;j++)noise(2350-242*j,.124,.045-.007*j,.093*j,.81)
     break
    case 'glitch':
     for(let j=0;j<10;j++){noise(650+(j%3)*1250,.079,.27,j*.08);tone(140+43*(j%4),.079,.05,315,j*.08,'square')}
     break
    case 'drop':case 'drip':tone(927,.106,kind==='drop'?.13:.04,396);noise(2110,.13,.061);break
    case 'wheels':noise(175,.48,.103);tone(107,.12,.02,87,.14);noise(810,.2,.024,.31);break
    case 'hoof':tone(149,.19,.16,52);noise(544,.14,.32);noise(929,.12,.18,.11);break
    case 'splash':noise(2048,.73,n===5?.29:.046);noise(867,.49,.11,.12);break
    case 'slip':noise(717,.59,.14);tone(172,.29,.037,90);break
    case 'step':case 'steps':noise(289,.165,.21);noise(791,.093,.055,.07);break
    case 'knock':case 'wood':tone(184,.156,.22,132);noise(831,.124,.21);break
    case 'drain':tone(1130,1.35,.055,124,0,'sine',.24);noise(1520,1.05,.046,.1);break
    case 'charge':tone(230,1.18,.042,1175,0,'sine',.39);break
    case 'fray':for(let i=0;i<4;i++)noise(1650+i*230,.12,.1,i*.073);break
    case 'land':noise(275,.32,.29);tone(128,.2,.11,49);noise(680,.16,.12,.045);break
    case 'pulley':for(let i=0;i<7;i++){tone(192,.18,.04,307,i*.16,'triangle');noise(720,.17,.09,i*.16)}break
    case 'clap':for(let i=0;i<6;i++)noise(1480,.12,.13,i*.32);break
    case 'rope':tone(300,.32,.037,526,0,'triangle');noise(770,.26,.072);break
    case 'bread':case 'paper':noise(2203,.37,.1);noise(1414,.27,.064,.1);break
    case 'pocket':case 'cloth':noise(1309,.37,.081);noise(722,.18,.05,.08);break
    case 'jump':case 'blow':noise(810,.53,.095,0,.51);break
    case 'stomach':for(let i=0;i<6;i++){tone(82+12*Math.sin(i),.34,.094,56,.146*i,'triangle');noise(207,.29,.15,.141*i)}break
    case 'laugh':for(let i=0;i<3;i++)noise(491,.24,.055,i*.21,3);break
    case 'coins':tone(2460,.23,.053,2320);tone(3350,.18,.027,3260,.072);break
    case 'hinge':noise(490,.46,.063);tone(204,.39,.024,320,0,'triangle');noise(218,.17,.13,.4);break
    case 'breakMagic':tone(580,.39,.045,87);noise(1253,.18,.068,.18);tone(98,.2,.066,48,.3);break
    case 'tin':tone(1790,.44,.086);tone(2600,.17,.032);break
    case 'pulse':tone(114,.32,.119,84);tone(433,.26,.023);break
    case 'echo':tone(1154,.59,.034);tone(1722,.81,.017,1730,.114);break
    case 'portal':tone(88,.97,.097,369);noise(822,.94,.089);break
    case 'heat':noise(3236,.43,.117);tone(630,.44,.04,1180);break
    case 'bell':case 'magic':case 'sparkle':case 'catch':
     tone(880,.73,.045);tone(1320,.65,.023,1334,.086);break
   }
  }
  this.prev=t
 }
}
