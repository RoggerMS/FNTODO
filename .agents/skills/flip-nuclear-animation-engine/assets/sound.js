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
 unlock(){
  if(!this.ctx){
   this.ctx=new AudioContext();this.bus=this.ctx.createGain();this.bus.connect(this.ctx.destination)
  }
  this.ctx.resume()
 }
 stop(){
  if(this.bus){this.bus.disconnect();this.bus=this.ctx.createGain();this.bus.connect(this.ctx.destination)}
  this.prev=-1
 }
 sample(t,rate){
  if(!this.on||!this.ctx)return
  const ctx=this.ctx,now=ctx.currentTime
  if(this.prev<0||t<this.prev||t-this.prev>1)this.prev=t-.035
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
