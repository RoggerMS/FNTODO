// Planta real de las escenas 23–30 a 30 Hz, sin descartar figuras fuera de plano.
// Las manos que se ofrecen ayuda y los abrazos son contactos intencionados.
()=>{
 const F=Flip,{T,actor:A,filmSet:{bridge,m,lira:D,theatre}}=F
 const B=m.teo,H=bridge.show.daro.a,girl=theatre.spectators[5]
 const actors=[A,B,D,H,...theatre.spectators]
 const names=['Viajero','Teo','Lira','Daro','Niño','Espectador','Madre','Hijo','Amiga','Niña sentada','Abuela','Señora','Pregonero','Elfa','Puesto A','Puesto B']
 // Radios horizontales en metros, incluidas mangas, capas y ropa de cada figura.
 const radius=[.43,.386,.405,.473,.23,.424,.39,.22,.396,.24,.356,.418,.424,.408,.4,.4]
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 const minima=[Infinity,Infinity,Infinity]
 let pairs=0,steps=0
 check(girl&&actors.length===radius.length,'Actualizar el reparto de la plazuela')
 const frames=Math.round((F.score[29].start+F.score[29].duration-F.score[22].start)*30)
 for(let i=0;i<frames;i++){
  const u=i/30,plan=bridge.blocking(u,A,D)
  const marks=actors.map(a=>plan.get(a))
  for(let j=0;j<actors.length;j++){
   const a=marks[j]
   if(j===3&&u<224)continue // Entrada de Daro
   check(a&&Number.isFinite(a.x+a.z+a.yaw+a.y),'Falta '+names[j]+' en '+u)
   for(let k=0;k<j;k++){
    const b=marks[k]
    if(!b||u>=284&&j===7&&k===6)continue // La madre levanta al niño
    pairs++
    if(!(distance(a,b)>=radius[j]+radius[k]))throw Error('Cruce de '+names[j]+' y '+names[k]+' en '+u)
   }
   const p=a.pose
   if(j<=3&&p.crate&&p.footL&&p.footR){
    // Altura de tobillo local en tramos horizontales. Durante la subida
    // hay apoyos simultáneos en peldaños de distinta altura.
    const supported=Math.min(p.footL[1],p.footR[1])
    if(j!==0||u<231.38||u>=234.64)
     check(Math.abs(supported-.091)<.02,'Apoyo de '+names[j]+' en '+u)
    steps++
   }
  }
  const current=u<90?0:u<180?1:2
  minima[current]=Math.min(minima[current],distance(marks[current===1?1:0],marks[9]))
 }
 const point=o=>o.getWorldPosition(new T.Vector3)
 const render=F.renderer.render
 F.renderer.render=()=>{}
 let first,gap
 try{
  // Contrastamos la planta con las mallas animadas, incluido un salto atrás.
  for(const u of [38.78,37.3,39.53,115.72,117,205.9,207.8,209.77,218.97,231.51,233.71,234.09,236.5,38.78]){
   F.cut(+(F.score[22].start+u).toFixed(4))
   const marks=bridge.blocking(u,A,D)
   for(const a of [A,B,D,H,girl]){
    const pos=marks.get(a)
    if(!pos)continue
    const {x,y,z,pose}=pos
    check(point(a.root).distanceTo(new T.Vector3(x,y,z))<.001,'Divergencia de trayectorias en '+u)
    if(!pose.crate)continue
    for(const [limb,pin] of [[a.right,pose.footR],[a.left,pose.footL]]){
     const foot=a.root.worldToLocal(point(limb.foot))
     check(foot.distanceTo(new T.Vector3(...pin))<.007,'Deslizamiento de bota en '+u)
    }
   }
   if(u===38.78){
    gap=distance(point(A.root),point(girl.root))
    check(gap>1.1,'Cruce con la niña a 19:36,58')
    const pose=[A.head,A.left.foot,A.right.foot,girl.head].map(point)
    if(first)check(pose.every((p,i)=>p.distanceTo(first[i])<.001),'Discontinuidad al volver al pasillo')
    first=pose
   }
  }
  F.cut(+(F.score[25].start+8.1).toFixed(4))
  check(m.flask.visible&&F.frame.s.seated&&point(B.right.grasp).distanceTo(point(A.left.shoulder))<.082,'Recuerdo de Teo')
 }finally{F.renderer.render=render}
 return {frames,pairs,steps,gap,minima}
}
