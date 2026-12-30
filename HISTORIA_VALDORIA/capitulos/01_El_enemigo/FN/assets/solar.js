// Puesto de Milo. Metros desde la esquina del mostrador, la calle queda en −Z.
// El reloj de escena determina también los contactos. No se integra desde el
// cuadro anterior: un salto de montaje vuelve a evaluar la misma trayectoria.
import * as T from 'three'
import {V,group,at,put,box,ball,cyl,ring,line,PI,sin,cos} from './market.js'

const P=(x,y,z)=>V(x-12,y,z-14)
const lerp=(a,b,u)=>a.clone().lerp(b,u)
const add=(a,x,y,z)=>a.clone().add(V(x,y,z))
const smooth=(t,a,b)=>T.MathUtils.smoothstep(t,a,b)
const clamp=x=>Math.max(0,Math.min(1,x))
const wood=0x804027,honey=0xd98d4d,brass=0xe69b3f,twine=0xffdfa0
// Radio de apoyo con el tallo ladeado contra la lona.
const RADIUS=.121
const TOP=.58,EDGE=-.83,PIVOT=.65,RIGHT=.30,LEFT=-2.37
const pin=P(.56,1.014,.34),handle=P(-.275,1.135,-.671)
const gate=34,contact=45.7,pullStart=68.48,pullEnd=70.14
const pullAt=t=>smooth(t,pullStart,pullEnd)-smooth(t,88.5,90)
const lip=u=>EDGE-.78*u
// Altura de la cara inferior de la lona. Abatir el brazo derecho modifica
// la pendiente transversal y el rodamiento hacia el lado del cajón.
function roof(x,z,u){
 const v=(PIVOT-z)/(PIVOT-lip(u))
 return 2.80-v*(.277+u*(.268+.151*x))
}
function solarEnergy(seconds){
 return 1-.77*smooth(seconds,.88,3.05)-.23*smooth(seconds,3.05,3.95)
}
// Tubo de sección circular, con los dos extremos en coordenadas de mundo.
// La curva es paramétrica para poder dejar seno y latigazo al aflojarse.
function cord(parent,r,color,count=12){
 const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array((count+1)*7*3),3)
 const idx=[]
 for(let i=0;i<count;i++)for(let j=0;j<7;j++){
  const a=7*i+j,b=7*i+(j+1)%7
  idx.push(a,b,a+7,b,b+7,a+7)
 }
 geo.setIndex(idx);geo.setAttribute('position',pos)
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color,side:T.DoubleSide}))
 parent.add(mesh);mesh.frustumCulled=false
 const pts=Array.from({length:count+1},()=>V())
 function draw(a,b,sag=0,sway=0,curve){
  mesh.visible=a.distanceToSquared(b)>1e-9
  for(let j=0;j<=count;j++){
   const u=j/count,q=pts[j].lerpVectors(a,b,u)
   q.y-=4*sag*u*(1-u);q.z+=sway*sin(PI*u)
   if(curve)curve(q,u)
  }
  const d=V(),v=V(),w=V(),tmp=V(0,0,1)
  for(let j=0;j<=count;j++){
   d.subVectors(pts[Math.min(j+1,count)],pts[Math.max(0,j-1)]).normalize()
   if(Math.abs(d.dot(tmp))>.99)tmp.set(1,0,0)
   v.crossVectors(d,tmp).normalize();w.crossVectors(d,v)
   for(let k=0;k<7;k++){
    const x=r*cos(k*2*PI/7),y=r*sin(k*2*PI/7),p=pts[j]
    pos.setXYZ(j*7+k,p.x+x*v.x+y*w.x,p.y+x*v.y+y*w.y,p.z+x*v.z+y*w.z)
   }
  }
  pos.needsUpdate=true;geo.computeVertexNormals()
 }
 return Object.assign(draw,{mesh,pts})
}

