// Pliegos impresos del cuento de la Corona. Tintas planas, trama de papel y
// un mismo molino de aspas rojas antes y después de la apertura de la puerta.
import * as T from 'three'

export function print(page){
 const canvas=document.createElement('canvas'),w=canvas.width=1440,h=canvas.height=900
 const c=canvas.getContext('2d')
 const gold='#efbe58',ink='#1c2039',paper='#f7e1b1',vermilion='#bf3927',deep='#38243a',snow='#c6e1db'
 let seed=143,clock=0
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function oval(x,y,rx,ry,color,r=0){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,r,0,Math.PI*2);c.fill()
 }
 function poly(color,...v){
  c.fillStyle=color;c.beginPath();c.moveTo(v[0],v[1])
  for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1])
  c.closePath();c.fill()
 }
 function path(d,color){c.fillStyle=color;c.fill(new Path2D(d))}
 function pen(color,width,...v){
  c.beginPath();c.strokeStyle=color;c.lineWidth=width;c.moveTo(v[0],v[1])
  for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1])
  c.stroke()
 }
 function at(x,y,s,paint,angle=0){c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);paint();c.restore()}
 function glow(x,y,r,tint){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,tint);g.addColorStop(1,'rgba(250,158,46,0)');rect(x-r,y-r,2*r,2*r,g)
 }
 function crown(){
  oval(0,0,67,67,vermilion);oval(0,0,58,58,gold);oval(0,0,53,53,'#912c2c')
  poly(gold,-38,-18,-17,-5,0,-32,17,-5,38,-18,28,16,-28,16)
  rect(-28,22,56,5,gold)
  for(const x of [-36,0,36])oval(x,x?-20:-32,4,4,paper)
 }
 function stamp(text,x,y,size,color){
  c.textAlign='center';c.font='bold '+size+'px Georgia,serif';c.fillStyle=color;c.fillText(text,x,y)
 }
 function pine(x,y,size,color){
  at(x,y,size,()=>{
   rect(-5,-146,10,150,color)
   for(let i=0;i<4;i++)poly(color,0,-246+36*i,-29-i*11,-164+45*i,33+i*11,-164+45*i)
  })
 }
 function sky(day,fire){
  const g=c.createLinearGradient(0,0,0,680)
  g.addColorStop(0,day?'#307681':fire?'#311b33':'#131934')
  g.addColorStop(1,day?'#ffda80':fire?'#e16637':'#62889b')
  rect(0,0,w,h,g)
  for(let j=0;j<91;j++)oval(rand()*w,rand()*375,1+rand()*2,2,paper)
  glow(1027,197,232,'#ffcb5b99')
  oval(1027,197,101,101,day?'#ffdc73':fire?'#df6235':paper)
  for(let j=0;j<3;j++)for(let i=-1;i<8;i++){
   const x=i*220+130*rand(),y=94+rand()*199+j*92
   const col=(day?['#85abaa','#477c7b','#215664']:['#45547a','#263c5a','#14243a'])[j]
   poly(col,x-301,644,x,y,x+401,644)
   poly(day?paper:'#8da4ba',x,y,x-76,y+(644-y)*.253,x-12,y+38,x+19,y+66,x+32,y+38,x+89,y+(644-y)*.222)
  }
  for(let j=0;j<57;j++)pine(j*26,563+rand()*44,.23+rand()*.49,day?'#173d48':ink)
  poly(day?'#b8ab63':fire?'#673334':'#91aeb6',0,634,417,474,982,551,1440,451,1440,900,0,900)
 }
 function house(x,y,s,lit,ruin){
  at(x,y,s,()=>{
   oval(6,2,117,17,'#25284280')
   rect(-74,-110,148,110,ruin?'#462538':'#d99b55')
   if(!ruin){
    rect(40,-159,18,48,deep)
    poly(deep,-102,-102,-20,-185,70,-181,111,-102)
    poly('#914035',-22,-178,67,-175,101,-109,14,-109)
    for(let i=-2;i<=2;i++)rect(i*35-4,-106,8,106,deep)
    rect(-74,-56,148,7,deep);rect(-34,-52,27,52,deep)
    rect(8,-93,54,34,lit?'#ffe886':ink)
    for(let j=1;j<4;j++)rect(8+13*j,-96,3,39,deep)
    if(lit)glow(36,-77,99,'#ffb224d9')
   }else{
    poly(ink,-86,-76,-49,-135,-20,-94,37,-120,88,-100,62,-21,-61,0)
    pen(ink,14,-93,-81,43,-153,74,-6)
    for(let i=0;i<9;i++)oval(rand()*99-63,-rand()*317-94,2,4,gold)
   }
  })
 }
 function town(day,fire=false){
  sky(day,fire)
  poly(day?'#cf8340':fire?deep:'#6588a1',0,780,560,565,912,569,1440,716,1440,900,0,900)
  for(let i=0;i<22;i++)pen(day?'#f9bd57':'#deccb388',4,572,578,40+i*42,890)
  for(let j=0;j<8;j++)house(117+175*j,530+38*Math.cos(j*2),.49+rand()*.21,!day&&j===5,fire)
  for(let j=0;j<5;j++)house(275+239*j,633+36*Math.cos(j*2),.84+rand()*.2,!day&&j===3,fire)
  at(417,421,1,()=>{
   poly(fire?'#422338':'#f1d292',-77,206,-44,-72,44,-72,77,206)
   if(!fire)poly(deep,-76,-68,0,-162,74,-68)
   rect(-17,104,34,103,ink)
   for(let j=fire?2:0;j<4;j++)at(0,0,1,()=>{
    rect(-6,-214,12,220,ink)
    rect(4,-208,46,146,vermilion)
    for(let i=0;i<7;i++)rect(3,-207+i*21,43,3,'#e8924f')
   },j*Math.PI/2+.59+(day?.71*clock:0))
   oval(0,0,25,25,deep);oval(0,0,14,14,gold)
  })
  poly(fire?'#a86757':'#efd398',610,895,714,548,760,564,943,895)
  // El umbral separa los dos planos de profundidad. Tras cruzarlo, la
  // empalizada y los postes vuelven a ocultar a quien ya está dentro.
  function traffic(inside){
   for(let i=0;i<4;i++){
    const r=(clock*.141+i*.25)%1,enter=i%2===0
    const u=enter?r:1-r,far=u>.5
    if(far!==inside)continue
    const y=963-336*u
    const x=far?760+(enter?-1:1)*(54+750*(u-.5)):760+(enter?-1:1)*(54+65*(.5-u))
    c.save()
    c.globalAlpha=Math.min(1,12*r,12*(1-r))
    folk(x,y,1.27-.68*u,i)
    c.restore()
   }
  }
  if(day){
   for(let j=0;j<4;j++)folk(214+j*304+78*Math.sin(.84*clock+j),644+23*Math.sin(j),.58,j)
   traffic(true)
  }
  for(let i=0;i<32;i++){
   if(i>12&&i<19)continue
   const x=i*47,y=687-37*rand()+(fire?130*rand():0)
   poly(i%2?deep:'#572e31',x,y,x+22,y-41,x+42,y,x+42,819,x,819)
   pen('#b77144',3,x+9,y,x+7,805)
  }
  for(const x of [602,889])rect(x,562,38,259,ink)
  if(!fire){
   rect(573,541,382,32,deep)
   poly('#a13c30',556,543,601,488,903,488,963,543)
   if(!day)for(let i=0;i<9;i++)rect(639+28*i,573,26,227,'#703533')
   at(760,549,.56,crown)
  }else for(let i=0;i<33;i++)oval(165+rand()*1180,575-rand()*551,34+rand()*39,124,'#3b203459',.48)
  if(day)traffic(false)
  for(const x of [69,1332])pine(x,831,2.16,ink)
 }
 function lamp(){
  pen(ink,12,-52,-78,-21,-118,16,-118,49,-77)
  rect(-53,-77,106,133,ink);rect(-39,-62,78,101,gold)
  path('M-12,34 Q-36,-1 2,-41 Q35,6 12,34Z','#fff7c7')
  rect(-62,44,124,19,ink);glow(0,0,220,'#ffc04bc9')
 }
 function door(){
  for(let j=0;j<10;j++){
   const x=643+j*87
   rect(x,0,86,900,j%2?'#704132':'#5f322c')
   for(let i=0;i<14;i++){
    const xx=x+rand()*86,y=rand()*900
    pen('#28192a88',1+rand()*3,xx,y,xx-4,y-64,xx+2,y-86)
   }
  }
  for(const y of [228,626]){
   rect(641,y,800,66,ink)
   for(let j=0;j<9;j++)oval(681+j*87,y+32,11,11,'#c88b42')
  }
  rect(639,0,24,900,'#1a1429')
 }
 function folk(x,y,s,index){
  const beat=clock*5.6+index*1.4
  oval(x,y,31*s,6*s,'#40203450')
  at(x,y-14*s*Math.abs(Math.sin(beat)),s,()=>{
   const coat=['#ce493a','#174760','#458567','#a74464'][index%4]
   for(const i of [-1,1])oval(i*11,-5,10,7,ink)
   path('M-26,-10 L-17,-58 Q0,-72 17,-58 L26,-10Z',coat)
   pen(gold,5,-20,-33,20,-33)
   oval(0,-72,20,20,'#f2ae6d')
   oval(0,-86,24,9,deep)
   oval(0,-93,15,12,coat)
   for(const i of [-1,1])oval(i*8,-71,2.6,3,ink)
   oval(-25,-38,8,9,'#edaa71')
  },.075*Math.sin(beat))
 }
 function guard(){
  path('M-253,312 L-221,-105 Q-154,-169 11,-117 L99,243Z',deep)
  poly('#366278',-180,-121,10,-116,101,247,-117,280)
  pen(gold,9,-166,-110,-113,-7,8,-106)
  oval(-108,-9,23,23,deep);oval(-108,-9,16,16,gold)
  at(-68,-217,1,()=>{
   oval(0,0,118,128,deep);oval(9,-17,108,106,'#db8952')
   oval(-94,5,27,29,'#ee9e61')
   path('M-98,-22 Q-71,47 48,41 L105,29 Q86,140 1,146 Q-98,118 -98,-22Z','#47283a')
   for(const j of [-1,1]){
    const x=27+46*j
    oval(x,-14,19,21,paper)
    oval(x+8+3*Math.sin(clock),-14,12,18,ink);oval(x+10,-22,4,5,paper)
    pen(deep,10,x-22,-41-5*j,x+17,-44+5*j)
    oval(x,19,22,7,'#cd6144')
    oval(31+23*j,46,29,13,'#311f33',j*.27)
   }
   oval(38,13,20,14,'#f4ad69')
   pen('#ebaf76',4,18,75,42,71,59,75)
   path('M-131,-62 Q-138,-216 -18,-217 Q104,-213 117,-63Z','#537793')
   path('M-37,-208 Q-126,-178 -107,-83 L-86,-84 Q-98,-161 -37,-208Z','#92b8c3')
   pen(ink,30,-143,-52,135,-73);pen(gold,7,-135,-52,129,-72)
   oval(24,-66,18,18,gold)
  },.057*Math.sin(clock*1.77))
  pen(ink,34,-153,93,-152,-139)
  pen('#996146',19,-153,93,-152,-139)
  oval(-151,7,32,37,'#df9356')
  at(-91,-41,1,()=>{
   pen(ink,69,0,0,79,119,227,8)
   pen('#478093',49,0,0,79,119,207,22)
   at(253,121,1,lamp,.068*Math.sin(clock*2))
   oval(229,6,39,34,'#e79b5b')
   for(let j=0;j<3;j++)pen('#b6643d',4,227,4+j*8,259,1+j*7)
  },.04*Math.cos(clock*2))
 }
 // Dos poses, un solo par de brazos. En el detalle los puños salen de
 // las mismas mangas, hasta las dos palmas apoyadas sobre los tablones.
 function little(reach=false){
  const shiver=2.3*Math.sin(clock*15),breath=Math.sin(clock*3)
  for(const s of [-1,1]){
   rect(s*48-24,213,46,123,'#b96938')
   oval(s*49+16,326,48,19,'#de965f')
   oval(s*49+34,337,36,10,'#613331')
   for(let j=0;j<3;j++)oval(s*49+30+10*j,326-j*2,7,9,'#efaa6a')
  }
  poly('#72402f',-106,132,88,133,98,274,21,270,-4,214,-18,271,-94,257)
  path('M-83,-25 Q-142,29 -134,186 L114,188 L91,-42Z','#ecd19c')
  path('M-94,-22 L-236,55 L-278,39 L-260,100 L-238,86 L-146,84 L-72,13Z',vermilion)
  at(shiver,-137+4*breath,1,()=>{
   oval(-15,-19,169,166,ink)
   for(const s of [-1,1]){
    c.save();c.scale(s,1)
    path('M73,-138 Q166,-139 151,-233 Q223,-172 163,-109 Q123,-77 73,-138Z','#885698')
    path('M126,-141 Q166,-163 151,-233 Q185,-167 148,-129Z','#edacb0')
    pen('#d48bc1',6,124,-143,151,-113)
    path('M115,39 L189,8 Q185,75 121,66Z','#f3ad79')
    c.restore()
   }
   oval(1,1,147,138,'#e39965')
   oval(9,23,139,115,'#ffc28b')
   path('M-151,34 Q-194,-130 -88,-149 Q-27,-208 38,-154 Q126,-174 156,-57 Q113,-61 78,-96 Q86,-56 99,-43 Q29,-49 3,-95 Q-18,-45 -85,-41 L-74,-78 Q-132,-45 -151,34Z','#28233f')
   path('M-115,-99 Q-52,-172 24,-136 L-9,-126 Q-40,-134 -115,-99Z','#514067')
   const open=1-.96*Math.pow(Math.max(0,Math.cos(1.67*clock)),130)
   for(const s of [-1,1]){
    const x=18+s*62
    oval(x,64,34,12,'#ef896c')
    pen(deep,9,x-26*s,-34-6*breath,x+25*s,-19)
    oval(x,21,34,42*open,paper)
    oval(x+6,17,28,39*open,ink)
    if(open>.53){
     oval(x+8,36,19,13,'#5e5577');oval(x+15,1,10,12,'#fffefa');oval(x,23,5,6,paper)
    }
    oval(x,55,27,6,'#d6fffa')
    oval(x+16*s,69+9*breath,7,16,'#a4e4ee')
   }
   oval(25,61,8,5,'#d67e57')
   oval(25,92,15,7+3*breath+(reach&&clock>407&&clock<418?6*Math.sin(clock*10)**2:0),deep)
  },-.048+.014*breath)
  path('M-142,-43 Q-30,25 121,-30 L117,12 Q-14,73 -146,1Z',vermilion)
  pen('#eb723e',7,-125,-9,-32,14,108,-4)
  for(const s of [-1,1]){
   const x=reach?313+s*47+shiver:s*32+shiver,y=reach?-18+s*36+breath:95+breath*4
   const start=reach?(s===1?-58:79):s*66
   c.lineJoin="round"
   pen('#99553d',61,start,68,x-(reach?48:18*s),y+45,x,y+14)
   pen('#fff1c3',50,start,65,x-(reach?48:18*s),y+42,x-7,y+12)
   c.lineJoin='miter'
   oval(x,y,34,37,'#ee9c66')
   for(let j=0;j<4;j++)oval(x+16*j-23,y-37,8,26+(j===1?7:0),'#f6b578',.09*(j-2))
   oval(x+31*s,y,11,25,'#ec975b',s*.63)
  }
 }
 function printScene(id){
  if(id==='town'||id==='ruin')town(id==='town',id==='ruin')
  if(id==='guard'||id==='father'){
   sky(false)
   if(id==='guard')door()
   else{house(964,644,2,true,false);pine(1246,688,2,ink)}
   at(408,541,1.08,guard)
  }
  if(id==='boy'||id==='hands'){
   sky(false);door()
   if(id==='boy')at(458,485,.99,()=>little())
   else at(359,541,1.29,()=>little(true))
  }
  if(id==='bolt'){
   sky(false);door()
   c.save();c.translate(-143*T.MathUtils.smoothstep(clock,451,453),0)
   rect(761,399,633,72,ink);rect(798,414,531,17,'#b37844')
   for(const x of [804,1164,1281])rect(x,365,49,152,'#271e2b')
   rect(1030,430,26,132,ink);oval(1042,559,34,34,gold)
   poly('#34566c',0,708,646,502,736,712,115,900)
   poly('#ca7850',627,522,808,476,990,457,1064,504,943,599,720,667)
   for(let j=0;j<4;j++)oval(999+j*30,506+j*9,40,22,'#e8a464',.7)
   c.restore()
   glow(639,536,246,'#ffc3319c')
  }
  if(id==='trees'){
   sky(false)
   for(let j=0;j<20;j++){
    const x=rand()*1440,y=360+rand()*307
    pine(x,y,2.1,ink)
    at(x+11*Math.sin(clock+j),y+7*Math.cos(3*clock+j),.5+rand()*.74,()=>{
     path('M-75,279 Q-71,33 -27,0 Q-86,-30 -62,-131 L-25,-73 L19,-70 L54,-127 Q75,-32 36,-7 Q113,101 119,278Z','#121028')
     for(const s of [-1,1])oval(s*15,-42,8,4,'#ffb544',-.45*s)
    })
   }
   at(372,719,.65,lamp,1.96)
  }
  if(id==='manga'){
   rect(0,0,w,h,'#fff8e5')
   stamp('LAS CRÓNICAS DEL HÉROE SAGRADO',720,146,56,ink)
   for(let j=0;j<2;j++){
    c.save();c.translate(57+685*j,192);c.beginPath();c.rect(0,0,631,614);c.clip()
    at(j?-67:16,0,.834,()=>printScene(j?'ruin':'guard'))
    for(let k=-6;k<64;k++)pen('#261e3066',2,k*14,0,k*14+60,614)
    c.restore()
   }
   for(let i=0;i<9;i++)pen(ink,4,1325,226,1218+15*i,348-i*8)
  }
  if(id==='cover'){
   rect(0,0,w,h,'#792936')
   for(let x=0;x<1440;x+=44)for(let y=0;y<900;y+=44)poly('#8d3540',x,y+18,x+18,y,x+36,y+18,x+18,y+36)
   for(const x of [360,1080]){
    at(x,398,2.03,crown)
    stamp('NERAL',x,637,67,paper)
    pen(gold,5,x-166,683,x+166,683)
   }
  }
 }
 const grain=document.createElement('canvas')
 grain.width=360;grain.height=300
 const dots=grain.getContext('2d')
 for(let i=0;i<2050;i++){
  dots.fillStyle=i%2?'#e8ae7217':'#20132216'
  dots.fillRect(rand()*360,rand()*300,rand()*5,1+rand()*2)
 }
 const texture=c.createPattern(grain,'repeat')
 function draw(){
 seed=143
 printScene(page)
 rect(0,0,w,h,texture)
 for(const d of [25,42]){
  c.strokeStyle=d===25?ink:gold;c.lineWidth=d===25?31:4;c.strokeRect(d,d,w-d*2,h-d*2)
 }
 for(const x of [52,w-52])for(const y of [52,h-52])at(x,y,.47,crown)
 for(let x=0;x<72;x+=2)rect(720-x,0,2*x,h,'#20172a05')
 c.strokeStyle=paper;c.lineWidth=18;c.strokeRect(0,0,w,h)
 if(page==='ruin')at(1233,676,1.23,crown)
 if(page==='manga'){
  const frame=c.getImageData(0,0,w,h),data=frame.data
  for(let i=0;i<data.length;i+=4)data[i]=data[i+1]=data[i+2]=Math.min(255,Math.round((data[i]+data[i+1]+data[i+2])/117)*46)
  c.putImageData(frame,0,0)
 }
 }
 draw()
 const map=new T.CanvasTexture(canvas)
 if(!['manga','cover','ruin'].includes(page)){
  let last=-1
  map.userData.tick=t=>{
   const frame=Math.floor(t*10)
   if(frame===last)return
   last=frame;clock=frame/10
   draw();map.needsUpdate=true
  }
  map.generateMipmaps=false
  map.minFilter=T.LinearFilter
 }
 map.colorSpace=T.SRGBColorSpace
 return map
}
