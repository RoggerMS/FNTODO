// La cámara permanece dentro. Sólo la madera inmediata al hueco recibe luz.
// El fondo se calcula una vez. El polvo y el reflejo siguen el tiempo del plano.
import * as T from 'three'
import {armIK} from './arms.js'
import {finalBeats} from './finalCues.js'

// Tras la toma común de N19, Ivo reúne fuerzas para dos golpes más.
// Cada arco parte del apoyo real sobre las tablas en el fotograma solicitado.
// Se conserva la izquierda, la postura del cuerpo y el deslizamiento por fatiga.
export function finishPlea(actor,t){
 if(t<finalBeats[0]-.44)return
 const d=actor.right,step=T.MathUtils.smoothstep
 const [a,b]=finalBeats
 const wind=step(t,a-.44,a-.16)-step(t,a-.16,a)
 const recoil=step(t,a+.045,a+.278)-step(t,b-.192,b)
 const drop=step(t,b+.045,b+.58)
 const pull=wind+.92*recoil+.71*drop
 if(pull<=0)return
 const local=o=>actor.root.worldToLocal(o.getWorldPosition(new T.Vector3()))
 const wrist=local(d.hand)
 const rotation=actor.root.getWorldQuaternion(new T.Quaternion()).invert()
   .multiply(d.hand.getWorldQuaternion(new T.Quaternion()))
 wrist.x-=.016*pull
 wrist.y-=.053*pull+.108*drop
 wrist.z-=.157*pull
 rotation.premultiply(new T.Quaternion().setFromEuler(new T.Euler(.11*pull,.31*pull,.085*pull)))
 armIK(d,wrist,new T.Vector3(-.62,-1,-.35),rotation)
 for(const [i,finger] of d.fingers.entries()){
  finger.knuckle.rotation.x-=pull*(.123+.041*i)
  finger.middle.rotation.x-=pull*(.246+.033*i)
  finger.tip.rotation.x-=.14*pull
 }
}
let door
const W=1280,H=720,X=735,Y=263
const hash=i=>{const n=Math.sin(i*87.14+24.17)*3758.77;return n-Math.floor(n)}
const seam=y=>X-(y-Y)*.038+1.2*Math.sin(y*.035)+.73*Math.sin(y*.173)+.44*Math.cos(y*.31)

function timber(){
 const layer=document.createElement('canvas')
 layer.width=W;layer.height=H
 const g=layer.getContext('2d'),image=g.createImageData(W,H)
 const data=image.data
 for(let y=0;y<H;y++){
  const edge=seam(y),shade=1-.65*T.MathUtils.smoothstep(y,470,560)
  for(let x=0;x<W;x++){
   const dx=x-edge,dy=y-Y
   const board=Math.floor(dx/178),u=dx-178*board
   const fade=Math.max(0,1-(dx/523)**2-(dy/492)**2)**2
   if(!fade)continue
   const i=4*(x+y*W)
   const grain=x+.035*y+2.7*Math.sin(y*.023+x*.033)+1.5*Math.cos(x*.088+y*.017)
   const grooves=.38*hash(Math.floor(grain))+.27*Math.sin(.38*grain)+.35*hash(i)
   const ridge=Math.min(u,178-u)
   const dark=ridge<3?.13:ridge<6?1.54:1
   const wood=fade*dark*(.65+hash(board)*.5+grooves)*shade
   const rim=37*Math.exp(-Math.abs(dx)/14-Math.abs(dy)/74)
   data[i]=13*wood+rim
   data[i+1]=10*wood+.72*rim
   data[i+2]=11*wood+.42*rim
   data[i+3]=255
  }
 }
 g.putImageData(image,0,0)
 return layer
}

export function lastLight(canvas,t){
 canvas.hidden=t<=625.4||t>=631.4
 if(canvas.hidden){
  if(t>=623.84)canvas.getContext('2d').clearRect(0,0,W,H)
  return
 }
 const step=(a,b)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)}
 const first=step(625.4,626.68),open=step(626.67,630.73)
 const power=first*(.42+.58*open)*(.99+.01*Math.cos(t*4))
 const g=canvas.getContext('2d')
 if(!door)door=timber()
 g.clearRect(0,0,W,H)
 g.save()
 g.globalAlpha=power
 g.drawImage(door,0,0)
 g.globalCompositeOperation='lighter'
 function glow(x,y,w,h,r,gold,b,opacity,angle=0){
  g.save()
  g.translate(x,y);g.rotate(angle);g.scale(w,h)
  const light=g.createRadialGradient(0,0,0,0,0,1)
  const color='rgba('+r+','+gold+','+b+','
  light.addColorStop(0,color+opacity+')')
  light.addColorStop(.35,color+opacity*.49+')')
  light.addColorStop(1,color+'0)')
  g.fillStyle=light;g.fillRect(-1,-1,2,2)
  g.restore()
 }
 // Pequeñas motas de aserrín escapan de la junta al vibrar la tabla.
 for(const hit of finalBeats){
  const dt=t-hit
  if(dt<=0||dt>.52)continue
  for(let j=0;j<10;j++){
   const age=dt*(.7+.44*hash(537+j))
   const x=X-11-(90+232*hash(j+147))*age
   const y=Y+17*hash(j+93)+242*age*age-49*age*hash(j+65)
   glow(x,y,2.4,1.8,255,212,143,(1-dt/.52)*.51)
  }
 }
 // Conos suaves superpuestos. El haz se ensancha y pierde intensidad en el polvo.
 for(let j=0;j<33;j++){
  const u=j/32,a=2.53+.12*(hash(j)-.5),dist=114+285*u
  glow(X+dist*Math.cos(a),Y+dist*Math.sin(a),dist*1.25,13+112*u,
    255,211,146,.016*(1-.51*u),a)
 }
 for(let j=0;j<139;j++){
  const q=hash(j+45),x=X-528*q+7*Math.sin(t*.87+j)
  const y=Y+(X-x)*.69+(hash(j+251)-.5)*(63+119*q)+13*Math.sin(t*.53+j)
  const r=.51+hash(j+413)**3*2.25
  glow(x,y,r,r,255,231,181,.11+.39*hash(j+343)*(.5+.5*Math.sin(t*1.91+j)))
 }
 glow(X-23,Y+14,183,104,255,179,94,.19,2.49)
 glow(X,Y,56,93,255,197,123,.37)
 glow(X,Y,14,57,255,221,165,.72)
 glow(X,Y,3.6,43,255,249,218,.98)
 // Bordes astillados. Al gritar sólo se filtran unos milímetros más de sol.
 const height=12+24*open
 g.fillStyle='#fff9eb'
 for(let j=-Math.floor(height);j<=height;j++){
  const w=(.85+2.43*open)*(1-(j/height)**2)*(.7+.53*hash(j))
  g.fillRect(seam(Y+j)-w*.5,Y+j,w,1)
 }
 g.restore()
 // La textura de fondo de Three necesita el color ya compuesto sobre negro.
 g.globalCompositeOperation='destination-over'
 g.fillStyle='#000';g.fillRect(0,0,W,H)
 g.globalCompositeOperation='source-over'
}