export function solarSet(m){
 const lipZ={value:EDGE}
 const p=m.p,stand=group(p,-12,0,-14)
 const crate=m.stool=group(stand,-2.02,0,.405)
 box(crate,wood,0,.28,0,.717,.54,.676)
 for(let j=-2;j<=2;j++){
  box(crate,j%2?honey:0xb46938,j*.148,TOP-.023,0,.144,.046,.712)
  for(const s of [-1,1])box(crate,0xb86935,j*.135,.273,s*.343,.129,.458,.025)
 }
 for(const s of [-1,1]){
  for(const y of [.063,.503])box(crate,honey,0,y,s*.355,.755,.084,.052)
  box(crate,0xd28347,0,.283,s*.368,.718,.069,.033).rotation.z=.52
  for(const i of [-1,1]){
   box(crate,honey,i*.348,.28,s*.332,.072,.56,.069)
   for(const y of [.064,.502])ball(crate,0x583839,.317*i,y,.388*s,.017)
  }
 }
 // Extremo del mostrador bajo la trayectoria. La viga sobresale sobre el cajón.
 box(stand,wood,-1.16,.965,.636,.948,.12,.733)
 box(stand,honey,-1.16,1.073,.277,.957,.138,.082)
 box(stand,wood,-1.744,1.04,.176,.122,.121,.528)
 for(const x of [-1.55,-.78]){
  box(stand,wood,x,.465,.323,.087,.93,.093)
  box(stand,honey,x,1.072,.616,.058,.144,.68)
 }
 box(stand,wood,.526,.49,.26,.092,.98,.251)
 box(stand,honey,.458,.136,.102,.111,.144,.65)
 box(stand,wood,.49,.911,.119,.16,.089,.667)
 box(stand,wood,.498,.444,-.186,.091,.888,.081)
 cyl(stand,brass,.56,.997,.34,.046,.127)
 const knot=ring(stand,twine,.56,1.028,.34,.066)
 knot.rotation.x=PI/2
 // Pivote fijo, dos riostras articuladas, polea y lona de paños contiguos.
 const fabric=[],arms=[]
 m.canopy=[]
 for(let j=0;j<10;j++){
  const g=new T.PlaneGeometry(1,1,5,24)
  const mat=new T.MeshStandardMaterial({color:j%2?0xffdfaa:0xb82e42,roughness:.93,side:T.DoubleSide})
  const face=new T.Mesh(g,mat)
  face.castShadow=true;face.frustumCulled=false;stand.add(face);m.canopy.push(face);fabric.push(g)
 }
 for(const x of [LEFT,RIGHT]){
  box(stand,wood,x,2.13,PIVOT,.075,1.38,.089)
  ball(stand,brass,x,2.8,PIVOT,.083)
  arms.push([x,...[wood,honey].map(c=>cyl(stand,c,0,0,0,.032,1))])
 }
 box(stand,wood,.002,2.628,-.67,.582,.053,.048)
 const wheel=group(stand,-.275,2.58,-.671)
 ring(wheel,brass,0,0,0,.098)
 cyl(wheel,wood,0,0,0,.091,.058).rotation.x=PI/2
 for(let j=0;j<3;j++)box(wheel,brass,0,0,-.033,.16,.015,.01).rotation.z=j*PI/3
 ball(wheel,twine,0,0,-.038,.026)
 const pulley=cord(p,.013,twine),drive=cord(p,.012,brass)
 const eye=m.cord=ring(p,twine,0,0,0,.098)
 const shadeMaterial=new T.MeshBasicMaterial({color:0x382353,transparent:true,opacity:.30,depthWrite:false})
 const shade=box(stand,shadeMaterial,0,.018,0,1,.003,1)
 const shelfShade=box(stand,shadeMaterial,-1.16,1.028,0,.936,.002,1)
 function canopy(u,pressure=0,pos=P(0,0,0),end=handle){
  const edge=lip(u)
  lipZ.value=edge
  for(const [j,g] of fabric.entries()){
   const a=g.attributes.position
   for(let k=0;k<a.count;k++){
    const x=LEFT+(RIGHT-LEFT)*(j+k%6/5)/10,z=PIVOT+(edge-PIVOT)*Math.floor(k/6)/24
    const dent=pressure*.038*Math.exp(-((x-12-pos.x)**2+(z-14-pos.z)**2)/.038)
    a.setXYZ(k,x,roof(x,z,u)+dent,z)
   }
   a.needsUpdate=true;g.computeVertexNormals()
  }
  for(const [x,upper,lower] of arms){
   const start=V(x,2.8,PIVOT),tip=V(x,roof(x,edge,u),edge)
   const elbow=lerp(start,tip,.5)
   elbow.y+=Math.sqrt(Math.max(0,1.18**2-tip.distanceToSquared(start)/4))
   line(upper,start,elbow);line(lower,elbow,tip)
  }
  wheel.rotation.z=-u*6.7
  eye.position.copy(end)
  pulley(P(-.275,2.5,-.671),add(end,0,.096,0),0,0)
  drive(P(-.19,2.59,-.671),P(RIGHT,roof(RIGHT,edge,u),edge))
  const shadow=(mesh,front,back)=>{mesh.position.z=(front+back)/2;mesh.scale.z=back-front}
  shade.scale.x=RIGHT-LEFT;shade.position.x=(RIGHT+LEFT)/2
  shadow(shade,edge+.26*roof(-1,edge,u),1.24)
  shadow(shelfShade,Math.max(.27,edge+.26*(roof(-1.16,edge,u)-1.028)),.99)
 }
 const ties=m.ties=m.blue.map(()=>cord(p,.007,twine,5))
 const newLine=cord(p,.014,twine),endLine=cord(p,.012,brass)
 const main=cord(p,.023,brass),tail=cord(p,.016,twine),lead=cord(p,.011,twine)
 const fibers=[-1,0,1].map(()=>cord(p,.0038,0xffcb7a))
 const noose=ring(p,twine,0,0,0,.053)
 const hub=ball(p,brass,0,0,0,.046)
 for(const [i,f] of m.blue.entries()){
  const skin=f.children[0]
  skin.material=skin.material.clone()
  skin.material.emissive.setHex(0x087eff)
  skin.material.roughness=.34
  const halo=ball(f,new T.MeshBasicMaterial({color:0x55faff,transparent:true,depthWrite:false,side:T.BackSide}),0,0,0,.124,.131,.124)
  f.userData.halo=halo
  if(i===11){
   // Proyección de la arista de la lona sobre la superficie curva. Es visible
   // incluso con el mapa de sombras desactivado en calidad baja.
   skin.material.onBeforeCompile=shader=>{
    shader.uniforms.lipZ=lipZ
    shader.vertexShader='varying vec3 marketPos;\n'+shader.vertexShader.replace('#include <project_vertex>',
     '#include <project_vertex>\nmarketPos=(modelMatrix*vec4(transformed,1.)).xyz+vec3(12.,0.,14.);')
    shader.fragmentShader='varying vec3 marketPos; uniform float lipZ;\n'+shader.fragmentShader.replace('#include <opaque_fragment>', `
     float opening=clamp((-.83-lipZ)/.78,0.,1.);
     float yEdge=2.523-opening*(.268+.151*marketPos.x);
     float shade=smoothstep(-.013,.013,marketPos.z-.26*(yEdge-marketPos.y)-lipZ)
                  *(1.-smoothstep(.285,.315,marketPos.x));
     outgoingLight *= mix(vec3(1.),vec3(.37,.49,.72),shade);
     #include <opaque_fragment>`)
   }
   // Marca natural para reconocer la fugitiva en el conjunto.
   ball(f,0xffdd69,0,-.018,-.11,.027,.027,.008)
   for(let j=0;j<8;j++)ball(f,0xffdf85,.041*cos(j*PI/4),-.018+.041*sin(j*PI/4),-.103,.006)
  }
 }
 function light(f,energy,state,shade=0){
  const q=m.night?0:energy,mat=f.children[0].material
  mat.color.setHex(0x243d91).lerp(new T.Color(0x209efa),q).multiplyScalar(1-.49*shade)
  mat.emissiveIntensity=.66*q+.035
  f.userData.halo.material.opacity=q*.29
  f.userData.energy=q;f.userData.state=state
 }
 function cluster(anchor,time,lift=0){
  hub.position.copy(anchor)
  for(let i=0;i<11;i++){
   const f=m.blue[i],j=i%4,k=Math.floor(i/4)
   const v=P(.894+j*.278+.027*sin(time*1.63+k)+.052*(k%2),1.72+.21*lift+.176*k+.024*cos(time*1.7+j),.537+.227*k)
   if(m.night)v.y=1.11
   f.position.copy(v);f.rotation.z=.064*sin(time*2+i)
   light(f,1,m.night?'reposo':'amarrada')
   ties[i](anchor,add(v,0,-.112,0),m.night?.04:0)
  }
 }
 function knotAt(pos,slip,open){
  const center=add(pos,0,-.099-.018*slip-.024*open,0)
  noose.position.copy(center);noose.rotation.set(PI/2+.56*open,0,0)
  noose.scale.set(.056+.019*open,.056*(1-.72*open),.056)
  fibers.forEach((draw,i)=>{
   const delta=i-1
   draw(add(center,0,0,-.052),add(center,.094+.078*slip,-.051-.07*slip+.028*delta*slip,-.058),.022,0,(q,u)=>{
    q.y+=.006*delta*sin(u*15);q.z+=delta*(.005+.023*slip*u)
   })
  })
  return center
 }
 function reset(t,night,restored=false){
  m.night=night
  canopy(0);newLine.mesh.visible=endLine.mesh.visible=main.mesh.visible=tail.mesh.visible=lead.mesh.visible=false
  cluster(pin,t)
  const f=m.blue[11]
  f.position.copy(P(.543+.02*sin(t*1.73),night?1.113:1.654+.021*sin(t*2),-.32))
  f.rotation.set(0,0,0)
  light(f,1,night?'reposo':'amarrada')
  // Después del trabajo de Teo la duodécima fruta vuelve al racimo.
  if(restored)f.position.copy(P(.613+.022*sin(t*1.7),night?1.11:1.93,.723))
  const peg=restored?pin:P(.51,.965,-.206)
  lead(pin,peg)
  ties[11](peg,knotAt(f.position,0,0))
 }
 return {reset,canopy,cluster,newLine,endLine,light,knotAt,main,tail,lead,ties}
}

