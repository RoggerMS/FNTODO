// Unidades del actor (antes de la escala de root). El solver trabaja en el
// sistema del torso. Ni la longitud del brazo ni el polo dependen de la cámara.
import * as T from 'three'
const V=(...p)=>new T.Vector3(...p),Q=()=>new T.Quaternion()
const DOWN=V(0,-1,0),UP=V(0,1,0)
const {min,max,sqrt,cos,sin,acos}=Math
const clamp=T.MathUtils.clamp
export const armSize={upper:.239,lower:.255,stretch:.15}
export function clavicle(d,lift,stretch){
  d.clavicle.rotation.z=d.i*Math.asin(clamp(lift,-.012,.032)/.225)
  d.stretch=clamp(stretch,0,armSize.stretch)
  d.contact=null
}
export function pivot(d){
  return d.shoulder.position.clone().applyQuaternion(d.clavicle.quaternion).add(d.clavicle.position)
}
// Mínima distancia de toda la cápsula, no solo de sus dos extremos.
export function clearance(start,end,center){
  const axis=end.clone().sub(start)
  const u=clamp(center.clone().sub(start).dot(axis)/max(1e-9,axis.lengthSq()),0,1)
  return axis.multiplyScalar(u).add(start).distanceTo(center)
}
export function volumes(a,cover=0){
  const h=a.head,neck=a.neck
  const center=h.position.clone().applyQuaternion(neck.quaternion).add(neck.position)
  const rot=neck.quaternion.clone().multiply(h.quaternion)
  const at=(x,y,z)=>V(x,y,z).applyQuaternion(rot).add(center)
  const bones=[
    ['cráneo',center,.35],['pelo',at(0,.046,-.049),.363],
    ['cuello',V(0,.447,-.006),.105],['pecho',V(0,.252,0),.182],['cintura',V(0,.09,0),.151]
  ]
  if(cover>.001)bones.push(['capucha',at(0,.009,-.027),.357+.065*cover])
  if(a.options.horns!==false)for(const i of [-1,1]){
    for(let n=0;n<=5;n++){
      const t=n/5,r=.08*(1-t)**.79+.008
      bones.push(['cuerno',at(i*(.172+.051*sin(t*3.73)),.319+.203*t,.071-.077*t),r])
    }
  }
  return bones
}
// Solución analítica de dos huesos. Ambos tramos llevan una funda propia
// que se alarga en Y. Ni los huesos hijos ni las manos heredan esa escala.
export function armIK(d,goal,pole,rotation,guard){
  const parent=d.clavicle.parent,inv=parent.quaternion.clone().invert()
  const start=pivot(d),axis=goal.clone().sub(parent.position).applyQuaternion(inv).sub(start)
  const length=axis.length(),limit=armSize.upper+armSize.lower
  if(length<1e-7)axis.copy(DOWN)
  else axis.divideScalar(length)
  // Redondear el arranque de la extensión, sin salto en el codo al cruzar el límite.
  // Al pasar junto al pómulo hay que conservar flexión para rodear la
  // cabeza. Se calcula la longitud de dos tramos con ese margen de codo.
  const bend=guard?.224*(1-T.MathUtils.smoothstep(clearance(start,goal.clone().sub(parent.position).applyQuaternion(inv),guard[0][1]),.39,.501)):0
  const extra=Math.hypot(length,bend)/limit-1
  const stretch=1+min(d.stretch,extra<-.025?0:extra<.025?(extra+.025)**2/.1:extra)
  const L=armSize.upper*stretch,B=armSize.lower*stretch
  const reach=clamp(length,sqrt(L*L+B*B+2*L*B*cos(2.66)),L+B-.0001)
  const h=(L*L-B*B+reach*reach)/(2*reach),r=sqrt(max(0,L*L-h*h))
  const guide=pole.clone().applyQuaternion(inv)
  if(!guard)d.restPole=pole.clone()
  guide.addScaledVector(axis,-guide.dot(axis))
  const side=V(d.i,0,0)
  // Si el polo está alineado con el objetivo, preferir el exterior del cuerpo.
  if(guide.lengthSq()<.012){
    const aux=Math.abs(axis.x)<.93?side:V(0,0,-1)
    guide.addScaledVector(aux.addScaledVector(axis,-axis.dot(aux)),.22)
  }
  guide.normalize()
  const wrist=axis.clone().multiplyScalar(reach).add(start)
  const elbow=axis.clone().multiplyScalar(h).add(start).addScaledVector(guide,r)
  if(guard){
    // Sobre el círculo de codos posibles, orientar el polo lejos del cráneo.
    // La corrección se desvanece al alejarse del obstáculo.
    const away=start.clone().sub(guard[0][1])
    away.addScaledVector(axis,-away.dot(axis))
    if(away.lengthSq()>.0001){
      const tight=clearance(elbow,wrist,guard[0][1])
      const k=1-T.MathUtils.smoothstep(tight,.422,.54)
      guide.lerp(away.normalize(),k*.85).normalize()
      elbow.copy(axis).multiplyScalar(h).add(start).addScaledVector(guide,r)
    }
  }
  const arm=elbow.clone().sub(start).normalize(),fore=wrist.clone().sub(elbow).normalize()
  const upper=Q().setFromUnitVectors(DOWN,arm),lower=Q().setFromUnitVectors(DOWN,fore)
  d.shoulder.quaternion.copy(d.clavicle.quaternion).invert().multiply(upper)
  d.elbow.position.set(0,-L,0)
  d.elbow.quaternion.copy(upper).invert().multiply(lower)
  d.hand.position.set(0,-B,0)
  const q=rotation.isQuaternion?rotation:Q().setFromEuler(rotation)
  d.hand.quaternion.copy(lower).invert().multiply(inv).multiply(q)
  d.upperSleeve.scale.y=d.lowerSleeve.scale.y=stretch
  d.length=L+B
  d.error=Math.abs(length-reach)
  d.flex=acos(clamp(arm.dot(fore),-1,1))
  return wrist
}
// Sigue un anclaje del guante (yema, pinza o centro del agarre) fuera del
// cuerpo. Las curvas se evalúan desde la pose base del fotograma solicitado.
export function reachFor(a,d,{target,weight,anchor=d.grasp,normal,up=UP,pole,guard,arc=.17,kind}){
  if(weight<=0)return
  const local=o=>a.root.worldToLocal(o.getWorldPosition(V()))
  const goal=a.root.worldToLocal(target.clone())
  const z=normal.clone().normalize(),x=up.clone().cross(z).normalize(),y=z.clone().cross(x)
  const q=Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))
  const offset=d.hand.worldToLocal(anchor.getWorldPosition(V())).applyQuaternion(q)
  const end=goal.clone().sub(offset)
  const from=local(d.hand),wrist=from.clone().lerp(end,weight)
  const basis=a.spine.quaternion
  wrist.addScaledVector(V(arc*d.i,0,0).applyQuaternion(basis),4*weight*(1-weight))
  const inv=basis.clone().invert()
  const w=wrist.sub(a.spine.position).applyQuaternion(inv)
  for(const [name,c,r] of guard){
    const n=w.clone().sub(c),gap=r+(name==='cuerno'?.052:.066)
    if(n.lengthSq()<gap*gap)w.copy(c).addScaledVector(n.normalize(),gap)
  }
  wrist.applyQuaternion(basis).add(a.spine.position)
  const rest=a.root.getWorldQuaternion(Q()).invert().multiply(d.hand.getWorldQuaternion(Q()))
  // La palma gira por delante al pasar del reposo a la sien. El punto
  // intermedio evita el salto entre dos arcos de 180 grados equivalentes.
  const midway=Q().setFromEuler(new T.Euler(1.48,d.i*1.09,d.i*.28))
  const rot=weight<.5?rest.slerp(midway,T.MathUtils.smoothstep(weight,0,.5)):
    midway.slerp(q,T.MathUtils.smoothstep(weight,.5,1))
  // El polo arranca en el plano del brazo de la pose de reposo.
  // El codo pasa por debajo de la muñeca cuando ésta describe el arco lateral.
  // Evita la singularidad al alinear hombro, pole y mano en la retirada.
  const behind=kind==="ribete" ? T.MathUtils.smoothstep(-end.clone().sub(a.spine.position).applyQuaternion(inv).z,.03,.19) : 0
  const low=V((.32+.39*behind)*d.i,-1,-.91+.48*behind).applyQuaternion(basis)
  const guide=d.restPole.clone().normalize().lerp(low,T.MathUtils.smoothstep(weight,0,.38))
    .lerp(pole.clone().applyQuaternion(basis),T.MathUtils.smoothstep(weight,.54,.98))
  armIK(d,wrist,guide,rot,guard)
  d.contact={kind,target:target.clone(),anchor,weight}
}

