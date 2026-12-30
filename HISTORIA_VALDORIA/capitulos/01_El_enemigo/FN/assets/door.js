// N19 y C494 comparten la distancia a la madera y el ritmo de la toma.
// El reloj empieza en el primer golpe. La preparación acepta tiempos negativos.
import * as T from 'three'
import {lastPlea} from '../../../01_El_enemigo/FN/assets/finalCues.js'
import {createIvo} from './ivo.js'
import {armIK} from '../../../01_El_enemigo/FN/assets/arms.js'
const V=(...p)=>new T.Vector3(...p)
const {sin,cos,PI}=Math,step=T.MathUtils.smoothstep
const knocks=lastPlea.fx.filter(([,key])=>key==='door').map(([t])=>t)
export const plank=.488
// La muñeca lleva el dorso hacia cámara. La yema llega al plano de la palma
// y el pulgar se despliega hacia el centro de la puerta.
function press(a,d,x,y,distance,turn,curl,weight){
 if(!weight)return
 const i=d.i
 const q=new T.Quaternion().setFromEuler(new T.Euler(.18*distance,PI-i*distance*.52,turn,'YXZ'))
 const target=V(x,y,plank-.0413-distance*.169)
 if(weight<1){
  const local=a.root.worldToLocal(d.hand.getWorldPosition(V()))
  target.lerp(local,1-weight)
  target.z-=.038*sin(PI*weight)
  target.y+=.073*sin(PI*weight)
  const from=a.root.getWorldQuaternion(new T.Quaternion()).invert().multiply(d.hand.getWorldQuaternion(new T.Quaternion()))
  q.slerp(from,1-weight)
 }
 armIK(d,target,V(.62*i,-1,-.35),q)
 for(const [j,f] of d.fingers.entries()){
  const reach=f.middle.position.y+f.tip.position.y+f.pad.position.y
  const radius=[.017,.018,.017,.015][j]*.89
  const splay=i*(j-1.3)*(.185-.08*curl)
  const lerp=(a,b)=>a+(b-a)*weight
  f.knuckle.rotation.set(lerp(f.knuckle.rotation.x,-Math.asin((.041-radius)/reach)+.052-.47*curl),0,lerp(f.knuckle.rotation.z,splay),'ZXY')
  f.middle.rotation.x=lerp(f.middle.rotation.x,-.126-.68*curl)
  f.tip.rotation.x=lerp(f.tip.rotation.x,.03-.31*curl)
 }
 const aim=dir=>new T.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize())
 const thumb=aim(V(.86*i,.49,-.08-.41*curl))
 d.thumb.quaternion.slerp(thumb,weight)
 d.thumbTip.quaternion.slerp(thumb.invert().multiply(aim(V(.72*i,.688,-.042-.35*curl))),weight)
}
// Reutilizable en plano entero. El hombro anticipa los golpes y la otra
// mano aguanta el peso. Al gritar, los dedos se abren y resbalan.
export function atDoor(a,t,stage='boots',emotion='worried'){
 const plea=step(t,4.46,5.97),fall=step(t,6.42,7.82)
 const tremor=.0028*sin(31*t)+.0013*cos(51*t)
 let hit=0
 for(const beat of knocks){
  const dt=t-beat
  hit+=step(dt,-.17,0)-step(dt,.036,.24)
 }
 const tired=step(t,3.08,4.12)
 const rest=step(t,5.02,5.85)
 const distance=(1-hit)*(1-rest)*(.71+.22*step(t,1.26,2.53))
 const linger=tired*(1-plea)
 const breath=sin(7.1*t)
 const talk=lastPlea.lines.some(([start,end])=>t>=start&&t<end)
 // Dos últimos pasos. Restar el avance del cuerpo a cada pie fija en el
 // suelo la bota que carga el peso. El desplazamiento se devuelve en metros.
 const left=step(t,-1.94,-1.19),right=step(t,-1.15,-.43)
 const stride=.412,offset=stride*((left+right)*.5-1)
 const foot=(k,x)=>[x,.091+.072*sin(PI*k),stride*(k-1)-offset]
 const walk=sin(PI*left)-sin(PI*right)
 a.update(t,{stage,footL:foot(left,.116),footR:foot(right,-.116),pose:'idle',clock:t,emotion,talk,headPitch:-.12-.084*plea+.08*fall,
  gazeY:.63,weight:.008*sin(3*t)-.034*walk,lean:.036+.046*hit+.025*plea,shrug:.012*hit+.007*breath,
  stretchL:.10,stretchR:.10,hipOffset:.04-.025*(left-right)})
 press(a,a.left,.187+.012*fall,.996+.019*plea-.064*fall+tremor,0,.148+.045*breath,0,step(t,-1.25,-.39))
 const x=-.222-.028*distance+.01*rest+tremor
 const y=1.086+.008*breath+.03*hit-.074*distance-.104*linger+.025*plea-.082*fall+tremor
 press(a,a.right,x,y,distance,-.167+.08*distance+.025*sin(13*t),distance*.72,step(t,-.91,-.185))
 return {hit,distance,rest,offset:offset*a.root.scale.z}
}
// Punto de vista del niño entre sus dos brazos. El cuerpo sigue animado
// detrás de la cámara. En el encuadre solo entran mangas, muñecas y manos.
export function doorShot(canvas){
 const a=createIvo(),scene=new T.Scene(),camera=new T.PerspectiveCamera(44,16/9,.005,3)
 const s=a.root.scale.x
 scene.add(a.root)
 const background=new T.CanvasTexture(canvas)
 background.generateMipmaps=false;background.minFilter=T.LinearFilter
 background.colorSpace=T.SRGBColorSpace
 scene.background=background
 const skin=new T.MeshStandardMaterial({color:'#df9059',roughness:.68})
 for(const d of [a.left,a.right]){
  for(const part of d.surface)part.material=skin
  d.surface[0].children[0].visible=false
  for(const o of [d.lowerSleeve,d.hand])o.traverse(p=>p.layers.set(1))
 }
 const light=new T.PointLight('#ffbf73',0,.53,1.4)
 const fill=new T.HemisphereLight('#e6b090','#705687',0)
 light.position.set(-.073*s,1.15*s,plank*s)
 for(const o of [fill,light]){o.layers.set(1);scene.add(o)}
 camera.layers.set(1)
 camera.position.set(0,1.368*s,-.096*s)
 camera.lookAt(0,1.10*s,plank*s)
 function update(t){
  const motion=atDoor(a,t)
  const shine=step(t,1.56,2.91)*(.48+.52*step(t,3.1,6.88))
  const dim=step(t,0,.83)
  light.intensity=.002*dim+.039*shine
  fill.intensity=.021*dim+.074*shine
  background.needsUpdate=true
  return motion
 }
 return {scene,camera,actor:a,update}
}