// Controles compartidos: palma extendida, centro de un puño y blanco de mirada.
const fist=(a,left=false)=>at(left?a.left.hand:a.right.hand,0,.047,-.058)
const palm=(a,left=false)=>at(left?a.left.hand:a.right.hand,0,.026,-.038)
function localPoint(a,p){
 return a.root.worldToLocal(p.clone())
}
function look(a,state,target,amount=1){
 const aim=localPoint(a,target).sub(V(0,1.38,0))
 const yaw=Math.atan2(aim.x,aim.z),pitch=-Math.atan2(aim.y,Math.hypot(aim.x,aim.z))
 state.headYaw=amount*T.MathUtils.clamp(yaw,-1.24,1.24)
 state.headPitch=amount*T.MathUtils.clamp(pitch-(state.lean||0),-.94,.83)
 state.gazeY=-sin(pitch)*.85;state.gazeX=sin(yaw)*.71
}
function place(ctx,a,x,z,yaw,state,y=0){
 put(a.root,x-12,y,z-14);a.root.rotation.y=yaw
 const name=a===ctx.A?'Viajero':a===ctx.B?'Teo':a===ctx.M?'Milo':'-'
 return ()=>a===ctx.A?ctx.actor(a,name,x-12,z-14,yaw,state,y):ctx.extra(a,true,name,x-12,z-14,yaw,state,y)
}
function walk(state,distance,move,pose='walk'){
 if(move>0)Object.assign(state,{pose,pace:distance,move})
}
function visit(ctx){
 const {t,m,solar,A,B,M,shot,E,W,mood}=ctx
 const fruit=m.blue[11],p=fruit.position
 const near=E(.84,2.87),reach=W(2.68,7.09,.76),probe=E(4.14,5.59)
 const retreat=E(23.4,25.9),leave=E(36.6,42.19),take=W(25.04,36.9,1)
 const shift=E(26.05,27.41)-E(32.01,33.58)
 const dim=solarEnergy(t-27.03),rise=E(33.54,35.18),energy=dim+(1-dim)*E(33.06,34.96)
 const drop=E(30.02,30.96),hold=drop-rise
 const a={emotion:mood(0,'confused',6,'surprised',9,'shy',11,'neutral',14,'confused',20,'shy',24,'confused',30,'surprised',35,'happy',37.6,'confused'),
  headRoll:.13*W(1.23,4.1),lean:.112*reach,
  lh:[.236-.154*probe,1.264-.039*probe,.441+.015*probe,reach,1.57,.063+.45*probe],pointL:probe*reach}
 const b={rh:[-.16+.086*sin(6*t),1.25,.37,1-E(3.3,4.6)],headPitch:.23*W(-1,3.74),headYaw:.25*sin(t),emotion:t>30?'happy':'neutral'}
 const c={emotion:mood(0,'neutral',6.58,'confused',10,'happy',16.4,'confused',18.4,'happy',25,'neutral',35,'happy',38,'confused'),
  headRoll:.136*W(16.25,18.6),lean:.065*take,
  lh:[.14,.88,.38,take,1.24,.85],rh:[-.145,1.016,.479,W(28.3,36.6,.84),PI/2,.13+.21*hold],
  pointL:W(11.1,13.78),armL:1.76*W(11.1,13.78)}
 const go=E(.25,2.78),nearB=E(.12,2.78),demo=W(23.64,39.63,1.75)
 const act=place(ctx,A,2.15-2.223*near-.54*retreat+.303*leave,-1.75+1.601*near-.24*sin(PI*near)-.008*leave,-.28+1.83*near-.53*leave,a)
 const friend=place(ctx,B,1.04-2.48*nearB+.09*leave,-.56+.02*nearB-.28*sin(PI*nearB)+.26*leave,.96+.4*nearB-2.25*W(.12,2.75,.55),b)
 const merchant=place(ctx,M,1.88-.62*go-.25*demo-.41*shift+.75*leave+.047*demo,.02-.46*go-.1*sin(PI*go)+.25*demo+1.3*leave,-2.16+.58*go-.64*leave,c)
 walk(a,2.62*near+.54*retreat+.33*leave,W(.84,2.87)+W(23.4,25.9)+W(36.6,42.19))
 walk(b,2.5*nearB,W(.12,2.78))
 walk(c,.78*go+1.5*leave,W(.25,2.78)+W(36.6,42.19))
 m.towel.visible=t<4.5
 m.mud.visible=t<2.22;m.mud.scale.setScalar(.16*(1-E(0,2.22)))
 m.apple.visible=true;m.apple.position.copy(P(.67,1.11,.51))
 m.bag.visible=true
 m.pears.forEach((g,j)=>{g.visible=true;g.position.copy(P(.82+j*.21,1.103,.85))})
 const base=P(.543+.019*sin(2*t),1.654+.021*sin(2*t),-.32)
 look(M,c,lerp(A.root.position.clone().add(V(0,1.36,0)),P(.41-.41*shift,1.21,-.28),take),.78)
 c.headPitch-=.47*(take-hold)
 merchant()
 const hand=fist(M,true),receive=add(palm(M),0,.119,0)
 const airborne=lerp(base,P(.536-.41*shift+.013*sin(t*2),1.649+.018*sin(t*2),-.36),take)
 p.copy(lerp(airborne,receive,hold))
 const shade=1-smooth(p.x+12,RIGHT-.119,RIGHT+.119)
 solar.light(fruit,energy,hold>.99?'palma':rise>0&&rise<1?'recarga':shade>.98?'sombra':'amarrada',shade)
 const anchor=lerp(P(.51,.965,-.206),hand,take)
 solar.lead(pin,anchor,.065*take)
 solar.ties[11](anchor,solar.knotAt(p,0,0),.127*hold,.086*hold)
 look(A,a,lerp(lerp(p,anchor,.65*probe*reach),at(M.head),W(6.42,24.5,.6)),.86)
 a.headPitch+=.38*W(20,23.42)
 act();friend()
 const eye=at(A.head),mi=at(M.head)
 if(t<2.8)shot(P(-.25-1.36*near,1.68,-3.71-.51*near),P(.62-1.05*near,1.27,-.18+.23*near),44)
 else if(t<6.7)shot(P(.84,1.34,-1.93+.16*probe),lerp(eye,p,.77).add(V(0,-.22,0)),37)
 else if(t<14.1)shot(P(.6,1.39,-3.45),lerp(eye,mi,.51),39)
 else if(t<20.2)shot(add(mi,-1.22,.06,-1.56),add(mi,0,-.08,0),38)
 else if(t<24.9)shot(add(eye,.91,.03,-1.33),eye,38)
 else if(t<31.8){
  // Mostrar primero qué corta el sol y después la pérdida de tensión.
  const close=E(27.29,29.51)
  shot(P(.19,1.61-.21*close,-3.67+1.94*close),
   lerp(P(.01,1.82,-.21),lerp(p,P(.47,1.16,-.23),.44),close),42)
 }
 else if(t<35.6)shot(P(.18,1.26,-1.79),lerp(p,hand,.31),44)
 else shot(P(.3,1.5,-3.41),lerp(eye,mi,.49),43)
}
export function solarScene(ctx){
 if(ctx.n===7)return visit(ctx)
 job(ctx)
}

