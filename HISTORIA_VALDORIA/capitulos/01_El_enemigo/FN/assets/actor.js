// Flip Nuclear · rig local. Unidades en metros, +Y arriba, +Z delante.
// Se anima por muestreo absoluto para permitir cortes o rebobinado sin simulación previa.
import * as T from 'three'
import {armIK,clavicle,pivot,protectHead} from './arms.js'
import {features} from './costume.js'

// Perfil reutilizable. El editor y el reparto usan exactamente este diseño.
export const liraDesign={
  lira:true,horns:false,ears:true,feminine:true,styleHair:'elf',outfit:'skirt',
  gait:'graceful',skin:'#ffbd8d',cape:'#127058',tunic:'#fff0cc',hair:'#c54a24',
  freckles:true,iris:'#04966d',cheeks:.72,browArch:1.18,smile:.79,lashes:1.04
}
const {cos,sin,sqrt,min,max,abs,PI}=Math,tau=PI*2, v=(...p)=>new T.Vector3(...p)
const clamp=x=>min(1,max(0,x)), ease=x=>(x=clamp(x),x*x*(3-2*x)), mix=(a,b,x)=>a+(b-a)*x
const DOWN=v(0,-1,0),UP=v(0,1,0)
const sphere=new T.SphereGeometry(1,24,16),drop=new T.SphereGeometry(1,12,8)
const ink=new T.MeshBasicMaterial({color:0x241432,side:T.BackSide})
const edge=new T.MeshBasicMaterial({color:0xffed9a})
const ramp=new T.DataTexture(new Uint8Array([43,43,43,255,99,99,99,255,173,173,173,255,219,219,219,255,247,247,247,255]),5,1)
ramp.magFilter=ramp.minFilter=T.NearestFilter
ramp.needsUpdate=true
function mat(color,light=.06){
  const m=new T.MeshToonMaterial({color,gradientMap:ramp})
  m.emissive.copy(m.color).multiplyScalar(light)
  m.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      float rim = pow(1.-max(dot(normal, normalize(vViewPosition)),0.), 3.);
      outgoingLight += rim * vec3(.22,.18,.32) * smoothstep(-.45,.5,normal.y);
      #include <opaque_fragment>`)
  }
  return m
}
function group(parent,x=0,y=0,z=0){
  const g=new T.Group()
  if(parent)parent.add(g)
  g.position.set(x,y,z)
  return g
}
function part(g,geo,m,x=0,y=0,z=0){
  const p=new T.Mesh(geo,m);p.position.set(x,y,z);g.add(p)
  p.castShadow=m!==ink && !m.transparent
  return p
}
function oval(g,m,x,y,z,w,h=w,d=w,border=0){
  const geo=max(w,h,d)>.13?sphere:drop
  const p=part(g,geo,m,x,y,z);p.scale.set(w,h,d)
  if(border)part(p,geo,ink).scale.set(1+border/w,1+border/h,1+border/d)
  return p
}
function tube(g,m,y,r1,r2,h,n=16){
  return part(g,new T.CylinderGeometry(r1,r2,h,n),m,0,y)
}
function halo(g,m,x,y,z,r,w){
  return part(g,new T.TorusGeometry(r,w,8,40),m,x,y,z)
}
// Malla paramétrica. Se actualizan sólo las posiciones al deformar la capa.
function fabric(g,m,cols,rows,fn){
  const geo=new T.PlaneGeometry(1,1,cols,rows),o=part(g,geo,m)
  const a=geo.attributes.position
  o.reshape=f=>{
    for(let y=0,k=0;y<=rows;y++)for(let x=0;x<=cols;x++)a.setXYZ(k++,...f(x/cols,y/rows))
    a.needsUpdate=true
    geo.computeVertexNormals()
  }
  if(fn)o.reshape(fn)
  else o.frustumCulled=false
  return o
}
function arc(g,m,pts,r){
  return part(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts),16,r,6),m)
}
// Cada cara usa coordenadas proyectadas sobre la esfera, no un plano orientado a cámara.
function faceMaterial(resolution=512){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=resolution
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter
  const m=mat('#ffffff',0)
  m.map=m.emissiveMap=tex;m.emissive.setScalar(.14)
  return m
}
// Altura cejas, inclinación interior, apertura, sonrisa, apertura boca, ladeo
const moods={
  neutral:[0,0,1,.35,0,0],happy:[7,0,.73,1,.54,.06],sad:[-3,-.8,.8,-.7,0,-.08],
  angry:[-10,1,.82,-.55,0,0],surprised:[12,0,1.22,0,.95,.02],
  confused:[2,.24,.88,-.28,.06,-.14],scared:[9,-.66,1.2,-.6,.7,.08],
  shy:[1,-.65,.8,.67,0,.1],worried:[1,-.74,.87,-.48,.13,.04],
  suspicious:[-8,.4,.66,0,0,-.06],tired:[-8,-.6,.48,-.24,.17,-.12],
  pain:[-8,-.8,.12,-.68,.35,.18],determined:[-9,.86,.95,.16,0,-.03],
  evil:[-5,.95,.82,1,.3,-.1],
  playful:[5,.18,.92,1,.09,.064],curious:[8,-.2,1.09,.43,.1,-.115]
}
function paint(m,t,s,skin,sleep){
  const c=m.map.image.getContext('2d'),name=s.emotion,a=moods[name]||moods.neutral
  const phase=(t+1.7)%4.1,blink=max(sleep,s.blink??(phase<.175?sin(PI*phase/.175):0))
  const flap=.055+(.6+.32*a[4])*abs(sin(t*12.5)*cos(t*6.2))
  const opening=(1-blink)*a[2]*(s.eyesOpen??1),mouth=s.mouth!=null?s.mouth:s.talk?flap:max(a[4],s.mouth||0)
  const opt=m.userData.features||{},feminine=opt.feminine
  const lift=s.browLift??(name==='playful'?.69:name==='curious'?.38:0)
  const res=m.map.image.width/512
  // En los figurantes el iris se cuantiza al píxel del mapa reducido.
  const gaze=x=>res<1?Math.round((x||0)*10):(x||0)
  const key=[name,opening,mouth,gaze(s.gazeX),gaze(s.gazeY),s.brows,s.pupil,skin,s.glow,s.scrunch,lift].join('|')
  if(m.userData.key===key)return
  m.userData.key=key
  c.setTransform(res,0,0,res,256*res,256*res);c.fillStyle=skin;c.fillRect(-256,-256,512,512)
  const dark='#24122e'
  function ellipse(x,y,w,h,color){c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=color;c.fill()}
  function line(x,y,X,Y,u,d,w=14){
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(X,Y,u,d)
    c.strokeStyle=dark;c.lineWidth=w;c.lineCap='round';c.stroke()
  }
  for(const i of [-1,1]){
    const x=i*94+23*(s.gazeX||0),y=18-23*(s.gazeY||0)
    const by=-65-a[0]-21*(s.brows||0)+(name==='confused'?i*19:0)-(i>0?lift*24:0)
    const b=a[1]*22
    if(feminine){
      c.beginPath()
      c.moveTo(i*51,by+b)
      c.quadraticCurveTo(i*101,by-35*(opt.browArch??.94),i*143,by-b-2)
      c.quadraticCurveTo(i*104,by-15*(opt.browArch??.94),i*53,by+b+12)
      c.fillStyle=opt.lira?'#7f2720':'#432332'
      c.fill()
    }else line(i*41,by+b,i*92,by-29,i*142,by-b+3,18)
    const blush=c.createRadialGradient(i*149,73,0,i*149,73,53)
    blush.addColorStop(0,name==='shy'?'#f34061da':'#fc684388');blush.addColorStop(1,'#ff602300')
    ellipse(i*149,73,53,53,blush)
    if(opt.freckles){
      for(const [u,h,r] of [[68,70,3],[90,82,3.4],[110,64,3.9],[129,77,4.1],[109,89,2.2],[153,63,2.7],[46,65,2.3]])
        ellipse(i*u,h+3*sin(u*i),r,r*.91,'#9c41289f')
    }
    if(opening<.13)line(i*49,19,i*97,name==='pain'?53:-6,i*138,18,12)
    else if(feminine||opt.iris){
      const w=(opt.eyeWidth??39)*(s.pupil??1),h=(opt.eyeHeight??50)*opening
      const left=i*92,top=18-h
      // El párpado queda fijo al rostro. La pupila recorre el iris sin salir de él.
      const gx=left+10*(s.gazeX||0),gy=18-10*(s.gazeY||0)*opening
      c.save()
      ellipse(left,18,w+3,h+3,dark)
      ellipse(left,18,w-1,h-1,'#ffeada')
      c.clip()
      const rim=c.createLinearGradient(0,top,0,top+h*2)
      rim.addColorStop(.08,'#22172d');rim.addColorStop(.58,opt.iris||'#854322')
      rim.addColorStop(.96,opt.lira?'#7df5a3':'#f0b664')
      ellipse(gx,gy,w*.87,h*1.04,rim)
      ellipse(gx,gy-h*.135,w*.51,h*.78,'#1c142a')
      ellipse(gx-w*.31,gy-h*.36,w*.273,h*.215,'#fffdf1')
      ellipse(gx+w*.34,gy+h*.42,w*.123,h*.11,'#fff6de')
      c.restore()
      line(i*(92-w),top+h*.56,i*88,top-h*.45,i*(92+w+6),top+h*.26,9.5)
      const lash=opt.lashes??(feminine?1:0)
      if(lash){
        line(i*(92+w-5),top+h*.25,i*(92+w+9),top+h*.31,i*(92+w+19*lash),top+h*.035,7)
        line(i*(92+w-14),top+h*.10,i*(92+w-1),top+h*.11,i*(92+w+6*lash),top-h*.118,6)
      }
    }else{
      const w=35*(s.pupil??1),h=48*opening
      ellipse(x,y,w,h,dark)
      if(s.glow){c.shadowColor='#fe2bfb';c.shadowBlur=30;ellipse(x,y,w*.77,h*.77,'#ff78fe');c.shadowBlur=0}
      else ellipse(x+4,y+h*.45,w*.68,h*.37,'#493064')
      ellipse(x-w*.26,y-h*.36,w*.34,h*.27,'#fff7ef')
      ellipse(x+w*.33,y+h*.43,w*.12,h*.105,'#fff7ef')
      if(opening<1.12)line(i*49,21-h+b*.6,i*87,6-h,i*138,19-h-b*.5,11)
    }
  }
  if(s.scrunch){
    c.globalAlpha=s.scrunch*.62
    line(-13,71,0,60,13,71,5)
    line(-17,79,0,69,17,79,4)
    c.globalAlpha=1
  }
  if(mouth>.11){
    const w=24+mouth*9+max(a[3],0)*20,h=mouth*33
    if(a[3]>.5){
      c.beginPath();c.moveTo(-w,103)
      c.quadraticCurveTo(0,115,w,103);c.bezierCurveTo(w*.72,127+h,-w*.72,127+h,-w,103)
      c.fillStyle=dark;c.fill();ellipse(0,116+h*.45,w*.49,h*.34,'#ff8387')
    }else{
      ellipse(0,115,w,h,dark)
      ellipse(0,115+h*.52,w*.63,h*.35,'#ff8387')
    }
  }else{
    const width=opt.smile??1
    line(-34*width,113,0,113+a[3]*33,34*width,113-(name==='evil'||name==='playful'?12:0),feminine?8:11)
  }
  m.map.needsUpdate=true
}
function makeHead(a){
  a.locks=[]
  const p=a.head,c=a.c,g=a.hood=group(p),f=a.bare=group(p)
  const opt=a.options,featured=opt.feminine||opt.styleHair||opt.outfit
  const extra=featured&&!opt.lira&&!opt.tailor
  const geo=new T.SphereGeometry(.348,extra?32:64,extra?20:40)
  const {position,uv}=geo.attributes
  for(let k=0;k<position.count;k++)uv.setXY(k,.5+position.getX(k)/.696,.5+position.getY(k)/.696)
  if(featured){
    const cheek=opt.cheeks??(opt.feminine?.64:.06)
    for(let k=0;k<position.count;k++){
      const y=position.getY(k),chin=ease(-y/.326)
      position.setX(k,position.getX(k)*(1-.193*chin*cheek))
      position.setY(k,y*(1-.067*chin*cheek))
      position.setZ(k,position.getZ(k)*(1-.123*chin*cheek))
    }
    geo.computeVertexNormals()
  }
  const face=part(p,geo,a.face=faceMaterial(opt.faceSize??(extra?256:512)))
  if(featured){
    a.face.userData.features=opt
    part(face,geo,ink).scale.setScalar(1.014)
    return
  }
  oval(p,ink,0,0,0,.353)
  // Capucha abierta y forro. Los pliegues y el ribete siguen el volumen del cráneo.
  fabric(g,c.cape,56,28,(u,q)=>{
    const b=.001+q*2.19,r=sin(b)*(1+.012*cos(u*tau*5)),w=u*tau
    return [.435*r*sin(w),.016+.444*r*cos(w),-.036-.432*cos(b)]
  })
  halo(g,c.liner,0,.016,.209,.367,.018).scale.y=1.019
  fabric(g,c.liner,56,5,(u,q)=>[(.356-.056*q)*sin(u*tau),.016+(.365-.057*q)*cos(u*tau),.214-q*.125])
  halo(g,c.cape,0,.016,.215,.358,.022).scale.y=1.019
  halo(g,c.trim,0,.016,.234,.358,.005).scale.y=1.019
  halo(g,c.liner,0,.016,.222,.335,.005).scale.y=1.019
  // Cabellera y mechones con puntas curvas.
  oval(f,c.hair,0,.044,-.058,.377,.37,.337,.006)
  fabric(p,c.hair,48,15,(u,q)=>{
    const w=(u-.5)*2.82,b=.02+q*(.91+.08*cos(5*w)+.17*abs(w))
    return [.36*sin(w)*sin(b),.36*cos(b),.36*cos(w)*sin(b)]
  })
  for(let j=-3;j<=3;j++){
    const angle=.44*j,tilt=cos(j*1.87)
    fabric(p,c.hair,16,14,(u,q)=>{
      const b=.38+q*(.705+.078*tilt+.17*abs(j)/3),r=.097*(1-q)**.72+.001
      const w=angle+.18-.37*q*q+(r/.34)*cos(u*tau)
      const d=.354+.46*r*sin(u*tau)+.014*sin(q*PI)
      return [d*sin(b)*sin(w),d*cos(b),d*sin(b)*cos(w)]
    })
  }
  for(const i of [-1,1]){
    const ear=oval(f,c.skin,i*.334,-.014,.006,.066,.085,.05,.005)
    if(a.options.ears){ear.scale.x=.135;ear.rotation.z=i*.48}
    for(let j=0;j<4;j++){
      const lock=oval(f,c.hair,i*(.32-.055*j),.12+j*.063,-.012-j*.032,.073,.16,.103)
      a.locks.push(lock)
      lock.rotation.z=i*(.3+.21*j)
    }
    if(a.options.horns!==false){
      const horn=(u,q,r=.079)=>{
        const rad=r*(1-q)**.79+.001
        return [i*(.172+.051*sin(q*3.73))+sin(u*tau)*rad,.319+.203*q,.071-.077*q+rad*cos(u*tau)]
      }
      fabric(f,c.horn,24,14,horn)
      for(let j=1;j<=3;j++)fabric(f,c.violet,24,2,(u,q)=>horn(u,.085+j*.166+q*.039,.084))
    }
  }
}
function makeSword(p,c){
  const g=group(p)
  tube(g,c.boot,.01,.023,.023,.29)
  oval(g,c.gold,0,-.144,0,.044,.048,.032,.004)
  for(let j=-3;j<=3;j++)tube(g,c.gold,j*.031,.024,.024,.006)
  oval(g,c.gold,0,.127,0,.162,.028,.036,.004)
  oval(g,c.gold,0,.133,0,.063,.065,.049)
  for(const i of [-1,1]){
    oval(g,c.gem,0,.13,i*.047,.032,.038,.018)
    const fin=oval(g,c.gold,i*.13,.141,0,.023,.051,.026)
    fin.rotation.z=i*-.72
    for(const j of [-1,1])fabric(g,i*j===1?c.steel:c.shine,1,10,(u,q)=>{
      const r=min(1,(1-q)*10)*(1-q*.38)
      return [i*u*.056*r,.166+q*.792,j*(1-u)*.021*r]
    })
  }
  return g
}
// Articulación de dos segmentos, con límite de alcance y polo anatómico.
function solve(joint,middle,end,start,goal,pole,L,B){
  const axis=goal.clone().sub(start),d=max(.001,min(axis.length(),L+B-.0001))
  axis.normalize()
  const h=(L*L-B*B+d*d)/(2*d)
  pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  const jointDir=pole.multiplyScalar(sqrt(max(0,L*L-h*h))).addScaledVector(axis,h)
  const endDir=axis.multiplyScalar(d).sub(jointDir).normalize()
  joint.quaternion.setFromUnitVectors(DOWN,jointDir.normalize())
  middle.position.set(0,-L,0)
  middle.quaternion.copy(joint.quaternion).invert().multiply(new T.Quaternion().setFromUnitVectors(DOWN,endDir))
  end.position.set(0,-B,0)
  end.quaternion.copy(middle.quaternion).invert().multiply(joint.quaternion.clone().invert())
}
// En la mano +Y es la dirección de los dedos y −Z la normal de la palma.
// El índice es siempre el primer dedo, junto al pulgar, también en la izquierda.
const bones=new Map()
function phalanx(parent,material,length,radius){
  const key=length+'/'+radius
  if(!bones.has(key))bones.set(key,new T.CapsuleGeometry(radius,length,3,10))
  return part(parent,bones.get(key),material,0,length/2)
}
function makeHand(a,i,elbow,hand){
  const c=a.c,material=a.gloved?c.glove:c.skin
  const palm=oval(hand,material,0,.001,0,.073,.073,.041,.003)
  const wrist=oval(elbow,material,0,-.217,0,.052,.061,.052)
  const surface=[palm,wrist],fingers=[]
  // Falanges distintas para permitir cerrar el puño sin perder la silueta del índice.
  for(const [x,y,l1,l2,l3,r] of [
    [.05,.042,.043,.031,.022,.017],
    [.017,.046,.046,.033,.023,.018],
    [-.017,.043,.042,.03,.021,.017],
    [-.049,.034,.033,.023,.018,.015]
  ]){
    const knuckle=group(hand,i*x,y,0),middle=group(knuckle,0,l1),tip=group(middle,0,l2)
    const pad=group(tip,0,l3)
    surface.push(phalanx(knuckle,material,l1,r),phalanx(middle,material,l2,r*.94),phalanx(tip,material,l3,r*.89))
    fingers.push({knuckle,middle,tip,pad,x,y})
  }
  const thumb=group(hand,i*.051,-.01,-.015),thumbTip=group(thumb,0,.051)
  surface.push(phalanx(thumb,material,.051,.023),phalanx(thumbTip,material,.047,.019))
  const pinch=group(hand),grasp=group(hand,0,.046,-.067)
  return {fingers,thumb,thumbTip,surface,pinch,grasp,indexTip:fingers[0].pad}
}
export function animateFingers(d,curl,point,pinch,gem,test,weapon,clap=0){
  d.point=point
  const {i}=d
  const close=clamp(curl),squeeze=clamp(.14+close*.91)
  for(const [j,{knuckle,middle,tip,x,y}] of d.fingers.entries()){
    const index=j===0
    // En reposo, el meñique se cierra más que el índice. Al señalar se recoge
    // el resto de los dedos, sin alterar el dedo de la otra mano.
    const natural=clamp(close*(.89+j*.083)+j*.016)
    const folded=mix(mix(mix(natural,index?0:.95,point),index?0:.62,pinch),.091,clap)
    const open=1-folded
    let base=folded*1.19,mid=folded*1.54,end=folded*.91
    let spread=-i*x*2.4*open*(1-point)*(1-pinch)
    if(index){
      base+=.24*pinch;mid+=1.04*pinch;end+=.77*pinch
    }
    if(gem){
      // Los nudillos dejan una cavidad para la piedra en vez de atravesarla.
      base=mix(base,squeeze*.36,gem)
      mid=mix(mid,squeeze*(index||j===3?1.13:.99),gem)
      end=mix(end,squeeze*.73,gem)
      spread=mix(spread,-i*x*1.64*(1-close),gem)
    }
    knuckle.position.set(i*x,y,0)
    knuckle.rotation.set(-base,0,spread,'ZXY')
    middle.rotation.x=-mid
    tip.rotation.x=-end
    if(weapon){
      knuckle.position.set(-.043,(j-1.5)*.034,.054)
      knuckle.rotation.set(.83,0,-PI/2,'ZXY')
      middle.rotation.x=-1.14
      tip.rotation.x=-1.48
    }
  }
  // Oposición del pulgar. El pliegue de una pinza termina sobre la yema del índice.
  const bend=mix(close,.91,point)
  const first=v(i*mix(.67,.17,bend),mix(.68,.47,bend),-mix(.34,.86,bend))
  const last=v(i*mix(.28,-.92,bend),mix(.89,.38,bend),-mix(.33,.17,bend))
  if(gem){
    const contact=max(squeeze,test)
    first.lerp(v(i*(.53-.39*contact),.45,-.84),gem)
    last.lerp(v(i*(.15-.58*contact),.66,-.73),gem)
  }
  if(pinch){
    first.lerp(v(i*.24,.49,-.84),pinch)
    last.lerp(v(-i*.36,.83,-.39),pinch)
  }
  if(clap){
    // El pulgar descansa sobre el canto y deja libre la superficie de golpe.
    first.lerp(v(i*.86,.5,.14),clap)
    last.lerp(v(i*.35,.93,.05),clap)
  }
  if(weapon){first.set(.21,.48,.85);last.set(-.26,.21,.94)}
  d.thumb.quaternion.setFromUnitVectors(UP,first.normalize())
  d.thumbTip.quaternion.copy(d.thumb.quaternion).invert().multiply(new T.Quaternion().setFromUnitVectors(UP,last.normalize()))
  d.pinch.position.copy(d.thumb.position).addScaledVector(first,.051).addScaledVector(last,.047)
  const {knuckle,middle,tip,pad}=d.fingers[0]
  d.pinch.position.lerp(pad.position.clone().applyQuaternion(tip.quaternion).add(tip.position)
    .applyQuaternion(middle.quaternion).add(middle.position).applyQuaternion(knuckle.quaternion).add(knuckle.position),.5)
}
// Sigue un punto del objeto durante la toma. Los dos giros se expresan en
// el espacio del actor. Así el guante no se invierte al sentarse o girar.
export function holdAt(a,d,anchor,world,rotation,weight){
  if(weight<=0)return
  const local=o=>a.root.worldToLocal(o.getWorldPosition(v()))
  const relative=a.root.getWorldQuaternion(new T.Quaternion()).invert()
  const rest=relative.multiply(d.hand.getWorldQuaternion(new T.Quaternion()))
  const wrist=a.root.worldToLocal(world.clone()).sub(anchor.position.clone().applyQuaternion(rotation))
  const goal=local(d.hand).lerp(wrist,weight)
  goal.x+=d.i*.045*4*weight*(1-weight)
  armIK(d,goal,d.restPole.clone().lerp(v(d.i*.87,-.65,-.36),weight),rest.slerp(rotation,weight))
  protectHead(a,d)
}

