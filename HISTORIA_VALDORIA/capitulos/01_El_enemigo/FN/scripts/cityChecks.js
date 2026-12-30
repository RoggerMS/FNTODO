// Medir la geometría instalada, incluidos los salientes de los balcones.
// Las cajas de las casas se reconstruyen a partir de las instancias de muro.
()=>{
 const F=Flip,{world,T,filmSet:{tower,m},renderer,camera}=F
 const V=(...p)=>new T.Vector3(...p),check=(ok,msg)=>{if(!ok)throw Error(msg)}
 const box=(x,z,w,d,h)=>new T.Box3().setFromCenterAndSize(V(x,h/2,z),V(w,h,d))
 const houses=[],stalls=[],matrix=new T.Matrix4(),scale=V(),pos=V(),rotation=new T.Quaternion()
 const saved=renderer.render
 try{
  renderer.render=()=>{}
  F.cut(393)
  check(!m.bust&&world.allowed(-9.33,-27.96),'El pedestal bloquea el paso')
  for(const mesh of world.layers.city.children){
   if(!mesh.isInstancedMesh||mesh.geometry.type!=='BoxGeometry')continue
   mesh.updateWorldMatrix(true,false)
   for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,matrix)
    matrix.premultiply(mesh.matrixWorld).decompose(pos,rotation,scale)
    if(pos.z>=-5||pos.z< -60||pos.x< -55||pos.x>15)continue
    if(scale.x>4&&scale.y>4&&scale.z>4){
     const wall=new T.Box3(V(-.5,-.5,-.5),V(.5,.5,.5)).applyMatrix4(matrix)
     houses.push(wall.expandByScalar(.84))
    }
    // El mostrador está bajo un toldo inclinado de 9 franjas.
    if(Math.abs(scale.x-3.06)<.001&&Math.abs(scale.z-1.4)<.001&&pos.z< -17&&pos.z> -21)
     stalls.push(box(pos.x,pos.z,3.70,2.34,3.2))
   }
  }
  check(houses.length>=20,'Faltan las fachadas de la ciudad')
  check(stalls.length===3&&stalls.every(b=>b.min.x>0),'Puesto en la vista del campanario')
  const pillars=world.limits.city.filter(([l,r,n,f])=>Math.abs(r-l-1.76)<.001&&n< -25&&n> -41)
  check(pillars.length===4,'Faltan apoyos del campanario')
  const towerLot=new T.Box3()
  for(const [l,r,n,f] of pillars)towerLot.union(new T.Box3(V(l,0,n),V(r,16,f)))
  towerLot.expandByScalar(.3)
  const stage=box(-29.9,-31.8,13.4,3.6,4)
  const lots=[...houses,...stalls,towerLot,stage]
  let minimum=Infinity
  for(const [i,a] of lots.entries())for(const b of lots.slice(i+1)){
   const distance=Math.hypot(...['x','z'].map(k=>Math.max(a.min[k]-b.max[k],b.min[k]-a.max[k],0)))
   check(distance>.05,'Cruce de edificios o puestos entre '+a.getCenter(V()).toArray()+' y '+b.getCenter(V()).toArray())
   minimum=Math.min(minimum,distance)
  }
  const times=[393,438.7,459,460.82]
  for(const t of times){
   F.cut(t)
   const target=t===393?m.portal.localToWorld(V()):tower.base.localToWorld(V(0,24,0))
   const from=camera.getWorldPosition(V()),ray=new T.Ray(from,target.clone().sub(from).normalize())
   for(const b of [...stalls,...houses]){
    const hit=ray.intersectBox(b,V())
    check(!hit||hit.distanceTo(from)>target.distanceTo(from),'Fachada o puesto bloquea la vista a '+t+' s')
   }
  }
  return {houses:houses.length,stalls:stalls.length,minimumGap:+minimum.toFixed(3),views:times}
 }finally{renderer.render=saved}
}
