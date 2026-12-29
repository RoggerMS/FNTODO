// Diseño de vestuario y peinados sobre el esqueleto común. Todas las curvas
// se expresan en metros, de la raíz del pelo a las puntas o del talle al bajo.
import * as T from 'three'
const {PI,sin,cos,max,min,abs}=Math, tau=2*PI
const vec=(...p)=>new T.Vector3(...p),mix=(a,b,x)=>a+(b-a)*x
const smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
export function features(a,tools){
 const o=a.options
 const c=a.c, {mat}=tools
 const coat=o.outfit||'tunic'
 const lira=o.lira
 const copper=c.hair.color.clone()
 const tone=(value,sat=0,light=0)=>mat(value.clone().offsetHSL(0,sat,light),.084)
 const colors={
  shine:tone(copper,.03,lira?.108:.061),shadow:tone(copper,0,-.083),
  sun:tone(copper,-.08,.198),peach:mat(lira?0xe8916c:0xb55b4f),gold:mat(0xf5b349,.28),
  ochre:mat(0xa35b20),cream:mat(lira?0xffedc1:0xf4d9ae),leather:mat(0x834028),
  forest:tone(c.cape.color,0,-.078),leaf:tone(c.cape.color,.047,.089),
  lining:mat(0x34223d),gem:mat(0x18eaae,.67),ink:mat(0x2c1322)
 }
 // Preparar la tinta y las luces antes de insertar nuevos objetos. Nunca se
 // modifica un material compartido por dos intérpretes.
 for(const m of Object.values(colors))m.side=T.DoubleSide
 const settings={a,o,c,lira,coat,p:colors,...tools}
 const hair=locks(settings)
 const dress=costume(settings)
 const ears=pinna(settings)
 return (b,t,s)=>{
  const beat=s.clock??t,lag=s.turnLag??s.hairLag??0
  const wave=sin(beat*2.22)*.014*(s.wind??1)+sin(tau*(b.phase-.13))*.046*b.move
  hair(b,beat,lag,wave)
  dress(b,beat,s,lag,wave)
  ears(beat,lag,wave,s.earFlick||0)
 }
}
// Cada sección de un mechón es elíptica. Un único búfer por tono reúne los
// cabellos que se deforman juntos. Los mechones del flequillo son rígidos.
function strands(parent,part,detail){
 const batches=new Map()
 function lock(material,pts,width,thickness,ref=[0,0,1],round=1){
  let batch=batches.get(material)
  if(!batch){batch={vertices:[],triangles:[]};batches.set(material,batch)}
  const {vertices,triangles}=batch
  const spline=new T.CatmullRomCurve3(pts.map(p=>vec(...p)))
  const rows=detail?15:9,cols=detail?10:7
  const normal=vec(...ref)
  let previous
  for(let j=0;j<=rows;j++){
   const t=j/rows,spine=spline.getPoint(t),axis=spline.getTangent(t)
   const across=vec().crossVectors(normal,axis)
   if(across.lengthSq()<.001)across.copy(previous||vec(1,0,0))
   across.normalize()
   if(previous&&previous.dot(across)<0)across.negate()
   previous=across
   const deep=vec().crossVectors(axis,across)
   const scale=.004+Math.pow(sin(PI*t),.46)*mix(1.42,.62,t)*round
   const base=vertices.length/3
   for(let i=0;i<cols;i++){
    const angle=tau*i/cols
    const p=spine.clone().addScaledVector(across,width*cos(angle)*scale).addScaledVector(deep,thickness*sin(angle)*scale)
    vertices.push(p.x,p.y,p.z)
    if(j<rows){
      const a=base+i,b=base+(i+1)%cols
      triangles.push(a,b,a+cols,b,b+cols,a+cols)
    }
   }
  }
 }
 function finish(motion=false){
  const pieces=[]
  for(const [m,{vertices,triangles}] of batches){
   const geo=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(vertices,3)
   geo.setIndex(triangles);geo.setAttribute('position',pos);geo.computeVertexNormals()
   const mesh=part(parent,geo,m)
   if(motion){
    mesh.frustumCulled=false
    pos.setUsage(T.DynamicDrawUsage)
    pieces.push([pos,pos.array.slice(),geo])
   }
  }
  return pieces
 }
 return {lock,finish}
}
function locks({a,o,c,p,lira,part,oval,group,arc}){
 const base=a.bare,style=o.styleHair||(o.feminine?'bob':'crop')
 const fixed=strands(base,part,lira),rear=strands(base,part,lira),sides=strands(base,part,lira)
 const gathered=['bun','braid','ponytail'].includes(style)
 const long=['elf','long','waves'].includes(style)
 // Casquete completo, más alto en la frente y por encima de las orejas.
 const cap=new T.SphereGeometry(1,lira?36:22,lira?22:13)
 const attrs=cap.attributes.position
 for(let k=0;k<attrs.count;k++){
  const phase=Math.atan2(attrs.getX(k),attrs.getZ(k))
  const v=Math.acos(Math.min(1,attrs.getY(k)))/PI
  const front=smooth(cos(phase),.29,.98)
  const angle=v*(2.53-.46*abs(sin(phase))-1.51*front)
  const volume=.379+(style==='curly'?.042:.005)
  attrs.setXYZ(k,volume*sin(phase)*sin(angle),.021+.386*cos(angle),volume*cos(phase)*sin(angle)-.018)
 }
 cap.computeVertexNormals()
 part(base,cap,c.hair)
 // Raíz de la coronilla y abanico asimétrico. El borde de la cara queda libre.
 if(style==='curly'){
  for(let i=0;i<14;i++){
   const w=tau*i/14
   oval(base,i%3===1?p.shine:c.hair,.313*sin(w),.201+.059*cos(w),.307*cos(w),.098,.119,.116,.003)
  }
 }else{
  const turn=style==='swept'?-1:1
  const line=(m,points,r,d,ref)=>fixed.lock(m,points.map(([x,y,z])=>[x*turn,y,z]),r,d,ref)
  if(style==='crop'){
   for(let i=-3;i<=3;i++){
    const x=i*.083
    line(i%3===0?p.shine:c.hair,[[x*.53,.348,.129],[x,.325,.217-.077*abs(i)/3],[x+.055,.191+.023*cos(i),.332-.104*abs(i)/3]],.066,.051)
   }
  }else{
   line(p.shadow,[[-.117,.338,.175],[-.028,.255,.292],[.196,.159,.264],[.315,.034,.181]],.103,.057)
   line(c.hair,[[-.155,.333,.189],[-.116,.292,.249],[.046,.213,.337],[.205,.158,.298],[.282,.085,.234]],.089,.052)
   line(p.shine,[[-.118,.319,.222],[-.063,.284,.301],[.092,.205,.353],[.211,.15,.315],[.268,.106,.263]],.02,.014)
   line(c.hair,[[-.134,.322,.206],[-.018,.349,.241],[.165,.306,.216],[.318,.165,.161],[.353,.021,.091]],.081,.052)
   line(p.shine,[[-.103,.354,.212],[.036,.357,.254],[.201,.302,.227],[.323,.154,.16]],.024,.017)
   line(c.hair,[[-.082,.36,.133],[-.201,.307,.189],[-.299,.15,.206],[-.335,-.035,.154]],.093,.055)
   line(p.shine,[[-.11,.355,.187],[-.219,.281,.234],[-.294,.179,.248],[-.339,.046,.191]],.025,.021)
   if(lira){
    line(p.sun,[[-.074,.327,.281],[-.019,.289,.335],[.095,.231,.363]],.012,.009)
    line(p.sun,[[.129,.221,.354],[.188,.174,.338],[.213,.146,.325]],.009,.006)
    line(p.sun,[[-.191,.32,.233],[-.239,.264,.269],[-.273,.221,.272]],.011,.007)
   }
  }
 }
 for(let j=-3;j<=3;j++){
  const x=j*.095
  fixed.lock(j%2?p.shadow:c.hair,[[x*.2,.36,.065],[x*.81,.35-.049*j*j/9,-.17],[x,.13,-.365+.12*j*j/9],[x*.92,-.154,-.321+.129*j*j/9]],.088,.039)
 }
 // Mechones que encuadran la cara. Por detrás queda un hueco para el pabellón de la oreja.
 for(const sign of [-1,1]){
  const len=style==='crop'||style==='curly'?.075:long||style==='bob'?.412:.21
  const first=[[.235*sign,.262,.15],[.307*sign,.138,.187],[.315*sign,.004,.179],[.337*sign,-len*.61,.174],[.282*sign,-len,.236]]
  sides.lock(c.hair,first,.073,.055)
  sides.lock(p.shine,first.map(([x,y,z],i)=>[x+.008*sign,y,z+([0,.036,.057,.033,0][i])]),.014,.011)
  // Sien por detrás de la oreja y por delante del nacimiento de la melena.
  fixed.lock(c.hair,[[.255*sign,.234,.052],[.336*sign,.059,.047],[.332*sign,-.148,.026],[.277*sign,-.227,.006]],.069,.077)
  if(lira&&sign===1){
   const clasp=group(base,.307,.143,.244)
   for(let i=0;i<3;i++){
    const ang=(i-1)*.76
    oval(clasp,p.gold,.032*sin(ang),.036*cos(ang),.007,.013,.033,.009).rotation.z=-ang
   }
   oval(clasp,p.gold,0,0,.018,.029,.028,.018,.001)
   oval(clasp,p.gem,0,0,.031,.016,.019,.011)
   // Tres cabos alternados, con extremos y reflejos por separado.
   for(let j=0;j<7;j++){
    const y=.17-.063*j,dir=j%2?-1:1
    sides.lock(j%2?p.shine:c.hair,[[.32,y,.215],[.307+.034*dir,y-.058,.247],[.311,y-.101,.23]],.027,.025)
   }
   sides.lock(p.gold,[[.278,-.297,.239],[.31,-.303,.247],[.344,-.306,.217]],.024,.019)
   sides.lock(p.shine,[[.31,-.304,.234],[.308,-.342,.245],[.266,-.411,.25]],.029,.025)
  }
 }
 if(gathered){
  const gather=style==='braid'?-.131:.211
  oval(base,p.gold,0,gather,-.33,.077,.092,.065,.002)
  if(style==='bun'){
   oval(base,c.hair,0,.31,-.289,.219,.192,.181,.005)
   for(let j=-2;j<=2;j++)fixed.lock(j%2?p.shine:p.shadow,[[.056*j,.46,-.286],[.094*j,.372,-.437+.011*j*j],[.064*j,.186,-.38]],.052,.039)
   arc(base,p.gold,[vec(-.148,.209,-.349),vec(0,.191,-.428),vec(.151,.216,-.352)],.014)
  }else if(style==='ponytail'){
   for(let i=-2;i<=2;i++)rear.lock(i%2?p.shadow:c.hair,[[0,.205,-.305],[i*.032,.241,-.461],[i*.071,.024,-.55],[i*.057,-.342,-.539],[i*.05-.067,-.754+.048*i,-.58]],.059,.074)
  }else{
   for(let j=0;j<8;j++){
    const y=-.023-j*.084,k=1-j*.043,sign=j%2?1:-1
    rear.lock(j%2?p.shine:c.hair,[[.071*sign*k,y,-.373],[-.02*sign,y-.093,-.426],[-.097*sign*k,y-.138,-.37]],.077*k,.081*k)
   }
   rear.lock(p.gold,[[-.076,-.748,-.377],[0,-.756,-.414],[.076,-.748,-.377]],.031,.037)
   rear.lock(c.hair,[[0,-.74,-.38],[0,-.812,-.381],[-.036,-.891,-.376]],.051,.055)
  }
 }else if(long||style==='bob'){
  const count=lira?5:4
  for(let j=-count;j<=count;j++){
   const h=j/count,x=.321*h
   const curl=style==='waves'?.088:lira?.043:.018
   const end=(style==='bob'?-.442:-.711)+.089*h*h+.049*cos(j*4)
   const drift=curl*sin(j*.55+.98)
   const lock=[[x*.52,.284,-.198],[x,.036,-.363+h*h*.197],[x*1.031+drift,-.214,-.383+h*h*.186],
     [x*.983-drift,end*.64,-.37+h*h*.134],[x*1.12+drift,end*.88,-.432+h*h*.17],[x*1.053-.074+drift,end,-.353+h*h*.131]]
   rear.lock(j%4===0?p.shadow:c.hair,lock,.088,.087)
   rear.lock(j%4===0?c.hair:p.shine,lock.map(([x,y,z],i)=>[x+.015,y,z-[0,.064,.08,.075,.048,0][i]]),.024,.012)
  }
 }
 fixed.finish()
 const back=rear.finish(true),front=sides.finish(true)
 // Compensar la rotación del cuello de forma progresiva, sin que los extremos
 // sigan la cabeza rígidamente ni atraviesen el volumen de los hombros.
 const head=new T.Quaternion(),inverse=new T.Quaternion(),q=vec()
 function drape(buffers,backward,sway,trail,bounce,pitch){
  for(const [position,rest,geo] of buffers){
   for(let j=0;j<rest.length;j+=3){
    const f=smooth(-rest[j+1],.055,backward?.655:.42)
    if(!f)continue
    q.fromArray(rest,j).applyQuaternion(head)
    const shift=f*(sway+.64*trail)
    q.x=mix(q.x,rest[j],.78*f)+shift
    q.y=mix(q.y,rest[j+1],.84*f)+f*bounce
    q.z=mix(q.z,rest[j+2],.9*f)+f*(backward?-.53*pitch:.17*pitch)
    const guard=smooth(-q.y,.168,.36)
    if(backward)q.z=min(q.z,mix(.36,-.244,guard))
    else q.z=max(q.z,mix(-.38,.216,guard))
    q.applyQuaternion(inverse).toArray(position.array,j)
   }
   position.needsUpdate=true
   if(lira)geo.computeVertexNormals()
  }
 }
 return (b,t,lag,wave)=>{
  head.multiplyQuaternions(a.neck.quaternion,a.head.quaternion)
  inverse.copy(head).invert()
  const sway=.027*sin(t*1.491)+wave*(b.run?1.54:1.04)
  const bounce=.026*sin(tau*b.phase+.8)*b.move+.057*b.jump
  const trail=Math.tanh(lag)*.45+.027*sin(1.78*t+.217)*b.move
  const pitch=.085*b.move+.14*b.jump+.066*abs(lag)
  drape(back,true,sway,trail,bounce,pitch)
  drape(front,false,.37*sway,.29*trail,bounce*.52,pitch)
 }
}
function pinna({a,o,c,p,lira,group,part,oval,ink,halo}){
 const ears=[]
 for(const side of [-1,1]){
  const ear=group(a.bare,.294*side,-.023,.012)
  ears.push(ear)
  if(!o.ears){
   oval(ear,c.skin,.045*side,.006,.003,.063,.084,.052,.004)
   continue
  }
  const outline=new T.Shape()
  outline.moveTo(-.015,-.06)
  outline.quadraticCurveTo(.05,-.168,.281,.114)
  outline.lineTo(.327,.192)
  outline.quadraticCurveTo(.18,.105,.061,.096)
  outline.quadraticCurveTo(-.04,.082,-.015,-.06)
  const earGeo=new T.ExtrudeGeometry(outline,{depth:.036,bevelSize:.014,bevelThickness:.017,bevelSegments:3,curveSegments:12})
  const skin=part(ear,earGeo,c.skin)
  skin.scale.x=side
  const border=part(skin,earGeo,ink,0,0,-.004)
  border.scale.set(1.022,1.052,1.06)
  const relief=part(skin,new T.ShapeGeometry(outline,12),p.peach,.044,.009,.0534)
  relief.scale.set(.681,.652,1)
  if(lira){
   const stud=group(ear,.134*side,-.038,.054)
   oval(stud,p.gold,0,0,0,.021)
   if(side===-1){
    halo(stud,p.gold,0,-.031,0,.028,.007)
    const star=new T.Shape()
    for(let j=0;j<10;j++){
     const r=j%2?.019:.049,x=r*sin(tau*j/10),y=r*cos(tau*j/10)
     if(j===0)star.moveTo(x,y);else star.lineTo(x,y)
    }
    star.closePath()
    part(stud,new T.ExtrudeGeometry(star,{depth:.009,bevelSize:.002,bevelThickness:.003,bevelSegments:2}),p.gold,0,-.098,0)
    oval(stud,p.gem,0,-.098,.011,.013)
    a.earring=stud
   }
  }
 }
 a.earLeft=ears[1];a.earRight=ears[0]
 return (t,lag,wave,flick)=>{
  if(!o.ears)return
  ears[0].rotation.set(0,.25,.063+.017*sin(t*2)-.43*flick)
  ears[1].rotation.set(0,-.25,-.063-.017*sin(t*2.3))
  if(lira)a.earring.rotation.z=.151*sin(t*3.12)+wave*3+lag*.61+.46*flick
 }
}
// Superficies de revolución con dobladillo y abertura paramétricos.
// Se conservan los índices y los búferes al actualizar los pliegues.
function tailoring(parent,material,cols,rows,part,shape,dynamic=false){
 const geo=new T.PlaneGeometry(1,1,cols,rows)
 const pos=geo.attributes.position
 const mesh=part(parent,geo,material)
 if(dynamic){pos.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false}
 const cut=()=>{
  for(let j=0,k=0;j<=rows;j++)for(let i=0;i<=cols;i++)pos.setXYZ(k++,...shape(i/cols,j/rows))
  pos.needsUpdate=true
  geo.computeVertexNormals()
 }
 cut()
 return cut
}
function skirts({a,c,p,coat,lira,part}){
 const long=coat==='dress'||coat==='apron'
 const short=!long&&coat!=='skirt'
 const pleats=lira?12:9,columns=lira?60:27
 const length=long?.599:short?.223:.396
 const cuts=[]
 const g=a.pelvis
 let flutter=0,spread=0,shift=0,bias=0,rise=0,seat=0
 function tier(material,start,finish,dist,opening=0){
  const panel=(u,q)=>{
   const v=mix(start,finish,q)
   const angle=(opening>1?mix(-1,1,u):mix(opening*v,tau-opening*v,u))+v*flutter
   const x=sin(angle),z=cos(angle),front=max(0,z)
   const folds=.013*v*cos(pleats*angle)+.004*v*sin(2*pleats*angle)
   const r=mix(.173,short?.223:.283,v)+.015*sin(v*PI)+folds+dist
   // Al sentarse o flexionar las piernas el frente cubre las rodillas.
   const fan=smooth(v,0,.87)
   const swing=.004*sin(angle*6)*v*v+.02*flutter*x+.032*spread*z
   return [x*(r+spread*.13*fan),
    .106-length*v+swing+rise*fan+seat*front*fan*.113,
    z*(r-.019+fan*spread)+fan*(bias*x+shift)+seat*front*fan*.137]
  }
  cuts.push(tailoring(g,material,columns,finish-start<.14?1:lira?6:4,part,panel,true))
 }
 if(lira){
  tier(p.cream,.03,1,0)
  tier(p.ochre,.924,.946,.002)
  tier(p.forest,.01,.877,.017)
  tier(p.gold,.81,.84,.02)
  tier(c.cape,.01,.746,.035,.401)
  tier(p.leaf,.596,.714,.038,.401)
  tier(p.gold,.676,.701,.042,.401)
 }else{
  tier(c.cape,.01,1,.006)
  tier(c.tunic,.86,.907,.01)
  if(coat==='apron')tier(p.cream,0,.87,.02,1.95)
 }
 const left=vec(),right=vec()
 return (b,wave,lag)=>{
  left.copy(a.left.knee.position).applyQuaternion(a.left.hip.quaternion).add(a.left.hip.position)
  right.copy(a.right.knee.position).applyQuaternion(a.right.hip.quaternion).add(a.right.hip.position)
  const stride=left.z-right.z
  flutter=wave+.24*lag+.17*b.swing
  shift=.44*(left.z+right.z)
  bias=.47*stride
  spread=.32*abs(stride)+.067*b.jump+.066*b.low
  rise=.023*b.jump+.106*b.low+(long?.446:.256)*b.sit
  seat=b.sit
  for(const update of cuts)update()
 }
}
function costume(params){
 const {a,o,c,p,lira,coat,part,oval,group,tube,halo,arc}=params
 const torso=a.spine
 const skirt=skirts(params)
 const garment=(m,x,y,z,w,h,d)=>oval(torso,m,x,y,z,w,h,d,.004)
 tube(torso,c.skin,.414,.072,.088,.142)
 garment(c.tunic,0,.264,0,.212,.169,.151)
 // Cuerpo del chaleco con escote abierto. Las solapas abrazan la blusa.
 tailoring(torso,c.cape,32,8,part,(u,t)=>{
  const split=.085+.59*(1-t)**2
  const angle=mix(split,tau-split,u)
  const radius=.176+.053*sin((1-t)*2.06)-.056*(1-smooth(t,0,.27))
  return [radius*sin(angle),.417-.349*t,(radius-.037)*cos(angle)]
 })
 const vest=coat==='vest'||lira
 for(const i of [-1,1]){
  const trim=vest?p.gold:p.cream
  arc(torso,trim,[vec(i*.163,.398,.097),vec(i*.105,.341,.161),vec(.052*i,.265,.174),vec(.021*i,.159,.162)],.009)
  garment(c.tunic,i*.088,.375,.119,.074,.042,.038).rotation.z=i*.55
 }
 if(vest){
  for(let i=0;i<3;i++)oval(torso,p.gold,0,.161+i*.037,.17,.012,.012,.008)
 }
 // Hebilla, cinturón y bolsas con tapeta.
 const belt=tube(torso,c.boot,.11,.211,.213,.074,24)
 belt.scale.z=.893
 const buckle=halo(torso,p.gold,0,.114,.193,.032,.009)
 buckle.scale.x=1.37
 oval(torso,p.ochre,0,.114,.194,.024,.018,.009)
 if(lira||coat==='apron'||coat==='vest'){
  for(const sign of (lira?[-1,1]:[1])){
   const pouch=group(torso,sign*.172,.068,.147)
   pouch.rotation.set(-.082,sign*.76,sign*.1)
   oval(pouch,p.leather,0,0,0,.073,.077,.043,.004)
   oval(pouch,c.leather,0,.029,.019,.071,.046,.029,.002)
   oval(pouch,p.gold,0,.013,.051,.011)
  }
 }
 if(coat==='apron'){
  tailoring(torso,p.cream,14,3,part,(u,q)=>{
   const angle=(u-.5)*1.41
   return [.237*sin(angle),.349-.205*q,.211*cos(angle)]
  })
 }
 if(coat==='cape'){
  tailoring(torso,c.cape,24,7,part,(u,v)=>{
   const angle=PI+(u-.5)*3.18
   return [(.254+.123*v)*sin(angle),.394-.38*v,(.218+.056*v)*cos(angle)-.107*v]
  })
 }
 if(o.feminine||lira){
  arc(torso,p.gold,[vec(-.13,.406,.072),vec(-.09,.358,.161),vec(0,.308,.201),vec(.09,.358,.161),vec(.13,.406,.072)],.008)
  a.pendant=group(torso,0,.289,.211)
  const mount=part(a.pendant,new T.OctahedronGeometry(.051),p.gold)
  mount.scale.set(.79,1.23,.41)
  const crystal=part(a.pendant,new T.OctahedronGeometry(.038),p.gem,0,0,.018)
  crystal.scale.set(.79,1.26,.59)
  if(!lira)a.pendant.scale.setScalar(.54)
  else oval(a.pendant,p.cream,-.008,.012,.039,.004,.009,.004)
 }
 return (b,t,s,lag,wave)=>{
  skirt(b,wave,lag)
  if(a.pendant){
   const energy=s.charm??0
   p.gem.emissive.copy(p.gem.color).multiplyScalar(.21+1.52*energy)
   a.pendant.rotation.z=wave*.91+.11*lag
   a.pendant.rotation.y=.21*sin(t*3.75)
   a.pendant.position.z=.211+.04*max(0,a.spine.rotation.x)
  }
 }
}