// La fruta sale con velocidad vertical nula. La ráfaga la devuelve bajo
// el labio. La distancia a la tela incluye el radio y la piel de la fruta.
// En el encuadre de recepción la palma tiene una profundidad local de 26 mm.
const reach=.97*(.42+.026*sin(1.57)-.038*cos(1.57)*cos(.433))
const dest=P(-2.02+reach*sin(2.58),0,.334+reach*cos(2.58))
const cover=pullStart+.62,fall=cover+3.03
const caughtY=TOP+.97*(1.19+.026*cos(1.57)+.038*sin(1.57)*cos(.433))+.1015
const restY=roof(dest.x+12,dest.z+14,1)-RADIUS
// Separación al disiparse la presión, luego gravedad. Se resuelve el
// instante del impacto contra el plano de las palmas, sin buscar las manos.
const detach=.65,drift=.046
const speed=2*drift/detach
const hit=fall+detach+(Math.sqrt(speed**2+19.62*(restY-drift-caughtY))-speed)/9.81
const release=P(.557,1.845,-.438)
function flight(t){
 const u=pullAt(t),a=clamp((t-gate)/(contact-gate))
 const ease=(s,b)=>smooth(t,s,b)
 const roll=ease(69.03,71.73)
 const x=release.x+12-1.062*ease(gate,43.56)+.061*sin(12*a)*sin(PI*a)**2
 const z=release.z+14-.758*ease(gate,40.7)+.384*ease(43.33,45.7)
 const energy=solarEnergy(t-cover)
 const pressure=ease(contact,contact+.24)*energy*(1-ease(cover+2.35,fall))
 const v=lerp(P(x,0,z),dest,roll)
 const ceiling=roof(v.x+12,v.z+14,u)-RADIUS
 if(t<contact){
  const height=2.523+.018*.277/1.48-RADIUS-release.y
  v.y=release.y+height*a*a*(2-a)
 }else{
  const dt=Math.max(0,t-fall),g=Math.max(0,dt-detach)
  v.y=ceiling+.038*pressure-drift*clamp(dt/detach)**2-speed*g-4.905*g*g
 }
 return {v,pressure,energy,u}
}