// Protección común para poses libres y contactos. El equipo de cabeza usa
// reachFor con sus propios volúmenes móviles y anclajes sobre la tela.
export function protectHead(a,d){
  const neck=a.neck,center=a.head.position.clone().applyQuaternion(neck.quaternion).add(neck.position)
  const upper=d.clavicle.quaternion.clone().multiply(d.shoulder.quaternion)
  const fore=upper.clone().multiply(d.elbow.quaternion)
  const elbow=d.elbow.position.clone().applyQuaternion(upper).add(pivot(d))
  const hand=d.hand.position.clone().applyQuaternion(fore).add(elbow)
  if(hand.y<center.y-.63&&elbow.y<center.y-.52)return
  const basis=a.spine.quaternion,rot=fore.multiply(d.hand.quaternion)
  const guard=volumes(a,a.hood.visible?1:0).filter(([name])=>!['cuello','pecho','cintura'].includes(name))
  const samples=[[V(),.073]]
  if(hand.distanceToSquared(center)<.39){
    for(const f of d.fingers){
      const q=rot.clone().multiply(f.knuckle.quaternion)
      const joint=f.knuckle.position.clone().applyQuaternion(rot).add(f.middle.position.clone().applyQuaternion(q))
      const tip=f.tip.position.clone().applyQuaternion(q.multiply(f.middle.quaternion)).add(joint)
      samples.push([joint,.023],[tip,.021],[f.pad.position.clone().applyQuaternion(q.multiply(f.tip.quaternion)).add(tip),.019])
    }
    const thumb=d.thumb.position.clone().applyQuaternion(rot)
    const q=rot.clone().multiply(d.thumb.quaternion)
    thumb.add(d.thumbTip.position.clone().applyQuaternion(q))
    samples.push([thumb.clone(),.026],[thumb.add(V(0,.047,0).applyQuaternion(q.multiply(d.thumbTip.quaternion))),.02])
  }
  let moved=false
  for(const [,c,r] of guard){
    if(clearance(elbow,hand,c)<r+.066)moved=true
    for(const [offset,size] of samples){
      const delta=hand.clone().add(offset).sub(c),gap=r+size
      if(delta.lengthSq()>=gap*gap)continue
      // Si la meta cae dentro, salir por la sien del mismo lado o por delante.
      if(delta.x*d.i<0)delta.x=0
      if(delta.z<0&&delta.z>-.1)delta.z=0
      delta.add(V(.025*d.i,0,.02)).normalize()
      hand.copy(c).addScaledVector(delta,gap+.002).sub(offset)
      moved=true
    }
  }
  if(!moved)return
  const saved=d.stretch
  d.stretch=armSize.stretch
  const pole=V(d.i,-.4,.19).applyQuaternion(basis),orientation=rot.premultiply(basis)
  // El límite de extensión puede haber acortado la ruta y devuelto el
  // antebrazo al pómulo. Corregir el hueso resuelto, no solo su objetivo.
  for(let pass=0;pass<5;pass++){
    const wrist=armIK(d,hand.clone().applyQuaternion(basis).add(a.spine.position),pole,orientation,guard)
    const joint=d.elbow.position.clone().applyQuaternion(d.shoulder.quaternion)
      .add(d.shoulder.position).applyQuaternion(d.clavicle.quaternion).add(d.clavicle.position)
    const arm=new T.Line3(joint,wrist)
    let depth=0,normal
    for(const [,c,r] of guard){
      const delta=arm.closestPointToPoint(c,true,V()).sub(c)
      const gap=r+.063-delta.length()
      if(gap>depth){depth=gap;normal=delta}
      for(const [offset,size] of samples){
        const p=wrist.clone().add(offset).sub(c),gap=r+size-p.length()
        if(gap>depth){depth=gap;normal=p}
      }
    }
    if(depth<.0001)break
    normal.x=d.i*max(.085,normal.x*d.i)
    hand.copy(wrist).addScaledVector(normal.normalize(),depth*1.6+.001)
  }
  d.stretch=saved
}
