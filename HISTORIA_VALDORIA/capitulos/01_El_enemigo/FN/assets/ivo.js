// Ivo · seis años. El mismo esqueleto y las mismas manos en Neral y en C494.
// Su origen es el suelo entre los pies. +Z hacia la mirada, +Y hacia arriba.
import * as T from 'three'
import {Actor} from '../../../01_El_enemigo/FN/assets/actor.js'
const {sin,cos,PI,abs,pow}=Math, tau=2*PI
const v=(...p)=>new T.Vector3(...p)
const smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
const mix=T.MathUtils.lerp
const cloth=(color,map)=>new T.MeshStandardMaterial({color,roughness:.87,side:T.DoubleSide,...(map?{map}:{})})
const ring=new T.SphereGeometry(1,24,16)
function mount(g,obj,x=0,y=0,z=0){
 obj.position.set(x,y,z);g.add(obj)
 if(obj.isMesh)obj.receiveShadow=obj.castShadow=true
 return obj
}
const group=(g,...pos)=>mount(g,new T.Group(),...pos)
const mesh=(g,m,geo,...pos)=>mount(g,new T.Mesh(geo,m),...pos)
function oval(g,m,x,y,z,w,h,d){
 const a=mesh(g,m,ring,x,y,z);a.scale.set(w,h,d);return a
}
function cord(g,m,r,...pts){
 return mesh(g,m,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>v(...p))),Math.max(9,pts.length*3),r,7))
}
// Superficie periódica con costura UV invisible en el dorso.
function surface(g,m,n,k,fn){
 const geo=new T.BufferGeometry(),idx=[],uv=[],xyz=[]
 for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
  const u=i/n,t=j/k,a=(n+1)*j+i
  xyz.push(...fn((u-.5)*tau,t,j));uv.push(u,1-t)
  if(i<n&&j<k)idx.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(idx);geo.computeVertexNormals()
 const norm=geo.attributes.normal
 for(let j=0;j<=k;j++){
  const a=j*(n+1),b=a+n
  const avg=v().fromBufferAttribute(norm,a).add(v().fromBufferAttribute(norm,b)).normalize()
  for(const p of [a,b])norm.setXYZ(p,...avg.toArray())
 }
 return mesh(g,m,geo)
}
// Cada fila indica altura, radios y desplazamiento. Los pliegues se afinan
// cerca de las costuras para no despegar los remiendos al doblar el codo.
function cut(g,m,rows,detail=0){
 return surface(g,m,detail?48:28,rows.length-1,(w,t,j)=>{
  const [y,rx,rz=rx,z=0,x=0]=rows[j]
  const fold=detail*(.67*sin(7*w+.75*t)+.33*cos(11*w-2*t))*sin(t*PI)
  return [x+sin(w)*rx*(1+fold),y+detail*.098*sin(w*3+t),z+cos(w)*rz*(1+fold)]
 })
}
// Mechones y cuernos curvos. El ancho, la profundidad y el ahusado
// se especifican de raíz a punta en un marco perpendicular a la curva.
function tuft(g,m,path,axis,width,depth,profile=t=>pow(sin(PI*(.18+.82*t)),.67)*(1.17-.43*t)+.006,steps=16){
 const curve=new T.CatmullRomCurve3(path.map(p=>v(...p))),ref=v(...axis)
 const rows=Array.from({length:steps+1},(_,j)=>{
  const t=j/steps,p=curve.getPoint(t),dir=curve.getTangent(t)
  const h=ref.clone().cross(dir).normalize(),z=h.clone().cross(dir).normalize()
  return [p,h,z,profile(t)]
 })
 return surface(g,m,16,steps,(w,t,j)=>{
  const [p,h,z,r]=rows[j]
  return p.clone().addScaledVector(h,width*r*sin(w)).addScaledVector(z,depth*r*cos(w)).toArray()
 })
}
function textile(draw){
 const c=document.createElement('canvas');c.width=1024;c.height=512
 const p=c.getContext('2d')
 p.fillStyle='#fff';p.fillRect(0,0,1024,512)
 draw(p)
 // La irregularidad del hilo queda fijada en la prenda incluso al rebobinar.
 for(let n=0;n<1024;n+=3){
  p.fillStyle='rgba(77,42,32,'+(.032+.023*sin(1.1*n))+')'
  p.fillRect(n,0,1,512);p.fillRect(0,n,1024,1)
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return map
}
function stitches(p,x,y,w,h,color){
 p.lineJoin='round';p.lineWidth=5;p.strokeStyle=color;p.setLineDash([9,7])
 p.strokeRect(x,y,w,h);p.setLineDash([])
}
function patch(p,x,y,w,h,angle,color){
 p.save();p.translate(x,y);p.rotate(angle)
 p.fillStyle='#652b2688';p.fillRect(-3,3,w+6,h+4)
 p.fillStyle=color;p.fillRect(0,0,w,h)
 stitches(p,7,7,w-14,h-14,'#efcf9e')
 p.restore()
}
function dust(p,x,y,r){
 const grad=p.createRadialGradient(x,y,0,x,y,r)
 grad.addColorStop(0,'#75443699');grad.addColorStop(1,'#93543200')
 p.fillStyle=grad;p.fillRect(x-r,y-r,2*r,2*r)
 for(let j=0;j<11;j++){
  p.fillStyle='#97563774';p.beginPath()
  p.ellipse(x+.65*r*sin(1254*j),y+.76*r*cos(149*j),.036*r*(j%3+1),.056*r*j%5,1,0,tau);p.fill()
 }
}
function faceDetails(a){
 let prevKey,dirty
 return (state,t)=>{
  const m=a.face,key=m.userData.key,old=(state.stage||'road')==='road'
  if(key===prevKey&&dirty===old)return

  prevKey=key;dirty=old
  const p=m.map.image.getContext('2d')
  p.save();p.setTransform(2,0,0,2,512,512)
  if(old){dust(p,408,333,41);dust(p,113,366,23)}
  if(['worried','sad','scared'].includes(state.emotion)&&!state.sleep){
   const h=state.emotion==='scared'?65:state.emotion==='sad'?43:47
   const phase=(t+1.7)%4.1
   const blink=state.blink??(phase<.175?sin(PI*phase/.175):0)
   for(const i of [-1,1]){
    const y=18+h*(1-blink)*(state.eyesOpen??1)
    p.beginPath();p.moveTo(i*84,y);p.quadraticCurveTo(i*105,y+5,i*124,y-11)
    p.lineCap='round';p.lineWidth=3.8;p.strokeStyle='#fff4dbce';p.stroke()
    if(state.emotion==='sad'){
     p.fillStyle='#d6effacc';p.beginPath();p.ellipse(i*121,y-5,4.3,7.2,.12,0,tau);p.fill()
    }
   }
  }
  for(const i of [-1,1]){
   p.fillStyle='#98472d94'
   for(const [x,y,r] of [[139,76,2.6],[125,84,2.1],[149,88,1.9]]){p.beginPath();p.arc(i*x,y,r,0,tau);p.fill()}
  }
  p.restore();m.map.needsUpdate=true
 }
}
function hair(a){
 const h=a.head,black=cloth('#211c30'),silk=cloth('#302941'),ink=cloth('#191628'),shine=cloth('#483958')
 const violet=cloth('#7840a5'),lilac=cloth('#bc85da'),wine=cloth('#52246e')
 const ear=cloth('#e58a62'),rose=cloth('#b96047'),peach=cloth(a.palette.skin)
 // La línea de pelo despeja las cejas y baja hasta la nuca detrás de las orejas.
 surface(h,black,60,24,(w,t)=>{
  const b=.002+t*(1.765-.705*cos(w)-.118*cos(2*w)+.043*sin(6*w))
  return [.372*sin(b)*sin(w),.024+.375*cos(b),-.022+.367*sin(b)*cos(w)]
 })
 const fringe=group(h)
 tuft(fringe,black,[[.05,.334,.161],[.105,.295,.272],[.126,.224,.328],[.197,.156,.303]],[0,0,1],.052,.025)
 tuft(fringe,ink,[[-.045,.335,.142],[-.088,.292,.251],[-.15,.245,.312],[-.21,.159,.284]],[0,0,1],.038,.024)
 const locks=[
  [[.046,.318,.19],[-.034,.243,.285],[-.113,.178,.305],[-.19,.158,.3]],
  [[.063,.32,.18],[.073,.256,.279],[.114,.179,.326],[.17,.163,.302]],
  [[.111,.31,.13],[.175,.242,.247],[.214,.199,.258],[.309,.108,.187]],
  [[-.061,.315,.147],[-.174,.251,.214],[-.249,.162,.233],[-.32,.037,.16]],
  [[.015,.335,.17],[.008,.291,.251],[-.006,.223,.318],[-.05,.165,.339]]
 ]
 for(const [j,path] of locks.entries()){
  tuft(fringe,[black,silk,black,silk,black][j],path,[0,0,1],j===4?.045:.084,.046)
 }
 for(const i of [-1,1]){
  const side=group(h);side.scale.x=i
  const axis=[1,0,0]
  // Pabellón redondeado en la base, con el pico corto del niño del libro.
  oval(side,peach,.337,-.019,0,.073,.073,.057).rotation.z=.24
  tuft(side,peach,[[.327,-.031,0],[.378,-.02,.003],[.437,.039,-.014]],[0,0,1],.061,.043)
  oval(side,ear,.376,-.016,.043,.039,.046,.016).rotation.z=-.52
  oval(side,rose,.366,-.019,.056,.018,.026,.007).rotation.z=-.54
  for(let j=0;j<5;j++){
   const z=.111-.068*j
   tuft(side,j%2?black:ink,[[.259,.207,z],[.325,.131,z+.028],[.348,.05,z+.032],[.335+.036*j/4,-.087-.029*j,z+.061]],axis,.065,.042)
  }
  tuft(side,silk,[[.224,.22,.13],[.31,.173,.16],[.342,.066,.16],[.314,-.073,.145]],axis,.059,.035)
  tuft(side,black,[[.208,.303,-.063],[.31,.222,-.105],[.38,.166,-.12],[.414,.15,-.154]],[0,0,-1],.047,.049)
  tuft(side,silk,[[.221,.204,-.165],[.305,.089,-.233],[.355,-.005,-.24],[.393,-.024,-.216]],[0,0,-1],.05,.06)
  const horn=group(side,.225,.281,.031)
  const curl=t=>[.085*sin(2.56*t),.197*t,-.063*t*t]
  function stripe(m,u,d,extra){
   return surface(horn,m,32,22,(w,p)=>{
    const t=u+p*d,[x,y,z]=curl(t),r=.075*pow(1-t,.67)+extra
    const a=Math.atan2(.2176*cos(t*2.56),.197)
    return [x+r*sin(w)*cos(a),y-r*sin(w)*sin(a),z+.924*r*cos(w)]
   })
  }
  stripe(violet,0,1,.0003)
  for(const t of [.24,.44,.66]){
   stripe(wine,t,.034,.0017);stripe(lilac,t+.034,.023,.0022)
  }
  tuft(horn,lilac,[[.049,.049,.054],[.074,.109,.027],[.075,.15,-.009],[.05,.192,-.055]],[0,0,1],.006,.004)
 }
 for(let j=-4;j<=4;j++){
  const u=j*.345,s=sin(u),c=cos(u)
  tuft(h,j%2?black:silk,[[.29*s,.217,-.29*c],[.367*s,.089,-.372*c],[.34*s,-.101,-.35*c],[.316*s,-.231+.04*cos(j*5),-.288*c-.021]],[s,0,-c],.102,.043)
 }
 const cowlick=group(h,0,.347,0)
 tuft(cowlick,silk,[[.13,0,-.01],[.056,.049,.002],[-.04,.095,.038],[-.149,.072,.062]],[0,0,1],.046,.054)
 tuft(cowlick,black,[[.005,.008,-.045],[-.08,.054,-.02],[-.154,.03,.004],[-.198,.043,.045]],[0,0,1],.042,.049)
 tuft(cowlick,black,[[-.087,.006,.04],[.03,.045,.064],[.118,.077,.01],[.162,.064,.008]],[0,0,1],.032,.039)
 for(const x of [-.15,-.111,-.076]){
  tuft(fringe,shine,[[x+.052,.31,.221],[x+.025,.281,.27],[x,.25,.29]],[0,0,1],.008,.006)
 }
 return (t,move)=>{
  cowlick.rotation.z=.08*sin(2.9*t)+move*.19
  fringe.rotation.x=.011*sin(3.62*t)+move*.022
 }
}
function scarf(a){
 const root=group(a.spine,0,.424,0)
 oval(root,cloth('#87102a'),0,.031,0,.21,.083,.193)
 oval(root,cloth(a.palette.skin),0,.075,0,.114,.154,.114)
 const red=cloth('#b61432'),bright=cloth('#df2939'),shade=cloth('#8e142e'),thread=cloth('#fa7953')
 // Tres vueltas de punto, de inclinación opuesta, con el nudo en el hombro.
 for(let i=0;i<3;i++){
  const o=surface(root,[shade,red,bright][i],64,24,(w,t)=>{
   const r=cos(t*tau),y=sin(t*tau),f=.005*sin(3*w+i)
   const x=.208+.012*i+.036*r+f
   return [x*sin(w),-.047+.048*i+.05*y+.042*(i===1?1:-1)*sin(w)-.038*cos(w),(.194+.015*i+.032*r+f)*cos(w)]
  })
  o.rotation.z=.066
 }
 oval(root,red,-.218,-.015,-.096,.089,.086,.109).rotation.z=-.4
 const tails=[]
 for(const i of [0,1]){
  const joint=group(root,-.216,.002,-.146),len=i?.403:.608
  joint.rotation.order='YXZ'
  const tip=group(joint)
  const shape=(w,t)=>{
   const x=sin(w)
   return [.067*x*(.82+.18*t),-len*t+.019*x*t,.018*cos(w)+.012*sin(x*4+.54*t)]
  }
  surface(tip,i?bright:red,28,14,shape)
  for(const off of [.86,.919])surface(tip,thread,28,2,(w,t)=>{
   const [x,y,z]=shape(w,off+t*.015)
   return [x*1.018,y,z+.001*cos(w)]
  })
  for(let j=-4;j<=4;j++){
   const [x,y,z]=shape(Math.asin(j/4),1)
   cord(tip,j%3?red:bright,.005,[x,y+.006,z],[x,y-.021,z+.003],[x+.004,y-.034-.011*cos(j*4),z+.008])
  }
  tails.push(joint)
 }
 return (b,t)=>{
  for(let j=0;j<2;j++){
   const d=tails[j],rush=b.move*(.42+b.run*.35)
   d.rotation.set(.62+.21*j+.07*sin(t*2+j)+rush+.16*b.sit,.22-.34*j,-.74+.71*j+.11*sin(t*2.2+j)+.08*b.swing,'YXZ')
  }
 }
}
function footgear(d,pants){
 const {foot,knee,hip,i}=d
 const mud=cloth('#935434'),skin=cloth('#d88c5b'),nail=cloth('#efac79')
 const wraps=cloth('#e7d9b8'),seam=cloth('#bc9e76'),sock=cloth('#d5b587')
 const hide=cloth('#884329'),sole=cloth('#452331'),cuff=cloth('#aa5b31'),cording=cloth('#efba76')
 cut(hip,pants,[[.074,.056],[.041,.094],[-.072,.096],[-.164,.093],[-.21,.101],[-.269,.091],[-.312,.088],[-.352,.063],[-.363,.01]],.043)
 cut(knee,cloth('#61352b'),[[.038,.068],[-.006,.087],[-.037,.093],[-.052,.084],[-.084,.086],[-.097,.096],[-.128,.094],[-.132,.062]],.038)
 cut(knee,cloth('#885039'),[[-.091,.096],[-.098,.099],[-.124,.098],[-.13,.096]],.028)
 const leg=group(knee),bare=group(foot),band=group(foot),sockTop=group(knee),boot=group(foot)
 cut(leg,skin,[[-.09,.067],[-.141,.065],[-.228,.049],[-.305,.054]])
 oval(bare,skin,0,-.022,.011,.068,.068,.092)
 oval(bare,skin,0,-.05,.071,.078,.041,.087)
 oval(bare,skin,0,-.025,.033,.063,.05,.076)
 oval(bare,mud,0,-.081,.024,.042,.009,.066)
 for(let j=0;j<5;j++){
  const r=.023-j*.0021,x=(j*.03-.054)*i,z=.139-j*.008
  oval(bare,skin,x,r-.09,z,r,r,.029)
  oval(bare,nail,x,1.86*r-.09,z+.013,r*.54,.003,.009)
 }
 oval(band,wraps,0,-.026,.044,.077,.064,.125)
 for(let j=0;j<5;j++){
  const r=.058+.016*sin(j*.8)
  const row=oval(band,j%2?seam:wraps,0,-.025,.117-.036*j,r,.052+(r-.06),.047)
  row.rotation.z=-i*.13
 }
 for(let j=0;j<5;j++){
  const r=.061+.004*j
  const b=cut(leg,j%2?seam:wraps,[[.025,r],[.02,r+.004],[-.023,r],[-.025,r-.008]])
  b.position.y=-.27+.033*j;b.rotation.z=.045*i;b.userData.bandage=true
 }
 cut(sockTop,sock,[[-.111,.082],[-.138,.088],[-.153,.075],[-.164,.082],[-.181,.085],[-.215,.066],[-.315,.071]],.033)
 cut(sockTop,hide,[[-.171,.095],[-.192,.101],[-.239,.086],[-.317,.087]])
 cut(sockTop,cuff,[[-.152,.096],[-.16,.108],[-.196,.106],[-.205,.102],[-.205,.085]],.019)
 // Las botas de Tom son holgadas y tienen la puntera más larga que el pie.
 oval(boot,hide,0,0,0,.09,.098,.097)
 cut(boot,hide,[[.046,.041,.08,.031],[.025,.089,.123,.054],[-.001,.102,.162,.071],[-.048,.105,.168,.072],[-.065,.105,.165,.073]])
 cut(boot,sole,[[-.052,.105,.163,.073],[-.056,.11,.171,.073],[-.084,.109,.17,.073],[-.091,.096,.16,.073],[-.091,.001,.001,.073]])
 cut(boot,cuff,[[-.053,.109,.171,.073],[-.061,.111,.172,.073]])
 for(let j=0;j<3;j++)for(const s of [-1,1]){
  const z=.114+j*.031,y=.051-j*.0115
  cord(boot,cording,.0047,[s*.052,y-.017,z-.017],[0,y+.002,z],[s*-.052,y-.024,z+.015])
 }
 // Los cordones se anudan sobre la lengüeta de cuero.
 for(const side of [-1,1]){
  cord(boot,cording,.0049,[0,.055,.112],[side*.044,.074,.088],[side*.052,.057,.105],[0,.051,.114])
  cord(boot,cording,.0046,[0,.055,.112],[side*.063,.05,.114],[side*.087,-.002,.113])
 }
 oval(boot,cording,0,.054,.114,.017,.012,.012)
 return (stage,wear)=>{
  const b=wear??(stage==='boots'),wrapped=stage==='care'
  leg.visible=!b;boot.visible=sockTop.visible=b
  band.visible=wrapped&&!b;bare.visible=!wrapped&&!b
  for(const o of leg.children)if(o.userData.bandage)o.visible=wrapped
  d.boot=boot;d.bare=bare;d.wraps=band
 }
}
function sleeves(d,shirts){
 const {upperSleeve:u,lowerSleeve:l,i}=d
 const shade=cloth('#bd8557'),edge=cloth('#f1d3a0')
 const upper=cloth('#f2d19a',textile(p=>stitches(p,233,50,3,438,'#d5a974')))
 cut(u,upper,[[.077,.021],[.068,.06],[.043,.09],[-.009,.102],[-.148,.087],[-.188,.092],[-.24,.078],[-.267,.068],[-.281,.02]],.038)
 const sleeve=cut(l,shirts[0],[[.042,.042],[.025,.072],[-.02,.082],[-.048,.085],[-.108,.074],[-.14,.087],[-.168,.073],[-.177,.062],[-.18,.047]],.053)
 const fold=cut(l,edge,[[-.135,.083],[-.148,.09],[-.174,.086],[-.185,.081],[-.193,.075],[-.195,.055],[-.19,.04]],.012)
 cut(l,shade,[[-.165,.086],[-.169,.086]])
 const hem=group(l)
 for(let n=0;n<26;n++){
  const w=tau*n/26
  const thread=oval(hem,shade,.089*sin(w),-.154,.089*cos(w),.006,.0015,.0016)
  thread.rotation.y=w
 }
 // Uñas, nudillos y el pliegue del pulgar se articulan con la última falange.
 const nails=cloth('#efac7c'),warm=cloth('#e19c67')
 for(const [j,f] of d.fingers.entries()){
  const r=[.017,.018,.017,.015][j]
  oval(f.tip,nails,0,f.pad.position.y-.003,.849*r,r*.66,.012,.0031)
  oval(f.knuckle,warm,0,.001,.011,r*.83,.014,.006)
 }
 oval(d.thumbTip,nails,0,.041,.017,.012,.013,.003)
 oval(d.hand,warm,i*.03,-.016,-.021,.035,.042,.018)
 d.sleeve=sleeve;d.cuff=fold
 d.surface[1].scale.set(.046,.074,.046)
 d.surface[1].position.y=-.205
 return stage=>{sleeve.material=shirts[stage==='road'?0:1]}
}
function tailor(a){
 // Suavizar el sombreado solo en la piel infantil. El resto del reparto
 // sigue usando los cinco tonos originales del estudio.
 const ramp=a.face.gradientMap.clone()
 ramp.magFilter=ramp.minFilter=T.LinearFilter
 ramp.needsUpdate=true
 a.face.gradientMap=a.c.skin.gradientMap=ramp
 const {spine:s,pelvis}=a
 const shirt=repaired=>cloth('#f3d497',textile(p=>{
  stitches(p,0,461,1024,31,'#b07046')
  if(repaired)patch(p,574,286,93,95,.13,'#bb8964')
  else{dust(p,390,390,107);dust(p,630,293,67);dust(p,195,344,63)}
  p.fillStyle='#dfba85';p.fillRect(396,258,105,97)
  stitches(p,402,268,93,81,'#fff5d5')
  p.fillStyle='#a97047';p.fillRect(393,253,111,8)
  for(const x of [248,776])stitches(p,x,32,4,409,'#d49b66')
 }))
 const shirts=[false,true].map(fixed=>cloth('#f3d497',textile(p=>{
  if(fixed){patch(p,423,165,160,191,-.11,'#bf9268');patch(p,867,179,123,171,.08,'#c79365')}
  else{dust(p,572,303,129);dust(p,161,375,122)}
 })))
 const pants=i=>cloth('#784839',textile(p=>{
  if(i<0)patch(p,412,209,196,149,-.09,'#e0ba8f')
  stitches(p,739,0,3,512,'#b78869')
 }))
 const tops=[shirt(false),shirt(true)]
 oval(pelvis,cloth('#643327'),0,.012,0,.183,.127,.145)
 const smock=cut(s,tops[0],[[.457,.104,.094],[.429,.157,.131],[.38,.23,.148],[.333,.243,.158],[.263,.208,.16],[.177,.209,.163],[.112,.222,.177],[.043,.237,.182],[-.012,.246,.19],[-.055,.245,.193],[-.077,.226,.17],[-.077,.01,.01]],.039)
 const thread=cloth('#97603a'),wood=cloth('#864326'),knot=cloth('#e1a266')
 cord(s,thread,.006,[0,.35,.156],[.008,.291,.164],[.008,.207,.166])
 for(let j=0;j<2;j++){
  oval(s,wood,.008,.283-.061*j,.169,.021,.022,.011)
  for(const i of [-1,1])oval(s,knot,.008+i*.006,.283-.061*j,.18,.0034,.0034,.002)
 }
 const animateHair=hair(a),animateScarf=scarf(a),paint=faceDetails(a)
 const sides=[a.right,a.left].map(d=>({d,pants:footgear(d,pants(d.i)),top:sleeves(d,shirts)}))
 return (b,t,state)=>{
  const stage=state.stage||'road'
  smock.material=tops[stage==='road'?0:1]
  animateHair(t,b.swing);animateScarf(b,t)
  paint(state,t)
  for(const {d,pants,top} of sides){
   pants(stage,d.i===-1?state.bootR:state.bootL);top(stage)
  }
 }
}
// Todas las poses de Actor se pueden combinar con stage y los puntos de mano.
// Los pies se pueden calzar por separado durante la prueba de las botas (N07).
export function createIvo(){
 const a=new Actor({tailor,outfit:'ivo',gait:'brisk',skin:'#e49b63',horns:false,
  faceSize:1024,cheeks:.64,iris:'#68446f',eyeWidth:44,eyeHeight:54,smile:.87})
 a.root.scale.setScalar(.60)
 // Guardar la clave del vestuario junto a la de la expresión al cambiar en pausa.
 const update=a.update.bind(a)
 a.update=(t,state={})=>{
  const stage=state.stage||'road'
  if((a.stage==='road')!==(stage==='road'))a.face.userData.key=null
  a.stage=stage
  const hipOffset=['idle','wave','look'].includes(state.pose||'idle')?.063:0
  return update(t,{hipOffset,...state})
 }
 a.root.name='Ivo'
 return a
}
