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
  for(let t=18.25;t<29.5;t+=1/(2*1.18*1.04))add(t,32,.12,.037,'triangle',.017)
  for(let i=0;i<7;i++)for(const d of [0,12,19,28])add(23+i*.96,55+d,2.3,.025/(1+d*.06),'sine',.018)
 }
 // Efectos no musicales. Todo se evalúa sobre el mismo reloj de montaje.
 bank(){
  this.fx=[]
  const noise=(at,d,hz,gain,kind='bandpass')=>this.fx.push([at,d,hz,gain,kind])
  noise(.14,.66,2900,.075)
  for(let j=0;j<7;j++)noise(5.60+.103*j,.04+(j%3)*.031,600+j%3*1350,.16)
  noise(6.47,.09,1930,.096)
  for(const at of [7.25,7.74,8.35,14.35,15.35,17.51,30.57,31.24,38.18,41.55,48.31,50.52,87.15,141.67,145.8,172,190,198,213.38,214.14,216.3,222.33,225.6,226,231.6,242.94,249.36,252.17,258.9,291.68,301.39,309.25,319,332.4])noise(at,.17,501,.087)
  for(const [a,b] of [[58,64],[73,76],[78,82],[114,116],[246,250],[332,350]])for(let j=a;j<b;j+=.48){noise(j,.129,212,.11);noise(j+.08,.087,581,.052)}
  for(let t=23;t<39;t+=.39){const g=.28*Math.exp(-Math.abs(t-31)*.31);noise(t,.1,205,g);noise(t+.148,.085,329,g*.9);noise(t+.27,.19,720,g*.37)}
  noise(31.78,.48,2430,.19);noise(32.1,.55,1020,.09)
  for(let j=0;j<7;j++)noise(171.16+j*.134,.31,115+23*Math.cos(j),.42,'lowpass')
  for(const v of [19.64,20.1,93.12,94.12,95.12,102.12,106.25,116.6,119.9,121.3,124,205,217.9,314.26,314.73,316,317])noise(v,.48,2130,.055)
  for(let j=0;j<3;j++){noise(338.42+j*.57,.26,178,.43);noise(338.42+j*.57,.115,765,.124)}
  this.fx.sort((a,b)=>a[0]-b[0])
 }
 ambience(t,rate){
  const c=this.ctx,now=c.currentTime
  if(!this.buffer){
   this.bank()
   this.buffer=c.createBuffer(1,c.sampleRate*3,c.sampleRate)
   let ar=this.buffer.getChannelData(0),w=13
   for(let i=0;i<ar.length;i++){w=w*16807%2147483647;ar[i]=2*w/2147483647-1}
  }
  const burst=(length,hz,amp,kind,loop=false)=>{
   let q=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter()
   q.buffer=this.buffer;q.loop=loop;f.type=kind;f.frequency.value=hz;f.Q.value=loop?.43:1.9
   q.connect(f);f.connect(g);g.connect(this.bus)
   g.gain.value=.00001;g.gain.linearRampToValueAtTime(amp,now+(loop?.24:.014))
   if(!loop)g.gain.exponentialRampToValueAtTime(.00001,now+length/rate)
   q.start(now)
   if(!loop)q.stop(now+.05+length/rate)
   return {q,g,f}
  }
  if(!this.air)this.air=burst(0,380,.023,'lowpass',true)
  this.air.f.frequency.setTargetAtTime((t<25?500:1110)+128*Math.sin(2.13*t),now,.1)
  for(const [at,...args] of this.fx)if(at>this.prev&&at<=t)burst(...args)
 }
 unlock(){
  if(!this.ctx){
   this.ctx=new AudioContext();this.bus=this.ctx.createGain();this.bus.connect(this.ctx.destination)
  }
  this.ctx.resume()
 }
 stop(){
  if(this.air){this.air.q.stop();this.air=null}
  if(this.bus){this.bus.disconnect();this.bus=this.ctx.createGain();this.bus.connect(this.ctx.destination)}
  this.prev=-1
 }
 sample(t,rate){
  if(!this.on||!this.ctx)return
  const ctx=this.ctx,now=ctx.currentTime
  if(this.prev<0||t<this.prev||t-this.prev>1)this.prev=t-.035
  this.ambience(t,rate)
  for(const [at,n,d,a,type,rise] of this.events){
   if(at>t||at<=this.prev)continue
   const o=ctx.createOscillator(),g=ctx.createGain()
   o.frequency.value=440*2**((n-69)/12);o.type=type;o.connect(g);g.connect(this.bus)
   g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(a,now+rise/rate)
   g.gain.exponentialRampToValueAtTime(.00002,now+d/rate);o.start();o.stop(now+d/rate+.02)
  }
  this.prev=t
 }
}