// La palma de Teo sigue la superficie exterior de la manga del viajero.
// El eje -Z de la mano mira al hombro. +Y apunta hacia delante, tangente
// a la tela, para que las puntas no entren en el brazo al girar el torso.
export function patShoulder(a,sleeve,weight,lift=0){
  if(weight<=0)return
  const d=a.right,normal=v(-.74,.23,-.67).normalize()
  const x=v(.12,-1,-.55).cross(normal).normalize(),y=normal.clone().cross(x)
  const world=sleeve.localToWorld(v(0,-.094,0))
  world.addScaledVector(normal,.084+.041*a.root.scale.x+lift)
  world.z-=.11*sin(PI*weight)
  const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,normal))
  q.premultiply(a.root.getWorldQuaternion(new T.Quaternion()).invert())
  holdAt(a,d,d.surface[0],world,q,weight)
  animateFingers(d,.17-.14*weight,0,0,0,0,false)
}

// El volumen de contacto se mide en la mano, independientemente de la escala
// del intérprete. Cada falange se detiene al tocar la pieza o su mango.
export function fitGrip(d,object,radius,weight=1,handle=false){
  if(weight<=0)return
  const p=d.hand.worldToLocal(object.clone())
  const r=radius/d.hand.getWorldScale(v()).x
  const blend=weight*(1-T.MathUtils.smoothstep(p.distanceTo(d.grasp.position),.052,.135))
  if(!blend)return
  for(const [j,f] of d.fingers.entries()){
    // El índice puede dar una señal aun cuando los demás sujeten el mango.
    const amount=j?blend:blend*(1-d.point)
    let y=f.y,z=0,angle=0
    const dx=handle?0:f.knuckle.position.x-p.x
    const pad=[.017,.018,.017,.015][j]
    let reach=f.middle.position.y+f.tip.position.y+f.pad.position.y
    for(const [joint,len,limit,size] of [[f.knuckle,f.middle.position.y,1.17,pad],
        [f.middle,f.tip.position.y,1.45,pad*.94],[f.tip,f.pad.position.y,.98,pad*.89]]){
      // La parte aún extendida del dedo debe pasar tangente al objeto.
      // Probar sólo el extremo final dejaría atravesarlo al cerrar la mano.
      const dy=p.y-y,dz=p.z-z
      const hit=(a)=>{
        const c=cos(a),s=-sin(a)
        const t=T.MathUtils.clamp(dy*c+dz*s,0,reach)
        return dx*dx+(dy-c*t)**2+(dz-s*t)**2<(r+size)**2
      }
      let lo=0,hi=min(limit,(Math.atan2(-dz,dy)-angle+tau)%tau)
      if(hit(angle+hi)){
        for(let n=0;n<9;n++){
          const m=.5*(lo+hi)
          if(hit(angle+m))hi=m
          else lo=m
        }
      }else lo=limit
      reach-=len
      joint.rotation.x=mix(joint.rotation.x,-lo,amount)
      joint.rotation.z*=1-amount
      angle+=lo
      y+=len*cos(angle);z-=len*sin(angle)
    }
  }
  // Oposición del pulgar. La segunda falange mira al borde del objeto.
  const u=p.clone().add(v(d.i*(handle?.036:.79*(r+.016)),-.53*(r+.016),.24*(r+.016)))
  const first=v(d.i*.645,.195,-.739).normalize()
  const last=u.sub(d.thumb.position).addScaledVector(first,-.051).normalize()
  const q=new T.Quaternion().setFromUnitVectors(UP,first)
  d.thumb.quaternion.slerp(q,blend)
  d.thumbTip.quaternion.slerp(q.invert().multiply(new T.Quaternion().setFromUnitVectors(UP,last)),blend)
}