// Escalón de dos apoyos. Se evalúa también en sentido inverso para bajar.
// Cada bota supera el canto antes de avanzar. Los objetivos de tobillo
// están en metros sobre el suelo, independientemente del centro de masa.
function stepUp(s,b){
 const e=(a,c)=>smooth(s,a,c)
 const first=e(.13,.72),second=e(1.02,1.67),push=e(.83,1.67)
 const z=-.222+.109*first+.31*push+.137*e(1.57,2.16)
 const y=TOP*push
 const rightZ=-.204+.412*e(.44,.78)+.126*e(1.86,2.27)
 const leftZ=-.241+.575*e(1.54,1.94)
 const foot=(i,h,d)=>[i*.111,.09+(h-y)/.97,(d-z)/.97]
 b.footR=foot(-1,TOP*e(.08,.49)+.059*sin(PI*first)+.043*sin(PI*e(1.86,2.27)),rightZ)
 b.footL=foot(1,TOP*second+.085*sin(PI*e(1.31,1.94)),leftZ)
 b.lean=.223*(e(0,.73)-e(1.01,2.16))
 b.weight=.064*sin(PI*first)-.059*sin(PI*push)
 b.hipOffset=-.069*(e(0,.52)-e(1.49,2.03))
 b.flutter=.054*sin(PI*push)
 return {y,z}
}
function teo(ctx,target){
 const {B,t,E,W,mood}=ctx
 const b={emotion:mood(0,'neutral',15,'surprised',21,'confused',35.9,'worried',37.9,'confused',40.4,'determined',43.7,'pain',44.31,'worried',56,'confused',59,'determined',71,'worried',hit+.25,'happy')}
 const start=E(23.75,28.1),run=E(40.93,42.57),approach=E(59.85,61.69)
 const returnTo=E(81.78,83.99),back=E(85.56,90.7)
 const prep=W(42.32,42.91,.283),absorb=W(43.82,44.52,.26)
 // 0,36 m de vuelo. El tiempo se dilata alrededor del ápice.
 const q=clamp((t-42.88)/.96),ballistic=q+.072*sin(2*PI*q)
 const lift=4*ballistic*(1-ballistic)
 const swing=W(42.68,44.24,.442),turn=E(41.99,42.6)
 const climb=Math.min(t-61.68,81.62-t)
 const step=stepUp(climb,b)
 const x=-1.14-1.22*start+1.40*run-.03*lift-1.06*approach+.982*returnTo-.392*back
 const z=-.24-.885*start+approach*(step.z+1.125)-.929*returnTo+.772*back-.132*W(85.51,89.8,1.02)
 const y=.36*lift+step.y
 const face=E(64,64.92)-E(78.55,79.35)
 const yaw=1.12+.45*start+.16*turn-.69*E(44.38,45.1)-1.04*approach-1.34*W(59.2,61.57,.85)+2.58*face+1.57*returnTo-.47*back
 if(climb<0){
  delete b.footR;delete b.footL
  walk(b,1.51*start+1.48*approach+1.28*returnTo+1.1*back,W(23.75,28.1)+W(59.85,61.69)+W(81.78,83.99)+W(86.09,90.7))
  walk(b,1.487*run,W(40.93,42.54,.25),'run')
 }
 // Cambia el apoyo durante el giro sobre la tapa. Un pie rota en el
 // aire mientras el otro permanece en las mismas coordenadas de mundo.
 if(face>0){
  for(const i of [-1,1]){
   const phase=i<0?smooth(face,0,.5):smooth(face,.5,1)
   const delta=2.58*(phase-face)
   const foot=[i*.111*cos(delta),.09+.072*sin(PI*phase),-i*.111*sin(delta),1,delta]
   b[i<0?'footR':'footL']=foot
  }
 }
 if(t>=42.54&&t<44.8){
  b.footR=[-.123,.09+.168*lift,.04-.14*lift]
  b.footL=[.123,.09+.091*lift,.058+.084*lift]
 }
 const bow=W(77.39,78.83,.65)
 b.lean+=.41*prep+.23*absorb+.18*bow-.093*lift
 b.hipOffset-=.177*prep+.15*absorb+.044*bow
 b.flutter+=.143*lift+.113*absorb
 b.hairLag=.23*sin(PI*2*q)-.15*absorb
 b.wind=1.27+3.6*lift
 const act=place(ctx,B,x,z,yaw,b,y)
 const receive=W(65.08,85.77,.87)
 const cushion=E(hit,hit+.27)-E(hit+.29,hit+.65),nest=E(hit+.18,hit+1.03)
 const handY=1.19-.12*cushion-.333*nest-.056*bow+.108*returnTo-.075*W(79.11,82.36,.41)
 const span=.102-.035*E(70.25,hit)-.006*E(hit,hit+.23)
 const carry=W(77.3,82.4,.64)
 const extension=.42-.056*nest+.062*returnTo+.054*bow+.078*carry
 for(const i of [-1,1]){
  const key=i===-1?'rh':'lh'
  b[key]=[i*(.312+.085*swing),.687+.671*swing,-.278*prep+.397*swing,W(42.32,44.55,.29),2.83-2.41*swing,.53-.52*swing]
  if(climb>=0)b[key]=[i*.411,.826+.074*i,.23,W(61.68,65.08,.5),1.68,.1]
  if(receive>0)b[key]=[i*span,handY,extension,receive,1.57,.065+.293*E(hit,hit+.31),i*.433]
 }
 const scan=lerp(P(1.18,1.93,.5),target,E(40.1,40.94))
 const gaze=lerp(lerp(P(.1,1.37,-.16),scan,E(36.2,37.99)),P(-2.02,.58,.34),W(56.3,58.08,.47)+W(60.3,64,.68))
 look(B,b,lerp(gaze,P(.37,1.26,-.97),E(hit,hit+.94)),.9)
 b.headYaw+=.35*sin(5*t)*W(37.13,40.1)
 b.headPitch+=.39*bow+.47*W(78.92,81.7)
 act()
 B.shadow.position.y=.016+step.y
 return {center:add(lerp(palm(B),palm(B,true),.5),0,.1015,0)}
}

