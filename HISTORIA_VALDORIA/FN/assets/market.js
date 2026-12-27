import * as T from 'three'
import {Actor} from './actor.js'
export const V=(...p)=>new T.Vector3(...p)
export const sin=Math.sin
export const cos=Math.cos
export const PI=Math.PI
export function put(g,x,y,z){g.position.set(x,y,z);return g}
export function group(p,x=0,y=0,z=0){const g=new T.Group();p.add(g);return put(g,x,y,z)}
const geo={ball:new T.SphereGeometry(1,16,10),box:new T.BoxGeometry(),rod:new T.CylinderGeometry(1,1,1,12),disc:new T.TorusGeometry(1,.075,7,36)}
const mats=new Map()
function obj(p,type,c,x,y,z,a,b,d){
 let mat=mats.get(c)
 if(!mat){mat=typeof c==='object'?c:new T.MeshStandardMaterial({color:c,roughness:.88});mats.set(c,mat)}
 const m=new T.Mesh(geo[type]||type,mat)
 m.scale.set(a,b,d);p.add(m);m.receiveShadow=true;return put(m,x,y,z)
}
export function ball(p,c,x,y,z,a,b=a,d=a){return obj(p,'ball',c,x,y,z,a,b,d)}
export function box(p,c,x,y,z,a,b,d){return obj(p,'box',c,x,y,z,a,b,d)}
export function cyl(p,c,x,y,z,r,h){return obj(p,'rod',c,x,y,z,r,h,r)}
export function ring(p,c,x,y,z,r){return obj(p,'disc',c,x,y,z,r,r,r)}
export function line(m,a,b){
 const D=b.clone().sub(a);m.position.copy(a).lerp(b,.5);m.scale.y=Math.max(.0001,D.length());if(D.length()>1e-5)m.quaternion.setFromUnitVectors(V(0,1,0),D.normalize())
}
export function at(p,x=0,y=0,z=0){return p.localToWorld(V(x,y,z))}
export function grip(a,l=false){return at(l?a.left.hand:a.right.hand,0,.079,.018)}
const gold=0xf8bc4e,brass=0xa55a26,cedar=0x884022,dark=0x49283a,cream=0xffe4a9
export function glow(c){return new T.MeshBasicMaterial({color:c})}
function barrel(p,x,y,z,w=.29){
 let g=group(p,x,y,z)
 cyl(g,0xb36938,0,0,0,w,w*.82)
 for(let i of [-1,1])cyl(g,0x633036,0,i*w*.32,0,1.02*w,.035)
 return g
}
function hat(p,c){
 const h=group(p,0,.355,0)
 cyl(h,c,0,0,0,.48,.046);cyl(h,c,0,.11,0,.315,.21);cyl(h,gold,0,.046,0,.322,.046)
 return h
}
function fruit(p,color=0x2584f5,r=.105){
 const g=group(p)
 ball(g,color,0,0,0,r,r*1.06,r)
 ball(g,0x85c148,.043,r*1.12,0,.078,.028,.048).rotation.z=.3
 cyl(g,cedar,0,r,0,.011,.093)
 ball(g,0xfff6d2,-.034,r*.43,-r*.84,r*.15)
 return g
}
function crate(p,x,z,h=.32){
 const m=group(p,x,0,z);box(m,cedar,0,h/2,0,.72,h,.61)
 for(let i of [-1,1]){box(m,0xd59752,0,h*.5,i*.306,.69,.046,.025).rotation.z=.31
 for(let j of [-1,1])box(m,brass,i*.32,h*.5,j*.305,.05,h,.05)}
 return m
}
function roll(p){
 let g=group(p)
 ball(g,0xb85b22,0,-.052,0,.154,.05,.132)
 box(g,0xffbe33,0,0,0,.29,.028,.245).rotation.y=.19
 ball(g,0xeb963d,0,.049,0,.154,.076,.132)
 for(let i of [-1,0,1])ball(g,0xffcb72,.073*i,.118-.013*Math.abs(i),0,.014,.009,.038).rotation.y=.49
 return g
}
function figure(p,skin,hair,cape,tunic,size=1,ears=false){
 const a=new Actor({horns:false,skin,hair,cape,tunic,ears})
 a.root.scale.setScalar(size);p.add(a.root)
 a.shadow=ball(p,new T.MeshBasicMaterial({color:0x301930,transparent:true,opacity:.32,depthWrite:false}),0,.012,0,.44*size,.012,.3*size)
 return a
}
function bunny(a){
 a.ears=[]
 for(let s of [-1,1]){
  const e=group(a.head,.162*s,.29,0);a.ears.push(e)
  ball(e,0xffdbba,0,.235,0,.114,.34,.076);ball(e,0xe68289,0,.246,.034,.078,.258,.051)
 }
}
function moustache(a){
 for(let s of [-1,1])ball(a.head,0x542534,s*.08,-.09,.375,.1,.043,.045).rotation.z=-s*.26
}
export function market(world){
 const p=group(world.scene);p.name='Rodaje'
 const teo=figure(p,'#f1b981','#a55023','#9e2a46','#394e76',.97)
 const milo=figure(p,'#c57a47','#49202a','#774423','#fcdf9c',1.02)
 moustache(milo);milo.root.scale.x=1.19;hat(milo.head,0x63744b)
 box(milo.spine,0x384f49,0,.137,.172,.43,.53,.08)
 const mom=figure(p,'#eca36f','#61304a','#2a827f','#e87f48',.94)
 const kid=figure(p,'#eca36f','#703545','#efab2a','#ffd47b',.61)
 bunny(mom);bunny(kid)
 const basket=barrel(mom.left.hand,.055,-.104,.04,.216)
 ring(basket,brass,0,.127,0,.15)
 for(let j=-1;j<=1;j++)ball(basket,0xe7a342,j*.092,.107,0,.06,.165,.07).rotation.z=-j*.28
 const elf=figure(p,'#d5a378','#dcdff8','#7468bc','#63acbf',.94,true)
 ball(elf.right.hand,glow(0xb4ffff),0,.22,0,.101)
 ball(elf.left.hand,cedar,0,-.131,0,.21,.19,.11)
 const man=figure(p,'#a36a4c','#27192b','#37437b','#975fad')
 const bram=figure(p,'#eda86a','#422136','#80462f','#c5a448',.77)
 moustache(bram);hat(bram.head,0x633339)
 const lady=figure(p,'#c8865a','#6a3147','#993264','#b69760',.92)
 const herald=figure(p,'#e6975d','#241d39','#a8333e','#395076')
 hat(herald.head,0x46477a)
 const porters=[0,1].map(i=>figure(p,'#b87547',i?'#754238':'#421f2a','#3b6861','#a47940'))
 const plank=box(p,0xb06d41,0,0,0,3.38,.147,.215)
 const cart=world.layers.city.getObjectByName('carriage'),legs=[],wheels=[]
 cart.traverse(g=>{if(g.name==='hoof')legs.push(g);if(g.name==='wheel')wheels.push(g)})
 const horse=group(p)
 for(let s of [-1,1]){
  ball(horse,dark,3.22,2.035,.17*s,.044)
  ball(horse,cedar,2.98,2.26,.13*s,.066,.18,.05).rotation.z=.2
  ball(horse,dark,3.45,1.93,.09*s,.042)
 }
 ball(horse,dark,1.31,.99,0,.112,.53,.073).rotation.z=-.35
 for(let j=0;j<7;j++)ball(horse,dark,2.5+j*.057,1.37+j*.121,0,.16,.16,.154)
 const mud=group(teo.head)
 for(let i=0;i<9;i++)ball(mud,0x783e2b,.19+.075*sin(i*1.8),-.13+.074*cos(i*2.3),.327-.048*sin(i*1.8),.024+i*.002)
 const drip=ball(teo.head,0x783e2b,.046,-.091,.39,.026,.054,.031)
 const towel=box(teo.right.hand,0xe6c299,0,.056,0,.21,.085,.2)
 const drops=Array.from({length:21},()=>ball(p,0x73431e,0,0,0,.026,.046,.027))
 const puddle=ball(p,0x626585,0,.012,-16.17,.73,.012,.39)
 const blue=[],ties=[]
 const peg=V(-4.07,1.05,-13.36)
 const bright=glow(0x83fffc)
 const counter=box(p,0x864226,-4.05,.93,-13.33,1.22,.10,.72)
 for(let i of [-1,1])box(p,cedar,-4.05+i*.52,.47,-13.29,.09,.94,.43)
 const bag=barrel(p,-3.72,1.13,-13.43,.207)
 const apple=fruit(p,0xe62135,.12)
 const pears=Array.from({length:3},()=>fruit(p,0xa3c238,.095))
 const appleMagic=group(p)
 for(let j=0;j<12;j++)ball(appleMagic,bright,.17*cos(j*PI/6),.053*sin(j),.17*sin(j*PI/6),.013)
 for(let j=0;j<12;j++){
  blue.push(fruit(p,j%2?0x197fe7:0x36b8fa,.113))
  ties.push(cyl(p,cream,0,0,0,.006,1))
 }
 const rope=cyl(p,gold,0,0,0,.017,1),loop=cyl(p,cream,0,0,0,.012,1)
 const cord=ring(p,cream,-5.77,1.29,-13.53,.095)
 const flap=group(p,-5.8,2.37,-13.34)
 for(let j=-2;j<=2;j++)box(flap,j%2?0xffdcb0:0xaf3540,.4*j,0,-.28,.405,.024,.61)
 const stool=crate(p,-6.97,-13.87,.39)
 const cloth=group(p)
 box(cloth,0xe6c299,0,0,0,.21,.085,.20)
 for(const side of [-1,1])box(cloth,0x629b9e,side*.076,0,0,.012,.088,.201)
 const mudHand=group(teo.right.hand)
 for(let j=0;j<12;j++)ball(mudHand,0x733f2b,sin(j*7)*.045,.04+.055*cos(j),.038*sin(j*2),.035,.029,.024)
 const delivery=group(p)
 const load=crate(delivery,0,0,.40);load.scale.set(.75,1,.65);load.position.y=-.20
 const beam=cyl(p,bright,0,0,0,.005,1),spark=group(p)
 for(let i=0;i<14;i++)ball(spark,bright,.15*sin(i*2.4),.16*cos(i*3.37),.10*sin(i*4.8),.007+.006*(i%2))

 const seat1=crate(p,-8.04,-13.55),seat2=crate(p,-9.02,-13.55)
 const bread=roll(p),half=roll(p)
 // La mitad que ofrece a Teo lleva una segunda loncha de queso.
 box(half,0xffcf48,-.019,.023,.003,.333,.034,.24).rotation.y=-.19
 const flask=group(p)
 ball(flask,0x406887,0,0,0,.145,.17,.102);cyl(flask,cedar,0,.172,0,.05,.08)
 box(flask,0x8c5027,0,.098,0,.058,.41,.05)
 for(let s of [-1,1]){
  for(let j=0;j<4;j++)box(flask,gold,0,0,s*.108,.165,.022,.012).rotation.z=j*PI/4
  ball(flask,gold,0,0,s*.11,.052,.052,.019)
  box(flask,cream,0,0,s*.126,.016,.18,.011)
  box(flask,cream,0,-.048,s*.128,.092,.02,.016)
 }
 const notice=group(p,-10.47,1.49,-12.99)
 box(notice,0x6d3027,0,-.53,0,.095,2,.08)
 box(notice,dark,0,0,0,.84,1.16,.064)
 box(notice,cream,0,0,-.04,.75,1.054,.017)
 ball(notice,dark,0,.012,-.054,.227,.263,.026)
 for(let s of [-1,1]){
  obj(notice,new T.ConeGeometry(.096,.365,8),dark,.19*s,.247,-.063,1,1,1).rotation.z=-s*.39
  ball(notice,0xfa7d42,.102*s,.03,-.092,.059,.02,.014).rotation.z=s*.32
 }
 for(let j=0;j<3;j++)box(notice,dark,0,-.326-j*.054,-.062,.55-j*.099,.018,.02)
 const portal=group(p,-8.6,1.19,-17.46)
 const iris=ball(portal,glow(0x403180),0,0,0,.83,1.15,.058)
 for(let j=0;j<3;j++){const r=ring(portal,glow([0x7555ff,0x53e9fe,0xfffaff][j]),0,0,.04+j*.021,.85-.042*j);r.scale.y*=1.36}
 const stars=group(portal)
 for(let j=0;j<22;j++)ball(stars,bright,.91*cos(j),1.21*sin(j),.1,.029)
 const cap=hat(p,0x483866)
 const glove=group(p)
 ball(glove,0x753a32,.17,0,0,.24,.069,.065);ball(glove,0xe4ae70,.4,0,0,.087,.09,.064)
 const towers=group(p,-8.67,0,-30)
 for(let i of [-1,0,1]){
  const h=i===0?9.6:13+sin(i)
  const g=group(towers,i*2.7,0,0)
  box(g,0xe5ad74,0,h/2,0,2,h,2)
  for(let j of [-1,1])box(g,cedar,j*.92,h/2,1,.14,h,.14)
  for(let j of [h-2.4,h-.35,h])box(g,0x7e4332,0,j,0,2.32,.18,2.28)
  box(g,0x482b4e,0,h-1.42,1.01,1.02,1.55,.04)
  cyl(g,gold,0,h-1.4,1.06,.328,.68)
  cyl(g,gold,0,h-1.75,1.06,.42,.107)
  obj(g,new T.ConeGeometry(1.78,i?4:.85,4),i?0x35658c:0x9d5331,0,h+(i?2:.425),0,1,1,1).rotation.y=PI/4
  if(i)ball(g,gold,0,h+4,0,.123)
 }
 const roofer=figure(p,'#da965b','#733222','#577678','#994733',.68)
 const bucket=barrel(p,0,0,0,.21),safety=cyl(p,dark,0,0,0,.022,1)
 const paint=ball(p,0xffffff,0,0,0,.045,.084,.046)
 const bust=group(p,-8.85,4,-28.1)
 cyl(bust,0xada5a8,0,-2,0,.44,4);box(bust,0xd4cab3,0,0,0,1.33,.34,1.33)
 ball(bust,0xd4cab3,0,.54,0,.61,.4,.4);ball(bust,0xffdaaa,0,1.13,0,.42)
 ball(bust,0xf8d69d,0,1.12,.42,.113)
 const drip0=ball(p,0x86daff,0,0,0,.025,.065,.026)
 const sheet=box(p,0xc2af87,1.8,3.1,6,.98,1.5,.018)
 const wash=cyl(p,cedar,0,0,0,.015,1);line(wash,V(-3,4,6),V(3,4,6))
 const leaves=[0,1].map(()=>ball(p,0xc18930,0,0,0,.09,.012,.042))
 const tiles=new T.InstancedMesh(geo.box,new T.MeshLambertMaterial(),24*25)
 for(let j=0;j<25;j++)for(let i=0;i<24;i++){
  const n=j*24+i
  tiles.setMatrixAt(n,new T.Matrix4().makeScale(.68,.059,.481).setPosition(-39.61+.698*i+.34*(j%2),-.042,-20.21-.503*j))
  tiles.setColorAt(n,new T.Color([0x96838b,0x9e8e92,0xa69490,0x958995,0x95848e][(i*7+j*j)%5]))
 }
 tiles.receiveShadow=true;p.add(tiles)
 for(let j=0;j<2;j++){
  const x=-36.5+j*10
  cyl(p,cedar,x,2,-30,.069,4)
  ball(p,gold,x,4,-30,.123)
  box(p,0x922343,x,2.07,-30,.85,3.36,.12)
  for(let h of [.52,3.73])box(p,gold,x,h,-29.927,.89,.072,.02)
 }
 for(let j=0;j<17;j++){
  const y=3.94-.6*sin(PI*j/16),x=-36.4+j*.61
  obj(p,new T.ConeGeometry(.29,.45,4),[0xe85745,0x2f9ea1,0xffc451][j%3],x,y,-30,.95,1,.2).rotation.z=PI
  if(j)line(cyl(p,cedar,0,0,0,.023,1),V(x-.61,4.15-.6*sin(PI*(j-1)/16),-30),V(x,y+.21,-30))
 }
 const light=new T.PointLight(0x60ebff,0,2)
 p.add(light)
 return {cloth,delivery,mudHand,beam,spark,p,teo,milo,mom,kid,elf,man,bram,lady,herald,porters,plank,cart,legs,wheels,horse,mud,drip,towel,drops,puddle,blue,ties,peg,apple,pears,bag,appleMagic,rope,loop,cord,flap,stool,seat1,seat2,bread,half,flask,notice,portal,stars,cap,glove,roofer,bucket,safety,paint,drip0,sheet,leaves,light}
}