function makeSide(a,i){
  const c=a.c,hip=group(a.pelvis,i*.097,0,0),knee=group(hip),foot=group(knee)
  const clavicle=group(a.spine,0,.359,0),shoulder=group(clavicle,i*.225,0,0)
  const elbow=group(shoulder),hand=group(elbow)
  const upperSleeve=group(shoulder),lowerSleeve=group(elbow)
  const side=()=>({i,hip,knee,foot,clavicle,shoulder,elbow,hand,upperSleeve,lowerSleeve,...makeHand(a,i,lowerSleeve,hand)})
  if(a.options.tailor)return side()
  oval(hip,c.pants,0,-.145,0,.091,.217,.093,.005)
  oval(knee,c.pants,0,-.092,0,.082,.168,.081)
  tube(knee,c.boot,-.21,.088,.069,.19)
  tube(knee,c.leather,-.125,.1,.096,.062)
  tube(knee,c.gold,-.148,.098,.098,.008)
  oval(foot,c.boot,0,-.021,.043,.092,.065,.139,.005)
  oval(foot,c.dark,0,-.065,.044,.094,.024,.141,.003)
  oval(foot,c.boot,0,.003,0,.081,.086,.09)
  if(a.dressed){
    oval(upperSleeve,c.tunic,0,-.102,0,.092,.159,.094,.004)
    tube(upperSleeve,c.cape,-.19,.088,.074,.054)
    tube(upperSleeve,c.gold,-.206,.081,.078,.011)
    oval(lowerSleeve,c.tunic,0,-.083,0,.07,.148,.071,.004)
    tube(lowerSleeve,c.leather,-.159,.071,.059,.068)
    tube(lowerSleeve,c.gold,-.17,.067,.063,.012)
    return side()
  }
  oval(upperSleeve,c.cape,0,-.116,0,.084,.195,.084,.005)
  oval(lowerSleeve,c.cape,0,-.093,0,.069,.155,.068,.004)
  tube(lowerSleeve,c.trim,-.144,.076,.073,.052)
  tube(lowerSleeve,c.gold,-.159,.075,.075,.009)
  return side()
}
let pulseMap
function pocketMap(){
 if(!pulseMap){
  const c=document.createElement('canvas');c.width=c.height=64
  const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32)
  r.addColorStop(0,'#fff');r.addColorStop(.44,'#ffffff6b');r.addColorStop(1,'#ffffff00')
  g.fillStyle=r;g.fillRect(0,0,64,64);pulseMap=new T.CanvasTexture(c)
 }
 return pulseMap
}
function makeSuit(a){
  const p=a.spine,c=a.c
  oval(p,c.tunic,0,.168,0,.2,.26,.145,.005)
  tube(p,c.tunic,.023,.176,.216,.171)
  tube(p,c.leather,-.049,.214,.218,.026)
  tube(p,c.boot,.102,.19,.201,.084)
  const buckle=halo(p,c.gold,0,.102,.198,.039,.014);buckle.scale.x=1.3
  oval(p,c.gold,0,.102,.202,.029,.008,.012)
  tube(p,c.skin,.404,.076,.085,.126)
  a.fold=oval(p,c.liner,0,.414,-.119,.291,.11,.18)
  for(const i of [-1,1]){
    const lap=oval(p,c.cape,i*.126,.384,.014,.186,.086,.192,.004)
    lap.rotation.z=.184*i
    arc(p,c.trim,[v(0,.378,.214),v(i*.142,.346,.195),v(i*.263,.362,.135)],.009)
  }
  oval(p,c.dark,0,.356,.211,.078,.08,.033)
  oval(p,c.gold,0,.356,.23,.068,.068,.027)
  halo(p,edge,0,.356,.244,.053,.006)
  const stone=part(p,new T.OctahedronGeometry(.034),c.gem,0,.356,.258)
  stone.scale.set(.8,1.16,.42)
  // Abertura interior derecha orientada hacia la mano del viajero.
  a.pocket=group(p,-.18,.16,.148)
  oval(a.pocket,c.liner,0,-.044,-.011,.083,.103,.028)
  oval(a.pocket,c.cape,0,-.058,.008,.086,.086,.031)
  arc(a.pocket,c.trim,[v(-.08,.008,.02),v(0,-.006,.047),v(.079,.01,.02)],.006)
  const light=new T.SpriteMaterial({map:pocketMap(),color:0x51ffe9,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  a.pocketGlow=new T.Sprite(light)
  a.pocketGlow.position.z=.058;a.pocketGlow.scale.setScalar(.36)
  a.pocket.add(a.pocketGlow)
  a.cloak=fabric(a.root,c.cape,44,18)
  a.hem=fabric(a.root,c.trim,44,1)
  // Una estrella de ocho puntas y sus filetes se cosen a la malla de la capa.
  a.motif=fabric(a.root,c.trim,16,1)
  a.diamond=fabric(a.root,c.gold,4,1)
  a.lining=fabric(a.root,c.liner,44,16)
}
// Los extremos son los controladores de IK. Las articulaciones intermedias se
// resuelven en el sistema de coordenadas de la pelvis o del torso.
function ik(side,isArm,goal,pole,rotation){
  if(isArm)return armIK(side,goal,pole,rotation)
  const chain=[side.hip,side.knee,side.foot]
  const base=chain[0].parent
  const qi=base.quaternion.clone().invert()
  solve(...chain,chain[0].position,goal.clone().sub(base.position).applyQuaternion(qi),pole.applyQuaternion(qi),.305,.301)
  chain[2].quaternion.multiply(qi).multiply(new T.Quaternion().setFromEuler(rotation))
}
// Estilos de marcha por personaje para diferenciar amplitud, ritmo y porte sin alterar al viajero.
const gaits={
  hero:{stride:1.1,lift:1.18,armZ:.29,armY:.072,armOut:.065,elbow:.14,bob:1.06,sway:1.06,hipTwist:1.08,spineTwist:1.08,lean:.075,stance:.111,cadence:1.08,offset:0},
  squire:{stride:1.26,lift:1.48,armZ:.41,armY:.135,armOut:.085,elbow:.22,bob:1.58,sway:1.28,hipTwist:1.45,spineTwist:1.48,lean:.045,stance:.122,cadence:1.26,offset:.37},
  merchant:{stride:1.2,lift:1.26,armZ:.35,armY:.095,armOut:.116,elbow:.16,bob:1.22,sway:2.05,hipTwist:1.38,spineTwist:1.4,lean:.085,stance:.144,cadence:1.16,offset:.19},
  bunny:{stride:1.24,lift:1.68,armZ:.35,armY:.145,armOut:.072,elbow:.26,bob:2.25,sway:1.18,hipTwist:1.22,spineTwist:1.22,lean:.09,stance:.094,cadence:1.36,offset:.28},
  graceful:{stride:1.26,lift:1.18,armZ:.32,armY:.08,armOut:.076,elbow:.08,bob:.56,sway:1.36,hipTwist:1.52,spineTwist:1.15,lean:.025,stance:.086,cadence:1.18,offset:.61},
  brisk:{stride:1.28,lift:1.44,armZ:.43,armY:.14,armOut:.076,elbow:.2,bob:1.45,sway:1.32,hipTwist:1.46,spineTwist:1.52,lean:.11,stance:.115,cadence:1.32,offset:.52}
}
// Llevar el mismo punto de agarre al accesorio, incluso con la cabeza inclinada.
export function contact(a,d,world,weight=1,angle=1.26){
  if(weight<=0)return
  const local=p=>a.root.worldToLocal(p.clone())
  const grip=local(d.grasp.getWorldPosition(v()))
  const rot=new T.Euler(angle,0,0)
  const wrist=grip.lerp(local(world),weight).sub(d.grasp.position.clone().applyEuler(rot))
  ik(d,true,wrist,v(d.i*.77,-.36,.26),rot)
  protectHead(a,d)
}
function stepTarget(i,b){
  const {phase,move,run,speed,frequency,back,sit,low,kneel,combat,jump,gait:g}=b
  const u=(phase+(i<0?.5:0))%1,plant=run?.35:.59
  const swing=(u-plant)/(1-plant),S=clamp(swing)
  const baseSpan=max(abs(speed),speed?0.94:0)*plant/frequency/2
  const span=baseSpan*(run?1.08:g.stride)*(speed<0?-1:1)
  const stride=u<plant?span*(1-2*u/plant):-span*cos(PI*S)-speed*(1-plant)/frequency/tau*sin(tau*S)
  // Compensar la rotación de la suela alrededor del talón o de la puntera.
  const roll=move*(u<plant?-.21*(1-ease(u/.12))+.44*ease((u-plant+.12)/.12):
    .44*cos(S*PI)+.21*ease(S)+(run?.66:.3*g.lift)*sin(S*tau))*(back?-1:1)
  const toe=roll>0?.178:-.088
  const heel=toe*sin(roll)+.091*(cos(roll)-1)
  const lift=move*(run?.207:.108*g.lift)*sin(S*PI)**2
  const z=mix(-i*.1*combat,stride+toe*(1-cos(roll))+.09*sin(roll),move)
  const pos=v(i*(g.stance-.022*move+.039*combat+.049*low),.091+heel+lift,z)
  pos.lerp(v(.129*i,.126,.56),sit)
  if(i<0)pos.lerp(v(-.136,.189,-.31),kneel)
  else pos.lerp(v(.136,.091,.28),kneel)
  pos.z-=jump*(i<0?.19:-.069)
  pos.y+=jump*(i<0?.52:.41)
  return [pos,new T.Euler(roll-.89*sit+(i<0?1.32*kneel:0)+.36*jump,.12*i*(1-move),0)]
}
function animateArm(a,d,b,s,t){
  const {i}=d,R=i===-1
  const {wave,run,move,swing,weapon,magic,holding,take,reach,collect,inspect,strike,pull,combat,lying,sit,getup,low,pose,jump,gait:g}=b
  const u=i*swing*(s.armSwing??1)
  const joint=pivot(d).applyQuaternion(a.spine.quaternion).add(a.spine.position)
  const armZ=run?.31:g.armZ,armY=run?.135:g.armY,armLift=move*(run?.132:.048+g.elbow*.18)
  const goal=joint.clone().add(v(g.armOut*i,-.428+armLift+armY*u,.071+move*g.elbow*.16+armZ*u))
  const rot=new T.Euler(PI-.096-move*(.24*u+g.elbow*.32),i*1.39,i*(.068+.08*move*g.armOut/.065)),pole=v(i*.68,-.35,-1)
  let curl=.178+.026*sin(2.2*t+i)+.16*move+.29*run
  const aim=(to,rx,ry,rz,k,close=0)=>{
    goal.lerp(to,k)
    rot.set(mix(rot.x,rx,k),mix(rot.y,ry,k),mix(rot.z,rz,k))
    curl=mix(curl,close,k)
  }
  aim(v(i*.394,.084,-.261),1.75,i*2.86,-i*.5,lying,.48)
  aim(v(i*.395,.087,-.173),1.68,i*2.93,-i*.64,getup,.28)
  // El reposo sigue el fémur ya resuelto, también en cajones de distinta altura.
  // El pulgar queda hacia dentro y el dorso hacia arriba, con el codo libre por fuera.
  const rest=sit*(1-lying)*(1-getup)
  if(rest>0){
    // El bolsillo sobresale por encima del muslo derecho. Adelantar la
    // muñeca hasta la rodilla deja libre su boca y aparta también la manga.
    const knee=R&&s.storyPocket
    const thigh=d.knee.position.clone().multiplyScalar(knee?1.035:.64).applyQuaternion(d.hip.quaternion)
    thigh.add(d.hip.position).applyQuaternion(a.pelvis.quaternion).add(a.pelvis.position)
    thigh.add(v(.048*i,.149+.002*sin(t*1.94+i),knee?.017:.012*i))
    aim(thigh,knee?1.93:1.71,i*2.94,-i*.18,rest,knee?.16:.115)
    pole.lerp(knee?v(i*1.22,-.39,.18):v(i*.89,-.47,-.58),rest)
  }
  aim(joint.clone().add(v(i*.201,-.272,.148*i)),1.49,0,-i*.16,jump,.68)
  if(pose==='crouch'||pose==='kneel')aim(joint.clone().add(v(i*.084,-.328,.221)),2.44,0,-i*.32,low,.36)
  if(inspect)aim(joint.clone().add(v(i*(-.058+.022*sin(3*t)),.098+.025*sin(3.6*t+i),.425)),
    .14+.27*cos(t*2+i),i*(.21+.21*sin(t*2)),-i*.21,inspect,.25+.16*sin(t*4+i))
  if(R){
    if(wave)aim(joint.clone().add(v(-.258+.067*sin(t*6),.23,.218)),.03,-PI,.27+.42*sin(t*6),wave,.07)
    if(pose==='point')aim(joint.clone().add(v(-.054,.044,.47)),PI/2,-PI/2,0,1,.82)
    if(holding&&!take){
      aim(joint.clone().add(v(.021,.018+.026*sin(2.5*t),.369)),1.52,0,0,s.carry??1,.45)
    }else if(weapon){
      const thrust=pose==='thrust',slash=pose==='slash'
      aim(joint.clone().add(v(-.131-.092*pull+(.24-(thrust?.15:0))*strike,
        -.192+.093*combat+.245*pull-.037*strike+.018*u,.237-.24*pull+.206*strike+.031*u)),
        .42-.78*pull+(thrust?1.1:slash?.89:.66)*strike,-.18,
        .48+.56*pull-(thrust?.42:slash?1.94:1.38)*strike,1,.98)
      if(s.first)aim(joint.clone().add(v(-.022+.105*strike,-.032+.031*u,.439+.033*strike)),.82+.41*strike,.14,.19-.55*strike,1,.98)
    }else if(magic){
      aim(joint.clone().add(v(-.084,.035+.027*sin(t*2),.388)),1.23,0,.1,1,.23+.08*sin(t*3.5))
    }
    if(s.target)aim(v(...s.target),1.22,0,.04,1,.18)
  }else if(combat||take){
    aim(joint.clone().add(v(.101,-.224,.208-.431*strike)),2.4,-.33,-.34,1,.79)
  }
  // Posición en el espacio del actor, peso, inclinación, cierre, giro y ladeo.
  const dest=R?s.rh:s.lh
  if(dest){
    const k=clamp(dest[3]??1)
    const idle=rest&&k<1&&k>0?new T.Quaternion().setFromEuler(rot):null
    aim(v(...dest.slice(0,3)),dest[4]??1.28,dest[6]??0,dest[7]??0,k,dest[5]??.52)
    if(idle){
      const q=new T.Quaternion().setFromEuler(new T.Euler(dest[4]??1.28,dest[6]??0,dest[7]??0))
      rot.setFromQuaternion(idle.slerp(q,k))
    }
  }
  const arm=(R?s.armR:s.armL)||0
  if(arm){
    const vec=goal.sub(joint).applyAxisAngle(v(1,0,0),-arm)
    goal.copy(vec.add(joint))
    rot.x-=arm
  }
  const aimAt=R?s.aimR:s.aimL
  const point=clamp((R?s.pointR:s.pointL)??aimAt?.[3]??(aimAt||R&&pose==='point'?1:0))
  const pinch=clamp((R?s.pinchR:s.pinchL)??0)
  const pickup=take&&!dest
  const gem=R?clamp(s.gemGrip??(holding||pickup?1:0)):clamp(s.gemGripL??0)
  let bend=s.curl??curl
  if(R){
    // El centro del objeto descansa sobre la palma. Al levantarlo del suelo,
    // el antebrazo pasa de pronación a supinación sin soltarlo en el giro.
    if(pickup){
      const grasp=ease((t-.96)/.22),release=ease((t-1.56)/.81)
      bend=mix(.12,.95,grasp)*(1-release)+release*(s.curl??.18)
    }
    a.grip.position.set(0,.035,s.gripRadius?-.039-s.gripRadius:-.108+.012*clamp(bend))
    if(pickup){
      const align=reach
      const turn=ease((t-1.39)/.93)
      rot.set(mix(PI-.15,mix(PI/2,1.52,turn),align),mix(-1.26,-PI*(1-turn),align),0)
      const air=.114*ease((1.09-t)/.25)
      const floor=v(-.31,.075+air,.38).sub(a.grip.position.clone().applyEuler(rot))
      const lift=v(-.204,.978,.369)
      goal.lerp(floor.lerp(lift,collect),align)
    }
  }
  if(aimAt){
    const q=new T.Quaternion().setFromEuler(rot),aim=q.clone()
    const delta=v(...aimAt.slice(0,3)).sub(goal)
    for(let j=0;j<2;j++){
      const axis=UP.clone().applyQuaternion(aim)
      const dir=delta.clone().sub(v(i*.05,.042,0).applyQuaternion(aim)).normalize()
      if(dir.lengthSq())aim.premultiply(new T.Quaternion().setFromUnitVectors(axis,dir))
    }
    rot.setFromQuaternion(q.slerp(aim,clamp(aimAt[3]??1)))
  }
  const custom=R?s.poleR:s.poleL
  if(custom)pole.lerp(v(...custom),clamp(custom[3]??1))
  const clap=s.clap
  if(clap){
    // Resolver en el torso para conservar el contacto también sentado o
    // inclinado. Ambas palmas miden 41 mm desde su centro hasta la piel.
    const {weight,gap,height,angle}=clap,axis=a.spine.quaternion
    const target=v(i*(.041+gap),height,.387-.23*gap)
    goal.lerp(target.applyQuaternion(axis).add(a.spine.position),weight)
    pole.lerp(v(i*.91,-.79,.16).applyQuaternion(axis),weight)
    const q=axis.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(angle+i*.116,i*PI/2,0)))
    rot.setFromQuaternion(new T.Quaternion().setFromEuler(rot).slerp(q,weight))
  }
  ik(d,true,goal,pole,rot)
  animateFingers(d,bend,point,pinch,gem,s.thumbR??0,R&&weapon,clap?.weight)
  protectHead(a,d)
}
function animateCloth(a,b,t,s){
  const {run,move,lying,sit,low,swing}=b
  const attach=v(0,.39,-.047).applyQuaternion(a.spine.quaternion).add(a.spine.position)
  const twist=a.spine.rotation.y,wind=(s.wind??1)*(.018+.014*move)
  const hemY=.111+.057*move+.137*run+.017*cos(t*2.2)+.38*b.jump+(s.flutter||0)
  const depth=-.179-.19*move-.215*run-.196*low-.23*sit
  function textile(u,h,offset=0){
    const p=(u-.5)*(4.47-1.58*h)+twist*(1-h)
    const fold=1+.048*cos(p*8+h*1.8)+.026*sin(p*5-h*2)
    const sway=wind*h*h*sin(t*3.75-h*3.9)+.047*h*swing+.158*h*h*(s.turn||0)
    const x=mix(attach.x,0,h)+(.23+.191*h+offset)*sin(p)*fold+sway
    const lifted=(s.liftCape||0)*ease((u-.49)/.5)*h*h
    const y=.32*lifted+mix(attach.y,hemY,h)+h*h*(.022*sin(p*5+t*2)+.017*cos(p*7))-.018*cos(p)*sin(h*PI)
    const z=.14*lifted+mix(attach.z,depth,h)-(.187+.046*h+offset)*cos(p)*fold-.082*sin(PI*h)+.041*sin(p*6)*h*h
    // Al apoyarse en el suelo, el costado derecho de la capa queda
    // recogido bajo el cuerpo. Forro y ribetes siguen el mismo pliegue.
    const tuck=s.groundFold?s.groundFold*ease(-x/.26):0
    return [x*(1-.38*tuck),mix(y,.032+.019*cos(p*4),lying)*(1-.43*tuck),mix(z,-.72+.872*h+.045*cos(p*7),lying)]
  }
  a.cloak.reshape((u,h)=>textile(u,h))
  a.lining.reshape((u,h)=>textile(u,h,-.007))
  a.hem.reshape((u,h)=>textile(u,.95+.013*h,.006))
  a.motif.reshape((u,h)=>{
    const r=(1-.31*h)*([1,.27,.63,.27][Math.round(16*u)%4])
    return textile(.5+sin(tau*u)*r*.091,.39+cos(tau*u)*r*.154,.007)
  })
  a.diamond.reshape((u,h)=>textile(.5+sin(tau*u)*.018*h,.39+.039*cos(tau*u)*h,.008))
}
function makeMagic(a){
  const g=a.magic=group(a.right.hand,0,.273,.04)
  const m=new T.MeshBasicMaterial({color:'#82fff6'})
  a.orb=part(g,new T.IcosahedronGeometry(.085,2),m)
  const shine=new T.MeshBasicMaterial({color:'#4ab3ff',blending:T.AdditiveBlending,transparent:true,opacity:.19,depthWrite:false})
  for(let j=0;j<3;j++){
    oval(g,shine,0,0,0,.114+j*.041)
    const ring=halo(g,m,0,0,0,.134+j*.013,.002)
    ring.rotation.set(j*1.05,j*.53,0)
  }
  for(let j=0;j<12;j++){
    const spark=part(g,new T.OctahedronGeometry(.009),m)
    spark.position.set(.174*sin(j*2.4),.105*sin(j*1.6),.173*cos(j*2.4))
  }
}
export class Actor{
  static speed={walk:1.12,run:2.8,slow:.68,fear:.58,back:-.74}
  constructor(options={}){
    this.dressed=!!(options.feminine||options.styleHair||options.outfit)
    if(this.dressed)options={horns:false,...options}
    this.options=options
    this.root=group()
    this.pelvis=group(this.root)
    this.spine=group(this.root)
    this.neck=group(this.spine,0,.423,0)
    this.head=group(this.neck,0,.39,0)
    this.eyes=group(this.head,0,-.025,.072)
    const palette={
      skin:options.skin||'#e59a60',hair:options.hair||'#251832',cape:options.cape||'#4148a0',
      tunic:options.tunic||'#995537',trim:'#8087ee',liner:'#382263',horn:'#441861',violet:'#a758b7',
      dark:'#271728',pants:'#383143',glove:'#5d3540',leather:'#985336',boot:'#602e29',
      gold:'#ffc148',gem:'#49eee6',steel:'#84bbd5',shine:'#ceffff'
    }
    const c=this.c={}
    for(const [name,color] of Object.entries(palette)){
      c[name]=mat(color,name==='gem'?.5:.084)
      c[name].side=T.DoubleSide
    }
    this.palette=palette
    if(!this.dressed)makeSuit(this)
    makeHead(this)
    this.gloved=options.horns!==false
    this.right=makeSide(this,-1)
    this.left=makeSide(this,1)
    if(this.dressed)this.style=(options.tailor||features)(this,{mat,part,oval,group,tube,halo,arc,ink,edge})
    this.grip=group(this.right.hand)
    this.sword=makeSword(group(this.right.hand,0,.019,.054),this.c)
    makeMagic(this)
    this.update(0,{})
  }
  setClipPlane(plane){
    if(!this._clipMats){
      this._clipMats=new Set()
      const clones=new Map()
      this.root.traverse(o=>{
        if(!o.isMesh)return
        if(o.material===ink||o.material===edge){
          if(!clones.has(o.material))clones.set(o.material,o.material.clone())
          o.material=clones.get(o.material)
        }
        this._clipMats.add(o.material)
      })
    }
    const list=plane?[plane]:[]
    for(const m of this._clipMats)m.clippingPlanes=list
  }
  update(t,s={}){
    const pose=s.pose||'idle',speed=Actor.speed[pose]||0,run=pose==='run'?1:0,back=pose==='back'
    const gait=gaits[s.gait||this.options.gait||'hero']||gaits.hero
    const move=speed?(s.move??1):0
    const frequency=(run?1.63:pose==='walk'?1.12:pose==='fear'?.85:.96)*(run?1:gait.cadence)
    const offset=s.phaseOffset??this.options.phaseOffset??gait.offset
    const phase=(((t*frequency)+(move?offset:0))%1+1)%1,theta=tau*phase,swing=move*cos(theta-.16)*(back?-1:1)
    const isWake=pose==='wake',isPickup=pose==='pickup',kneel=pose==='kneel'?1:0
    const lying=pose==='lie'?1:isWake?1-ease((t-.37)/1.38):0
    const sit=s.seated??(pose==='lie'||pose==='sit'?1:isWake?1-ease((t-1.67)/.91):0)
    const getup=isWake?ease((t-.61)/.93)-ease((t-1.85)/1.05):0
    const take=isPickup?1:0,reach=take*ease((t-.14)/.95),collect=ease((t-1.32)/1.22)
    const low=take*(ease((t-.04)/.96)-ease((t-1.47)/1.13))+(isWake?ease((t-1.68)/.9)-ease((t-2.61)/1.23):0)
      +(pose==='crouch'||kneel?1:0)
    const inspect=pose==='hands'?ease(t/.58):0,wave=pose==='wave'?ease(t/.34):0
    const attack=['attack','slash','thrust'].includes(pose),combat=attack||pose==='guard'?1:0
    const f=t%2.34,pull=attack?ease(f/.57)-ease((f-.57)/.29):0,strike=attack?ease((f-.57)/.29)-ease((f-1.08)/.87):0
    const jump=pose==='jump'?sin(clamp((t-.19)/.69)*PI):0
    const load=pose==='jump'?.103*(ease(t/.16)-ease((t-.16)/.11)+ease((t-.8)/.14)-ease((t-.94)/.19)):0
    const holding=s.holding,weapon=!take&&!holding&&!inspect&&(combat||s.sword)
    const magic=!weapon&&!holding&&!take&&!inspect&&(s.magic||pose==='cast')
    const b={phase,move,run,speed,frequency,back,sit,low,kneel,combat,jump,wave,swing,weapon,
      magic,holding,take,reach,collect,inspect,strike,pull,lying,getup,pose,gait}
    // Centro de masa y contrarrotación de las cinturas.
    const sway=(s.weight||0)+.022*gait.sway*move*sin(theta),bob=move*((run?-.032:-.019*gait.bob)*cos(theta*2)+.019*run)
    const hipY=(s.hipOffset||0)+mix(.601+bob-.046*move*gait.stride-.279*low-.078*take*low-.042*combat-load+.371*jump,.139+.058*lying,sit)
    this.pelvis.position.set(sway,hipY,-.022*low-.139*take*low)
    this.pelvis.rotation.set(0,.126*gait.hipTwist*swing,-.033*gait.sway*move*sin(theta))
    const hit=pose==='hit'?ease(t/.12)-ease((t-.12)/.67):0
    const breath=.012*sin((s.clock??t)*2.7)
    const forward=(s.lean||0)+gait.lean*move+.243*run+(.78-.58*kneel-(pose==='crouch'?.36:0))*low+.17*strike-.36*hit+.14*inspect+.16*getup
    this.spine.position.copy(this.pelvis.position)
    this.spine.position.y+=breath*.42
    this.spine.rotation.set(mix(forward,-1.24,lying),-.147*gait.spineTwist*swing-.39*pull+.52*strike,-.035*gait.sway*move*sin(theta+.7),'YXZ')
    this.neck.rotation.set(-.549*take*low+.011*cos(t*2.7),0,.011*sin(t*2))
    const tilt=moods[s.emotion]?.[5]||0
    const headTilt=s.oldMood?mix(moods[s.oldMood]?.[5]||0,tilt,s.moodWeight):tilt
    this.head.rotation.set((s.headPitch||0)+breath+.175*inspect+.65*take*low-.23*run-.18*low+.11*collect*take+.14*lying,
      (s.headYaw||0)+.116*swing+(pose==='look'?.84*sin(t*1.83):0)-.18*take,
      (s.headRoll||0)+headTilt+.05*wave,'YXZ')
    if(!this.dressed){
      this.pocket.visible=!!s.storyPocket
      this.pocketGlow.material.opacity=s.pulse||0
      this.pocketGlow.visible=!!s.pulse
      this.fold.scale.set(.291,.11,.18)
      this.fold.visible=s.hood===false
    }
    for(const d of [this.right,this.left]){
      const key=d.i<0?'R':'L'
      clavicle(d,s['lift'+key]??s.shrug??0,s['stretch'+key]??0)
    }
    this.neck.position.y=.423
    if(this.stitch)this.stitch()
    this.hoodProgress=s.hood===false?1:0
    this.hood.position.set(0,0,0);this.hood.scale.setScalar(1);this.hood.rotation.x=0
    this.head.visible=!s.first
    this.hood.visible=!this.dressed&&!this.fold.visible
    this.bare.visible=!this.hood.visible
    for(const key of ['cape','skin','hair','tunic']){
      const m=this.c[key]
      m.color.set(s[key]||this.palette[key])
      m.emissive.copy(m.color).multiplyScalar(.084)
    }
    if(!s.first)paint(this.face,s.clock??t,s,s.skin||this.palette.skin,s.sleep??(isWake?1-ease((t-.22)/.5):pose==='lie'?1:0))
    this.sword.visible=!!weapon;this.magic.visible=!!magic
    this.magic.rotation.set(t*.64,t*1.23,t*.38)
    this.magic.scale.setScalar(.87+.096*sin(t*6.3))
    const gloved=s.storyPocket??(s.role?s.role==='traveler':this.options.horns!==false)
    if(gloved!==this.gloved){
      this.gloved=gloved
      for(const d of [this.right,this.left])for(const mesh of d.surface)mesh.material=gloved?this.c.glove:this.c.skin
    }
    for(const d of [this.right,this.left]){
      const [pos,rot]=stepTarget(d.i,b)
      if(s.crate)rot.x=0
      else if(s.seated)pos.y-=s.seated*.285
      const foot=d.i<0?s.footR:s.footL
      if(foot)pos.lerp(v(...foot.slice(0,3)),foot[3]??1)
      if(foot?.[4]!=null)rot.y=foot[4]
      ik(d,false,pos,kneel&&d.i<0?v(-1.04,-1,.55):v(d.i*(.14+.68*low),0,1),rot)
      animateArm(this,d,b,s,t)
    }
    for(const lock of this.locks){lock.rotation.x=s.hairLag||0;lock.scale.y=.16}
    if(this.style)this.style(b,t,s)
    else animateCloth(this,b,t,s)
    return this
  }
}