function traveler(ctx,target){
 const {t,E,W,mood,A}=ctx
 const load=W(14.08,76.71,1.21),hold=W(12.8,77.34,.78)
 const slip=E(16.97,18.59),brace=W(21.78,77.9,1.1),reach=W(30.91,33.3,.71)
 const strain=.051*load*sin(t*3.1)+.084*W(32,33.28,.41)
 const hook=E(66.55,67.58)-E(70.42,71.19),tryElbow=W(64.86,66.44,.71)
 const single=reach+W(64.35,71.94,.66)
 const x=.05-.087*slip+.079*brace+.087*E(77.1,78.54)-.079*E(78.54,80)
 const z=-.178*E(1.4,6.24)-.048*slip-.068*hook+.226*E(90.6,94)
 const yaw=1.34+.22*load+.26*W(36,64,.65)+.66*W(50.1,56.26,.72)+.11*hook
 const a={
  emotion:mood(0,'neutral',7.7,'confused',11.7,'happy',14.8,'surprised',17,'worried',21.72,'determined',24,'happy',28.73,'worried',30.36,'scared',35,'worried',40,'determined',46,'confused',52.53,'surprised',53.46,'determined',64.34,'worried',67,'determined',72,'worried',74.71,'happy'),
  eyesOpen:1+.28*W(30.22,32.6)+.21*W(52.53,53.59),weight:.04*brace-.06*hook,
  lean:-.197*load+.067*W(17,19.48,.6)*sin(t*7)+.148*reach-.081*hook,
  rh:[-.105,.912+.238*load+strain,.378-.079*load,hold,1.23,.94,-.19],
  lh:[.051+.148*reach,.859+.147*load+strain+.312*reach,.352+.068*reach,hold,1.13,.86-.79*reach,.17],
  footR:[-.122,.09+.122*sin(PI*brace),.176,brace]
 }
 const act=place(ctx,A,x,z,yaw,a)
 const floor=P(.412,.138,.05),ring=handle.clone(),pull=pullAt(t)
 if(t>64&&t<72){
  const u=clamp(tryElbow+hook)
  const local=localPoint(A,add(ring,0,-.40*pull,0))
  const r=lerp(V(.051,1.006+strain,.352),V(local.x-.065-.072*tryElbow,local.y-.072,local.z+.077+.161*tryElbow),u)
  a.lh=[...r.toArray(),hold,1.56,.86-.57*u,-1.09*u]
 }
 const study=W(7.85,10.09)+W(13.78,18.69)
 const focus=lerp(P(1.36,1.4,-.26),P(.82,1.96,.11),study)
 focus.lerp(pin,W(10,11.77)+W(12.95,14.01)+W(64,65.34))
 focus.lerp(floor,W(19.3,23.47,.78))
 focus.lerp(target,W(27.54,76.2,.45))
 focus.lerp(P(-1.86,1.38,-1.03),W(36,40.87)+W(54.15,57))
 focus.lerp(P(-2,.56,.35),W(53,54.11))
 focus.lerp(ring,W(50.1,53.66)+W(64.56,68.74))
 focus.lerp(P(-1.82,1.94,.21),W(74.35,81))
 focus.lerp(P(1,1.01,-.16),E(92.26,93.93))
 look(A,a,focus,.88)
 a.headYaw+=.29*W(13.1,19.4)
 a.headPitch-=.42*W(52.1,54.12)
 // La capucha no oculta la reacción del viajero al celebrar la captura.
 const cheer=W(73.95,77.41,.67)
 a.headYaw+=(1.25-a.headYaw)*cheer
 a.headPitch+=(-.25-a.headPitch)*cheer
 act()
 const left=fist(A,true),right=fist(A)
 // El codo tropieza en el primer barrido. El segundo encaja el antebrazo.
 ring.lerp(lerp(at(A.left.elbow),left,.84),hook)

 ring.y=handle.y-.39*pull
 return {ring,right,left,single,load,anchor:lerp(pin,right,W(13.61,76.77,.85))}
}
function merchantJob(ctx,target){
 const {M,t,E,W,mood}=ctx
 const near=W(4.5,20.3,1.96)+W(71.96,78,1.45),finish=W(74.11,77.73,.71)
 const pick=E(78.38,83.68),restore=E(86.44,89.21),side=pick-restore
 const approach=W(77.4,90.45,1.22)
 const x=1.66-.591*near-1.78*side-.555*restore+.555*E(91.71,95.14)
 // Al empezar la demostración, Milo ya se ha apartado del borde del tablero.
 const z=.27-.49*(1-E(2,3.42))-.404*near-1.245*approach-.438*W(2,73.1,1.42)-.424*W(89.58,95.99,1.23)
 const yaw=-1.82+.55*near+.249*approach+.16*W(74.38,77.9,.76)-.4*E(93,96)
 const pass=W(83.14,92,.82)
 const c={
  emotion:mood(0,'happy',13,'neutral',34,'worried',74,'happy',87,'neutral',92,'happy'),
  lean:.094*finish,headRoll:.089*W(92,94.53),
  rh:[-.174,.917+.094*finish+.033*sin(7*t),.458,W(.39,78.21),1.31,.83],
  lh:[.099,.96+.05*sin(t*6),.442,W(4.6,77.5),1.19,.82]
 }
 if(t>80&&t<92){
  c.rh=[-.151,.91,.453,pass,PI/2,.18+.11*pass]
  c.lh=[-.005,1.002+.029*sin(12*t),.423,W(84.9,90.57,.61),1.14,.68]
 }
 if(t>=92)c.rh=[-.141,.976,.389,E(92.5,93.69),1.3,.13]
 const act=place(ctx,M,x,z,yaw,c)
 walk(c,2.68*pick+2.7*restore,W(77.47,83.66)+W(86.49,90.45))
 look(M,c,lerp(lerp(P(.12,1.37,-.2),pin,W(12,74.4)+finish),target,W(34,45.7)+W(68.2,74.69)+W(81.52,91.25)),.79)
 act()
 return add(palm(M),0,.116,0)
}

