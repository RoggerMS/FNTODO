// Pliegos impresos del cuento de la Corona. Tintas planas, trama de papel y
// un mismo molino de aspas rojas antes y después de la apertura de la puerta.
import * as T from 'three'

export function print(page){
 const canvas=document.createElement('canvas'),w=canvas.width=1440,h=canvas.height=900
 const c=canvas.getContext('2d')
 const gold='#efbe58',ink='#1c2039',paper='#f7e1b1',vermilion='#bf3927',deep='#38243a',snow='#c6e1db'
 let seed=143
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
   },j*Math.PI/2+.59)
   oval(0,0,25,25,deep);oval(0,0,14,14,gold)
  })
  poly(fire?'#a86757':'#efd398',610,895,714,548,760,564,943,895)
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
 function guard(){
  path('M-253,312 L-221,-105 Q-154,-169 11,-117 L99,243Z',deep)
  poly('#366278',-180,-121,10,-116,101,247,-117,280)
  rect(-157,-284,185,169,'#c27644')
  path('M-163,-269 L-45,-332 L31,-264 L64,-208 L33,-195 L21,-136 L-58,-94 L-165,-175Z','#ce8757')
  path('M-163,-257 L-68,-194 L24,-176 L-6,-91 L-97,-62 L-171,-178Z',deep)
  oval(-20,-233,11,8,ink);pen(deep,9,-53,-248,-13,-261)
  path('M-193,-275 Q-182,-442 -65,-435 Q39,-425 45,-273Z','#566a7b')
  pen(ink,27,-211,-258,70,-293);pen(gold,6,-193,-263,57,-297)
  pen(deep,73,-116,-56,-32,84,128,-42)
  oval(134,-37,39,34,'#d79157')
  at(162,80,1,lamp)
 }
 function little(){
  for(const s of [-1,1]){
   rect(s*48-24,213,46,123,'#b96938')
   oval(s*49+16,326,48,19,'#bd7845')
   oval(s*49+34,337,36,10,'#613331')
  }
  poly('#72402f',-106,132,88,133,98,274,21,270,-4,214,-18,271,-94,257)
  path('M-83,-25 Q-142,29 -134,186 L114,188 L91,-42Z','#ecd19c')
  path('M-94,-22 L-236,55 L-278,39 L-260,100 L-238,86 L-146,84 L-72,13Z',vermilion)
  oval(-22,-130,152,157,ink);oval(-2,-119,132,126,'#bb7346')
  for(let i=0;i<9;i++){
   const x=-161+31*i
   poly(ink,x,-212,x+8,-301-(i%2)*19,x+61,-263,x+74,-176+(i%3)*13,x+43,-199,x+36,-161)
  }
  path('M-117,-247 Q-241,-306 -159,-448 Q-150,-341 -45,-296Z M54,-271 Q115,-325 116,-445 Q200,-324 119,-226Z','#8257b3')
  pen('#cc91d7',9,-135,-272,-97,-303);pen('#cc91d7',9,108,-308,145,-274)
  for(const s of [-1,1]){
   const x=19+s*62
   oval(x,-105,25,37,paper)
   oval(x+9,-103,16,33,ink);oval(x+15,-118,5,7,paper)
   pen(deep,12,x-34*s,-131,x+35*s,-161)
  }
  oval(44,-41,18,11,deep)
  path('M-57,-87 Q-89,-31 -55,-33 Q-39,-38 -57,-87Z','#bdede9')
  path('M-124,-49 Q-24,30 107,-20 L109,26 Q-14,80 -139,3Z',vermilion)
  for(const s of [-1,1]){
   const x=154+s*52,y=s===1?10:-49
   pen('#9d643f',58,53*s,64,x-28,y+61,x+8,y)
   pen('#fff1bf',45,53*s,58,x-24,y+54)
   oval(x+13,y-8,28,34,'#d99158')
   for(let j=0;j<4;j++)oval(x+2+j*10,y-39,6,29-j*3,'#dc955f',.16)
   pen('#fff4cc',3,x+1,y-48,x+5,y-60)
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
   if(id==='boy')at(458,485,.99,little)
   else{
    at(293,558,1.36,little)
    // Ambas manos se leen en contraluz, a la altura del cerrojo.
    for(let i=0;i<2;i++){
     const x=693+185*i,y=494+79*i
     pen('#9e6137',82,379+64*i,627+25*i,x-38,y+86,x,y+37)
     pen('#fee1a6',62,384+64*i,619+25*i,x-39,y+83)
     oval(x,y,55,63,'#cf7746')
     for(let j=0;j<4;j++){
      oval(x+24*j-35,y-63,13,48+(j===1?14:0),'#e69361',.09*(j-2))
      oval(x+27*j-39,y-95,6,9,'#f7b380')
     }
     oval(x+49,y-5,16,38,'#e69361',.69)
    }
   }
  }
  if(id==='bolt'){
   sky(false);door()
   rect(761,399,633,72,ink);rect(798,414,531,17,'#b37844')
   for(const x of [804,1164,1281])rect(x,365,49,152,'#271e2b')
   rect(1030,430,26,132,ink);oval(1042,559,34,34,gold)
   poly('#34566c',0,708,646,502,736,712,115,900)
   poly('#ca7850',627,522,808,476,990,457,1064,504,943,599,720,667)
   for(let j=0;j<4;j++)oval(999+j*30,506+j*9,40,22,'#e8a464',.7)
   glow(639,536,246,'#ffc3319c')
  }
  if(id==='trees'){
   sky(false)
   for(let j=0;j<20;j++){
    const x=rand()*1440,y=360+rand()*307
    pine(x,y,2.1,ink)
    at(x,y,.5+rand()*.74,()=>{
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
 printScene(page)
 for(let i=0;i<24500;i++)rect(rand()*w,rand()*h,rand()*5,1+rand()*2,i%2?'#e8ae7217':'#20132216')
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
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 return map
}
