// Instantes de contacto en segundos del plano. Teo ocupa la pista -1.
// El reparto, la cámara y el audio pueden consultar la misma toma al saltar.
const {sin,min,max}=Math
function ease(t,a,b){
 const u=min(1,max(0,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
const tracks=new Map()
export const palmHits=[]
function take(scene,start,end,seats,pace,level){
 for(const seat of seats){
  const phase=1.61*seat+start
  const delay=seat===-1?0:.081+.38*(.5+.5*sin(phase*3.2))
  const interval=pace*(1+.13*sin(phase))
  const beats=[]
  let next=start+delay
  // La voz del narrador amortigua el aplauso y alarga el gesto.
  while(next<=end){
   const slow=scene===33&&next<65?ease(next,52.75,54.36):0
   const at=Math.round(next*10000)/10000
   beats.push(at)
   const volume=(seat===-1?.136:.048)*level*(1-.66*slow)*(.88+.12*sin(next*4))
   palmHits.push({scene,at,seat,volume,hz:1270+443*sin(phase)+150*sin(8.1*next)})
   next+=interval*(1+.075*sin(beats.length*1.6+phase))*(1+1.52*slow)
  }
  const key=scene*100+seat
  if(!tracks.has(key))tracks.set(key,[])
  tracks.get(key).push({beats,phase,interval})
 }
}
take(29,32,36.28,[-1,0,1,2,3,5,6,7,8,10,11],.356,.89)
// Segunda reacción al grito del público, con varios espectadores señalando.
take(30,11.83,19.66,[0,3,6,7,8],.418,.51)
// La madre, el bebé, la tía y la niña conservan sus gestos propios.
// La elfa lleva una bolsa y la esfera en las manos.
const standing=[-1,0,1,6,7,8,10,11]
take(33,41.76,62.26,standing,.338,1)
// La última tanda atraviesa el corte del rebobinado. Desacoplar sus golpes
// del barrido de 39 s en 3 s evita el parpadeo de los brazos al retroceder.
take(33,303.85,305.19,standing,.438,.49)
export function applause(scene,t,seat=-1){
 const list=tracks.get(scene*100+seat)
 if(!list)return
 for(const {beats,phase,interval} of list){
  const first=beats[0],last=beats.at(-1)
  if(t<=first-.57||t>=last+.59)continue
  const weight=ease(t,first-.57,first-.14)*(1-ease(t,last+.16,last+.59))
  const k=beats.findLastIndex(beat=>beat<=t)
  // Pausa de contacto de 38 ms seguida de una apertura y una vuelta más rápida.
  const a=k<0?first-interval:beats[k],b=beats[k+1]??last+interval
  const peak=a+(b-a)*.55
  const open=k<0?1-ease(t,peak,b-.019):k===beats.length-1?
   ease(t,a+.019,peak):ease(t,a+.019,peak)-ease(t,peak,b-.019)
  const arc=(.171+.023*sin(phase))*(1+.067*sin(t*3.36+phase))
  return {weight,gap:arc*open,height:.303+.036*sin(phase)+.017*sin(3*t+phase)+.016*open,
   angle:.617+.147*sin(phase)+.098*sin(2*t+phase),seat}
 }
}