function job(ctx){
 const {t,m,M,E,W,solar}=ctx
 const f=m.blue[11],p=f.position
 const {v,u,pressure,energy}=flight(t)
 const initial=lerp(p,release,E(13.61,15.17))
 initial.y+=.013*sin(3.6*t)*W(15.1,33.86,.81)
 p.copy(t<gate?initial:v)
 const {center}=teo(ctx,t<hit?p:dest.clone().setY(caughtY))
 if(t>=hit)p.copy(center)
 const offered=merchantJob(ctx,p)
 // Encuentro de las dos palmas antes de que el vendedor levante la fruta.
 const give=E(84.01,85.24),rise=E(89.53,91.31)
 const base=P(.543+.02*sin(t*1.73),1.654+.021*sin(t*2),-.32)
 base.lerp(P(.613+.022*sin(t*1.7),1.93,.723),E(89.53,91.31))
 if(give)p.lerp(offered,give).lerp(base,rise)
 const grip=traveler(ctx,p),{anchor,ring,right,left,single,load}=grip
 solar.canopy(u,pressure,p,ring)
 solar.cluster(anchor,t,load)
 // La línea gruesa pasa por los dos puños. La derecha permanece anclada.
 const bottom=lerp(pin,left,W(13.61,76.77,.85)*(1-single))
 solar.main(bottom,anchor,.006)
 // El cabo de recambio sigue las dos manos de Milo y queda en la clavija.
 const wind=W(4.8,77.57,.72)
 const coil=lerp(pin,fist(M,true),wind)
 solar.tail(pin,bottom,.067*load,.035*load)
 solar.newLine(pin,coil,.076*wind)
 solar.endLine(coil,lerp(pin,fist(M),wind),.089*wind,.025*wind)
 const loose=E(34,34.67)-E(84.99,86.06),slip=E(28.19,34.08)-E(85.93,87.14)
 // Milo se lleva el cabo libre en la izquierda al alejarse del puesto.
 // La lazada se cierra en la base de la fruta antes de devolverla a la luz.
 const loop=lerp(add(anchor,.42,-.458,-.32),add(fist(M,true),0,.141,0),E(75.18,76.57))
 const end=lerp(p,loop,loose)
 end.x+=.095*loose*sin((t-34)*13)*Math.exp(-Math.max(0,t-34)*2)
 const knot=solar.knotAt(end,slip,loose)
 const onPeg=1-E(13.61,14.46)
 const tie=lerp(lerp(anchor,P(.51,.965,-.206),onPeg),add(fist(M,true),0,-.042,0),W(76.04,91.3,.93))
 const paid=W(76.04,91.3,.93)
 solar.lead(pin,tie,.072*paid,-.27*paid,(q,k)=>{
  // Desviar la línea por fuera del poste al rodear el mostrador.
  q.x+=.64*paid*sin(PI*k)
 })
 solar.lead.mesh.visible=onPeg>0||paid>0
 solar.ties[11](tie,knot,.07*loose+.046*W(85.12,90.96),-.065*loose)
 f.rotation.z=-1.26*W(43.92,73.26,.53)+.103*sin(4*t)*W(34,45,.82)
 const recharge=E(88.77,91.11)
 const state=t<gate?'amarrada':t<contact?'libre':t<cover?'contacto':t<cover+.88?'sombra':t<fall?'descarga':t<hit?'caída':t<86.1?'captura':t<91.11?'rearme':'amarrada'
 solar.light(f,energy+recharge,state,E(68.6,cover)-E(88.55,89.04))
 m.apple.visible=m.delivery.visible=m.bread.visible=true
 m.apple.position.copy(P(.67,1.11,.51));m.delivery.position.copy(P(1.37,1.205,.62))
 m.bread.scale.setScalar(1);m.bread.position.copy(lerp(P(1.14,1.093,.332),add(at(M.right.grasp),0,.089,0),E(93.65,95.32)))
 const clap=W(75.76,78.17,.23),span=.054+.119*(1-cos((t-76)*2*PI/.32))
 const kid={emotion:'happy',headPitch:-.47,headYaw:-.19}
 for(const s of [-1,1])kid[s<0?'rh':'lh']=[s*span,.996,.356,clap,1.1,.13,s*1.51]
 place(ctx,m.kid,-3.11,-.72,1.19,kid,.027*clap*Math.abs(sin(t*9)))()
 m.kid.ears.forEach((e,i)=>e.rotation.z=(i?-1:1)*(.17+.13*clap*sin(12*t)))
 cameraJob(ctx,p,knot,grip)
}

