// C096. Muestrear también la retirada y el empalme con la escena 11.
()=>{
 const F=Flip,{T,filmSet:{m},renderer}=F,saved=renderer.render
 const {milo:M,delivery,handles,counter,supports}=m
 const at=(o,...p)=>o.localToWorld(new T.Vector3(...p))
 const cut=t=>F.cut(+(F.score[9].start+t).toFixed(5))
 let gap=Infinity,error=0,frames=0
 const fail=msg=>{throw Error(msg+' · Milo en '+F.frame.scene+'/'+F.frame.sceneTime)}
 try{
  renderer.render=()=>{}
  cut(41.34)
  const wood=[counter,...supports].map(o=>new T.Box3().setFromObject(o))
  const cargo=new T.Box3(),load=new T.Box3()
  const near=(p,r)=>{
   const d=Math.min(...wood.map(piece=>piece.distanceToPoint(p)),cargo.distanceToPoint(p))-r
   if(!Number.isFinite(d)||d<0)fail('Cruce con la madera')
   gap=Math.min(gap,d)
  }
  let last
  for(let j=0;j<=17*30;j++){
   const t=41+j/30
   cut(t)
   frames++
   const center=at(delivery)
   if(!delivery.visible||last&&center.distanceTo(last)>.045)fail('Salto de la caja')
   last=center
   cargo.setFromCenterAndSize(center,new T.Vector3(.533,.362,.399))
   load.setFromObject(delivery)
   // El tablero admite los patines al terminar de bajar, nunca antes.
   const base=load.min.y-wood[0].max.y
   if(load.max.z>wood[0].min.z&&base<-.0001)fail('Caja dentro del tablero')
   if(t>=44.52&&Math.abs(base)>.0001)fail('Caja sin apoyo')
   near(at(M.spine,0,.13,0),.23)
   near(at(M.head),.36)
   for(const d of [M.left,M.right]){
    if(t<=44.84){
     error=Math.max(error,at(d.grasp).distanceTo(at(handles[d.i])))
     if(error>.001)fail('Mano fuera del asa')
    }
    near(at(d.foot,0,0,.067),.121)
    near(at(d.hand),.075)
    for(const f of d.fingers)for(const joint of [f.middle,f.tip,f.pad])near(at(joint),.019)
    const interpolate=(a,b,r,s=r)=>{
     const start=at(a),end=at(b)
     for(let k=0;k<=10;k++)near(start.clone().lerp(end,k/10),r+(s-r)*k/10)
    }
    interpolate(d.shoulder,d.elbow,.102,.08)
    interpolate(d.elbow,d.hand,.079)
    interpolate(d.hip,d.knee,.093,.084)
   }
  }
  return {frames,gripMm:+(error*1000).toFixed(2),clearanceMm:+(gap*1000).toFixed(1)}
 }finally{renderer.render=saved}
}