function cameraJob(ctx,p,knot,{ring,right,left}){
 const {t,A,B,M,shot,own,E}=ctx
 const eye=at(A.head),te=at(B.head),mi=at(M.head)
 const view=(x,y,z,aim,fov=43)=>shot(P(x,y,z),aim,fov)
 const close=(aim,dx,dy,dz,fov)=>shot(add(aim,dx,dy,dz),aim,fov)
 if(t<7.7)view(.62,1.53,-4.91-.47*E(0,6),P(-.48,1.32,-.05),40)
 else if(t<13.35)close(add(eye,0,-.056,0),1.18,.075,.25,47)
 else if(t<19.3)view(.68,1.62,-3.57,lerp(eye,P(.77,1.24,.09),.46),42)
 else if(t<23.6){
  const u=E(19.63,21.47)
  view(.97-.36*u,1.32-.94*u,-2.52+1.11*u,lerp(eye,P(.211,.235,.04),u),40)
 }else if(t<28)view(.81,1.46,-3.26,lerp(eye,mi,.46),41)
 else if(t<30.35)close(add(knot,.046,-.04,0),.088,.018,-.63+.112*E(28,30.35),35)
 else if(t<33.6)view(1.08,1.45,-2.17,lerp(eye,right,.34),46)
 else if(t<36.7)view(.66,1.52,-2.63-.46*E(34,36),lerp(p,eye,.24),39)
 else if(t<41.2)view(-.26,1.54,-5.69,P(-.59,1.44,-.29),38)
 else if(t<44.8)view(.62,1.27,-5.44,P(-1.24,1.26,-1.12),35)
 else if(t<46.3)close(p,.08,-.47,-1.53,38)
 else if(t<52.5)own(lerp(lerp(p,P(-.41,2.55,-.83),E(47.1,48.56)),ring,E(49.3,51.77)),68)
 else if(t<54.25)close(eye,.63,.091,-1.69,39)
 else if(t<61)view(-1.62,1.47,-5.47,P(-1.19,1.27,-.29),39)
 else if(t<64)view(-3.64,.38+.42*E(62.31,63.66),-.075,P(-2.02,.39+.39*E(62.31,63.66),.076),44)
 else if(t<68.1)view(.32,1.22,-2.32,lerp(left,right,.47),42)
 else if(t<69.25)view(.89,1.45,-2.74,lerp(ring,P(0,2.62,-.78),.67),47)
 else if(t<71.8)view(-1.3,1.69,-3.52,add(p,0,-.15,0),39)
 else if(t<74.5)view(-.29,1.94,-.532,add(lerp(te,p,.57),0,-.043,0),39)
 else if(t<79)view(-1.01,1.44,-5.69,P(-.963,1.24,-.24),39)
 else if(t<84)view(-3.75+3.07*E(80.85,84),1.12,-3.94,add(te,0,-.48,0),43)
 else if(t<87.7)view(-.54,1.3,-3.46,add(p,0,.094,0),41)
 else if(t<91.65)view(.12,1.38,-3.92,lerp(p,mi,.27),39)
 else view(.54,1.52,-3.58,lerp(eye,mi,.53).add(V(0,-.12,0)),39)
}
