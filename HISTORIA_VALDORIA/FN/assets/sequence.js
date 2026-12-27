import * as T from 'three'
import {market,V,put,line,at,grip,PI,sin,cos} from './market.js'
import {voices,marks} from './cues.js'
const mix=T.MathUtils.lerp,abs=Math.abs,clamp=T.MathUtils.clamp
const path=(a,b,k)=>a.clone().lerp(b,k)
function pos(a,v){a.position.copy(v);return a}
function walk(a,k){return Math.atan2(sin(a),cos(a))*k}
export function stage(world){
 const m=market(world),{teo:B,milo:M}=m
 const H=document.getElementById('frame')
 function direct(t,A,f,camera,prop){
  const I=(a,b)=>a<=t&&t<b,L=(a,b)=>clamp((t-a)/(b-a),0,1),E=(a,b)=>T.MathUtils.smoothstep(t,a,b),W=(a,b,d=.35)=>E(a,a+d)-E(b-d,b)
  const voice=voices.find(([a,b])=>I(a,b)),sp=voice?.[3],k=marks.findLastIndex(x=>x<=t)+1
  f.shot=k;f.line=voice
  const damp=sin(1.5*t)
  const mood=(...list)=>{let o='neutral';for(let i=0;i<list.length;i+=2)if(t>=list[i])o=list[i+1];return o}
  function actor(a,n,x,z,yaw,s={},y=0){
    const {pace,phase,...state}=s
    put(a.root,x,y,z);a.root.rotation.y=yaw
    const local=phase??(pace!=null?pace/(s.pose==='slow'?.68:1.12)/Math.max(.1,a.root.scale.y):t+a.root.id%7)
    a.update(local,{hood:false,wind:1.28+.43*damp,headYaw:.067*sin(t*1.9+x),headPitch:.047*sin(t*2.1+z),...state,talk:sp===n})
    if(a.shadow)put(a.shadow,x,.014,z)
  }
  function extra(a,on,...args){
    a.root.visible=a.shadow.visible=!!on
    if(on)actor(a,...args);else put(a.root,0,0,0)
  }
  const cart=m.cart
  cart.visible=I(20,49)
  for(const w of m.wheels)w.rotation.z=-cart.position.x/.55
  for(const l of m.legs)l.rotation.z=.45*sin(t*5.15)*l.userData.phase
  m.horse.visible=cart.visible; m.horse.position.copy(cart.position);m.horse.position.y=.026*sin(t*10.3)
  extra(m.bram,cart.visible,'Bram',cart.position.x+.22,-17.23,1.37,{pose:'sit',headYaw:.68*W(29,36),armL:1.2,armR:1.2},1.67)
  m.bram.shadow.visible=false
  m.drip0.visible=I(5.94,6.49);put(m.drip0,.04,3.7-3.15*L(5.94,6.49)**2,.36)
  m.sheet.rotation.x=.14*sin(t*3.3)
  m.leaves.forEach((g,j)=>{put(g,.36+1.3*sin(t*.91+j*2),.082+.064*sin(t*4+j),2.2+j*2+t*1.26);g.rotation.y=3*t})
  m.light.intensity=0
  const seat=W(249.4,333,1.35)
  const distance=1.43*E(57.4,60.16)+1.42*E(60.16,63.6)+1.45*E(72.9,76)+1.5*E(78.2,81.6)
  const pull=E(30.55,31.36),wipe=W(41,44),sitY=seat*.315
  let x=-distance,z=-15.53-.19*E(30,30.5)+1.16*pull+.58*E(61,66)
  let yaw=PI-.68*pull+1.25*E(53,58)+1*E(58,60)+1.714*E(79,82)
  let bx=-1.06-distance+.32*W(29.9,37,.51),bz=-15.12+.86*pull+.27*E(61,66),byaw=1.93+.43*pull-3.93*E(57,60)+1.57*E(79,82)
  const hand=W(30.12,36.4,.4)
  yaw+=.73*pull*hand
  bz=mix(bz,z+.045,hand)
  bx-=.14*hand
  let a={hood:true,emotion:mood(30,'scared',34,'surprised',37,'worried',42,'happy',46,'confused',51,'shy',56,'happy',62,'neutral',68,'surprised',74,'shy',81,'confused',92,'surprised',99,'determined',104,'happy',110,'shy',115,'surprised',124,'confused',134,'surprised',141,'determined',154,'surprised',160,'happy',171.2,'worried',174,'shy',178,'sad',182,'determined',192,'happy',198,'surprised',202,'determined',206,'scared',216,'determined',223,'happy',236,'surprised',239,'neutral',244,'shy',247,'happy',255.3,'sad',263,'surprised',269,'happy',276,'surprised',277.3,'happy',285,'neutral',291,'worried',305,'shy',314,'surprised',320,'confused',325,'worried',331,'determined',342,'confused')}
  const b={emotion:mood(29,'worried',38,'confused',43,'happy',52,'neutral',57,'happy',70,'confused',76,'happy',90,'neutral',108,'happy',120,'neutral',143,'worried',150,'confused',171.4,'surprised',174,'happy',196,'neutral',208,'confused',212,'determined',223,'happy',236,'neutral',242,'surprised',247,'happy',257,'worried',265,'happy',271,'neutral',277,'happy',289,'neutral',300,'shy',310,'happy',316,'confused',327,'happy')}
  if(t<30){
   if(I(4.6,8.7))f.s.emotion=t<6.9?'tired':'confused'
   f.s.talk=sp==='Viajero';f.s.wind=1.4
   f.s.headPitch=(f.s.headPitch||0)+W(18,24)*.33
   f.s.headYaw=(f.s.headYaw||0)-W(18,24)*.47
   f.s.curl=I(15.8,20.4)?.12:undefined
   A.update(f.local,f.s)
   bx=-3.94+3.2*L(26.6,30);bz=-13.94-1.18*L(26.6,30)
   b.pose='walk';b.pace=3.11*L(26.6,30)
   if(t>=15.28)prop.root.position.copy(grip(A))
   m.light.position.copy(prop.root.position);m.light.intensity=I(14,24)?.22+1.9*W(15.28,17)+.56*W(19.52,20.9):0
  }else if(t<85){
   a.rh=[-.214,.968-.28*E(46,49),.358-.164*E(46,49),1-E(49.45,50.15)]
   a.lh=[.41,.86,-.044,W(30,36.5)+W(46,51)]
   a.headPitch=.4*W(36.89,38.93)+.35*W(45,52)+.03*damp
   a.headYaw=1.01*W(32,56)+.64*W(61,67)-.85*W(68,74)+.73*W(74,78)+.61*W(55.8,56.6)-.66*W(56.6,57.5)
   a.lean=-.23*W(30.4,32)+.113*W(45,52)
   b.rh=[-.27,.97,.36,hand];if(t>40)b.rh=[-.162,1.21,.377,wipe+W(81,84)]
   b.headPitch=.41*W(42,44.7);b.headYaw=-.34*W(33,39)+.4*W(39,45)+.37*W(46,54)-.75*W(61,78)
   if(I(57.4,63.6)||I(72.9,76)||I(78.2,81.6)){
     for(const r of [a,b])Object.assign(r,{pose:'slow',pace:distance,move:Math.max(W(57.4,63.6),W(72.9,76),W(78.2,81.6))})
   }
   if(I(30,32)){a.pose='back';a.phase=1.28*pull;a.move=W(30,32)}
  }
  if(I(82,230)){
   const r=E(114,117),u=E(161,166),h=E(182,185),j=E(187,190)
   x=-5.8-.84*r+.7*u+.45*h-.58*j
   z=-13.98-.57*r+.45*u+.14*j-.32*W(142,148,1.5)
   bx=-6.86-.9*r+.72*u+.05*E(210,213)+.02*E(215,217)
   bz=-13.99-.45*r+.54*u
   yaw=.6*W(84,114,1.2)-2.63*r+2.63*u+.98*W(166,188,2)-.46*E(206,210)
   byaw=-2.49*r+2.49*u+1.27*W(163,207,3)+.38*E(208,212)
   a.headYaw=.12*damp+.59*W(85,106)-.68*W(129,135)-.71*W(207,216)
   a.headPitch=.07*damp-.59*W(123,159,2)+.43*W(172,181,1)-.59*W(205,224,1.4)
   b.headYaw=.1*damp-.58*W(127,160)+.24*W(174,184)
   b.headPitch=-.38*W(138,157)+.58*W(171,175)-.55*W(208,224)
   if(I(158,188)){
    yaw=PI+.21-.93*E(176,181)
    byaw=2.38
    a.headYaw=.15*damp-.42*W(179,187)
    b.headYaw=-.19
   }
   if(I(188,230)){
    yaw=.91+1.38*E(197,199)+1.65*E(215,217)
    a.headYaw=.16*damp-.18*W(198,206)
    byaw=1.88-.09*E(215,217)
   }
   a.rh=[-.16,.996,.408,W(85,91)+W(99,111)]
   if(I(99,106))a.curl=.18
   b.rh=[-.18,1.2,.348,W(85,92)+W(108,114)]
   if(I(142,148)){a.rh=[-.237,1.222,.43,W(142,148)];a.lh=[.232,1.222,.43,W(142,148)];b.lh=[.36,.89,.372,W(143,147)]}
   if(I(175,182))a.rh=[-.18,.745,.214,W(175,182)]
   if(I(195,229)){
    const tension=W(197,226,1.2)
    a.lean=.084+.13*tension*sin(t*2)
    a.rh=[-.11,1.02+.13*tension,.33,W(195,229)]
    a.lh=[.127,.91+.14*tension,.32,W(195.37,229)]
    a.curl=.9
    if(I(213,214.3)){b.pose='jump';b.phase=t-213}
    b.rh=[-.12,1.30-.37*E(222,224),.31,W(212.6,214.7)+W(217.2,229)]
    b.lh=[.12,1.30-.37*E(222,224),.31,W(212.6,214.7)+W(217.2,229)]
    b.lean=.36*W(225,227.3,.83)
   }
   for(const r of [[114,117],[142,143.5],[146.5,148],[161,166],[182,185],[187,190]])if(I(...r)){a.pose='slow';a.pace=.63*L(...r);a.move=W(...r)}
  }
  const finalwalk=t>=332,far=t>=337
  if(t>=230){
   const sit=E(246.2,249.9)
   const meet=W(239,248,2)
   x=-5.01-3.03*sit-.38*meet; z=-13.96+.41*sit
   bx=-6.37-2.65*sit+.11*meet-.66*W(236,244,1.5);bz=z-.18*W(236,244)
   yaw=1.62+2.88*E(234,242)-1.36*sit+.44*seat
   byaw=1.4+1.74*sit-.45*seat
   a.seated=b.seated=seat
   const bread=W(233,289,1),off=E(241,245),hold=1-E(245,246)
   a.headYaw=.63*seat-.6*W(256,262)+.15*damp
   b.headYaw=-.59*seat+.1*damp
   a.headPitch=.33*W(233,239)+.41*W(252,264)+.49*W(314,330)+.054*damp
   b.headPitch=.36*W(316,327)+.059*damp
   a.rh=[-.18,.96-.44*seat+.29*(W(234,237)+W(254,256)+W(272,274)+W(281,283)),.338,bread]
   a.lh=[.12,.96-.04*off,.31+.105*off,W(233,246)]
   b.rh=[.05-.40*seat,.93-.41*seat+.28*(W(251,254)+W(276,278)),.37-.19*seat,W(243,289)]
   b.lh=[.18,.67,.31,W(259,262)]
   if(I(259,310)){a.lh=[.157,.408+.18*W(262,268),.31,W(259,310)];b.rh=[-.49,.56,.151,W(300,306)];bx+=.122*W(299,306)}
   if(I(314,332)){a.rh=[-.18,.62,.263,W(314,332)];a.lh=[.111,.629,.235,W(319,332)];b.lean=.18*W(317,326);b.armL=1.87*W(328,331)}
   if(I(246.45,249.88)){
    a.pose=b.pose='walk';a.pace=b.pace=3.02*sit;a.move=b.move=W(246.45,249.88)
    yaw=-1.57-1.57*E(249,249.88);byaw=yaw
   }
   if(finalwalk){
    const d=t-332
    if(far){
     const v=t-337,step=Math.max(0,v-1.05)
     x=-29.51-.78*E(337,339);bx=-30.71-.59*E(337,339)
     z=-13.97-step*1.1;bz=-14-step*1.1-1.18*E(343,348)
     yaw=byaw=-PI/2-PI/2*E(337,339)
     a.headYaw=b.headYaw=.68*sin(v*4)*W(337,339)
     a.pace=step*1.1;b.pace=step*1.1+1.18*E(343,348)
    }else{
     x-=Math.max(0,d-1.3)*1.12;bx-=Math.max(0,d-.75)*1.12
     z-=.64*E(333,334);bz=z-.21
     yaw=byaw=-PI+PI/2*E(332.7,333.68)
     a.pace=Math.max(0,d-1.3)*1.12;b.pace=Math.max(0,d-.75)*1.12
    }
    a.pose=b.pose='walk';a.move=b.move=E(332.8,333.7)
   }
  }
  if(t>=30){
   for(const key of ['skin','hair','cape','tunic'])a[key]=f.s[key]
   actor(A,'Viajero',x,z,yaw,a,sitY);f.s=a;f.local=t;f.p.copy(A.root.position);f.yaw=yaw
   prop.root.visible=t<49.5||I(321,330.8)
   if(prop.root.visible)pos(prop.root,grip(A))
   m.light.position.copy(grip(A));m.light.intensity=.43*(W(314,314.54,.19)+W(314.54,315.13,.19)+W(321,330.8))
  }
  if(I(143.05,147.34)){
   const on=W(143.05,147.34,.38)
   bx+=.083*on
   bz-=.31*on
   const v=grip(A,true).sub(V(bx,0,bz)).applyAxisAngle(V(0,1,0),-byaw).divideScalar(.97)
   b.rh=[v.x,v.y-.08,v.z-.06,on]
   b.lh=undefined
  }
  if(hand>0){
   const v=grip(A,true).sub(V(bx,0,bz)).applyAxisAngle(V(0,1,0),-byaw).divideScalar(.97)
   b.rh=[v.x,v.y-.02,v.z-.064,hand]
  }
  extra(B,t>=25.1,'Teo',bx,bz,byaw,b,sitY+.39*W(215,225,1.27))
  m.mud.visible=I(31.97,87);m.mud.scale.setScalar(1-.87*E(42,43.6));m.drip.visible=I(32,42);m.drip.position.y=-.069-.128*E(36,41.4)
  m.towel.visible=I(81,95)||I(107,115)
  for(const [j,g] of m.drops.entries()){
    const u=L(31.52,32.52);g.visible=I(31.52,32.00)
    put(g,-.91*u+.36*sin(43*j)*u,.1+1.44*sin(u*2.5)+.28*sin(j*32)*u,-16.19+2.16*u)
  }
  // Reparto del mercado y tráfico
  const jolt=W(186,230,2)
  extra(M,I(23,332),'Milo',-3.19-.18*jolt,-13.14-.57*jolt,-2.22,{emotion:mood(88,'confused',95,'neutral',109,'suspicious',115,'neutral',185,'confused',191,'determined',226,'happy'),headYaw:.16*damp,armR:1.78*(W(92,99)+W(102,114)+W(190,198)+W(224,236)),armL:1.34*W(187,197)})
  const travel=E(63,73),returning=E(75,87)
  for(const [j,v] of [m.mom,m.kid].entries()){
   const u=travel,r=returning
   extra(v,I(62,329),'-',-6.55+5.34*u-8.84*r+.79*j-.48*W(290,315,3),-15.25+.47*j-.16*u+1.91*r-1.36*W(291,312,3),1.57-3.14*r+4.8*E(88,92)-2.95*W(291,312,3),{pose:I(63,73)||I(75,87)?'slow':'idle',pace:5.34*u+8.84*r,emotion:'happy',armL:j?1.95*W(206,212)+1.42*W(225,227):0,headYaw:.37*sin(t)})
   v.ears.forEach((ear,i)=>ear.rotation.z=(i?-.29:.29)+(i?.92*W(67,74):.1*sin(3*t)))
  }
  for(let j=0;j<2;j++)extra(m.porters[j],I(49,83),'-',-19+1.08*(t-49)+j*2.24,-17.71,1.57,{pose:'walk',armR:2.69})
  m.plank.visible=I(49,83);put(m.plank,-17.88+1.08*(t-49),1.14,-17.38)
  extra(m.elf,I(112,128),'-',-13+1.14*(t-112),-16.44,PI/2,{pose:'walk',armL:1.15,armR:1.42})
  m.man.root.scale.setScalar(1)
  extra(m.man,I(113,119.4),'-',-11.4+2.8*E(115,119),-16.91-.56*E(118,119.4),1.57,{pose:'walk',pace:2.8*E(115,119)})
  extra(m.lady,I(77,113)||I(170,188),'-',t<114?-1.54-1.63*E(77,86)+6*E(100,112):-15+1.13*(t-170),t<114?-14.6:-15.76,t<114?1.4*E(100,104):1.57,{pose:I(86,100)?'idle':'walk',armR:1.2})
  extra(m.herald,I(286,318),'-',-11.58-5*(1-E(286,291))-6*E(296,308),-13.56,1.3-2.85*E(296,298),{pose:I(291,296)?'idle':'walk',armR:1.58*W(291,294)})
  m.notice.position.y=1.84;m.notice.visible=t>=291;m.notice.scale.y=.1+.9*E(291,293)
  const port=W(116.6,120.3,.7)+.49*W(120.78,124.33,.5)
  m.portal.visible=port>0;m.portal.scale.setScalar(port);m.stars.rotation.z=t*2.8
  m.portal.position.y=t>120.5?.68:1.19;m.man.root.scale.setScalar(1-E(118.85,119.4))
  const grab=W(121,124.3,1.37)
  put(m.glove,-8.61+.09*grab,.72-.42*grab,-17.29+.28*grab);m.glove.rotation.z=-1.1*grab;m.glove.scale.setScalar(grab)
  m.cap.visible=I(113,124.28)
  put(m.cap,-11.4+2.8*E(115,119)+.46*W(117,124,.95),2.016-1.91*E(117.76,119.64)+.62*E(122.39,124),-16.91-.54*E(122.39,124))
  m.cap.scale.setScalar(1-E(123.48,124.23))
  const sway=sin(t*2.92)
  extra(m.roofer,I(23,338),'-',-8.67+.26*sway,-28.51,.32,{pose:'sit',armL:2.77,headPitch:.4},7.06+.07*damp)
  m.roofer.shadow.visible=false
  put(m.bucket,-9.19+.23*sway,7.12,-28.34);m.bucket.rotation.z=.36*sway
  line(m.safety,V(-8.67,10.12,-28.6),V(-8.67+.26*sway,7.26,-28.48))
  m.paint.visible=I(154.55,158.1)
  put(m.paint,-9.07+.22*E(154.55,156),7-1.83*E(154.55,156),-28.32+.65*E(154.55,156))
  const lift=W(102,114.8,2.48)
  put(m.apple,-4.53+.39*sin((t-106)*2.8)*W(106,113),1.11+.59*lift,-13.49)
  m.appleMagic.visible=lift>0;pos(m.appleMagic,m.apple.position);m.appleMagic.rotation.y=t*3
  m.bag.visible=t<100
  m.pears.forEach((g,i)=>{
   const u=E(92.6+i,96+i);g.visible=t<100;put(g,-4.38+.21*i+(.66-.21*i)*u,1.1+.74*sin(PI*u)+.12*u,-13.15-.26*u)
  })
  const caught=path(grip(B),grip(B,true),.5)
  m.stool.visible=I(189,229)
  const squeeze=W(217.7,225,1.45)
  m.flap.rotation.x=.059*sin(3*t)-.85*squeeze
  const cord=path(V(-5.77,1.38,-13.53),at(A.left.hand,0,0,-.08),I(217,226)?squeeze:0)
  pos(m.cord,cord);line(m.loop,V(-5.75,2.32,-13.48),cord)
  const fist=path(grip(A),grip(A,true),.5)
  const knot=path(m.peg,fist,W(196.3,227))
  line(m.rope,m.peg,knot)
  for(const [i,g] of m.blue.entries()){
   const fall=i===11&&I(205,229.01)
   const start=V(-5.38+.258*(i%4),1.35+.26*Math.floor(i/4)+.034*sin(3*t+i),-13.26-.204*(i%2))
   const aim=fall?path(path(start,V(-5.2,2.31,-13.46),E(205,213)),V(-6.58,2.17,-13.91),E(217,222)):start
   if(fall)aim.lerp(caught,E(221,222.52)*(1-E(227.5,229))).lerp(start,E(227.5,229))
   pos(g,aim);m.ties[i].visible=!fall;line(m.ties[i],knot,aim)
  }
  const receive=grip(A),gift=grip(A,true),other=grip(B)
  const tray=V(-4,1.09,-13.52)
  const bun=path(tray,receive,E(231.4,233.65))
  const small=W(241,290),bite=1-.27*E(254,258)-.28*E(271,275)-.45*E(285,289)
  pos(m.bread,bun);m.bread.visible=I(230,289);m.bread.scale.setScalar((1-small*.32)*bite)
  m.half.visible=I(242,289);pos(m.half,path(path(bun,gift,E(242,243.76)),other,E(244.55,245.2)))
  m.half.scale.setScalar(.81*(1-.46*E(252,255)-.54*E(284,289)))
  m.flask.visible=I(258.9,309.6)
  pos(m.flask,path(grip(B,true),gift,W(259,309,1.74)))
  m.flask.rotation.y=.1*damp
  m.seat1.visible=m.seat2.visible=t>=158
  if(t>=337){
   extra(m.lady,true,'-',-34.2,-28.3,2.85,{pose:'wave'})
   extra(m.herald,true,'-',-28.4,-29,-2.8,{pose:'look'})
   extra(m.elf,true,'-',-33.2,-28.8,3.02,{pose:'idle'})
   for(let i=0;i<2;i++)extra(m.porters[i],true,'-',-28+i*.84,-26.3+i*.71,-2.25,{pose:'idle'})
  }
  // Composición de cada tramo de la cámara
  if(t<30)return
  const eye=at(A.head),te=at(B.head),mid=path(eye,te,.5),eyeM=at(M.head)
  const u=E(marks[k-1],marks[k]||350)
  function cam(x,y,z,v,fov=44){
   camera.position.set(x,y,z);camera.lookAt(v);camera.fov=fov;camera.updateProjectionMatrix()
   f.eye=camera.position.clone();f.aim=v;f.fov=fov
  }
  function shot(p,v,z){cam(...p.toArray(),v,z)}
  function pair(dist=2.65,y=.08,off=.12,fov=42){
   shot(mid.clone().add(V(off,y,-dist)),mid.clone().add(V(0,-.18,0)),fov)
  }
  function close(p,offset,dist=1.33,fov=39){
   shot(p.clone().add(V(offset,.034,-dist)),p.clone().add(V(0,-.045,0)),fov)
  }
  function own(target,angle=62){
   f.s.first=true;A.head.visible=false
   const P=at(A.eyes,0,.03,.115)
   shot(P,target,angle)
  }
  switch(k){
   case 9:cam(1.48,.57,-13.54,V(-.17,.467,-15.93),46);break
   case 10:close(te,.33,1.41);break
   case 11:pair(2.42+u*.42,.11,.07-.16*u,45);break
   case 12:close(te,.36,1.41,40);break
   case 13:shot(eye.clone().add(V(-1,.01,-1)),path(receive,at(A.spine,0,.242,.17),E(47,50)),41);break
   case 14:pair(2.54,.13,.63-u*1.24,46);break
   case 15:{
    const e=W(66,72,2)
    shot(mid.clone().add(V(-1.9+1.95*E(60,68),.41,-2.57-e*1.29)),path(mid.clone().add(V(0,-.21,0)),at(m.mom.head,0,.28,0),.62*e),49);break}
   case 16:cam(-5.1+.57*u,1.68,-15.43,V(-4.72,1.52,-13.43),43);break
   case 17:cam(-4.46+.41*u,1.88,-15.44,V(-3.78,1.44,-13.36),43);break
   case 18:cam(-5.52,1.73,-15.18,path(V(-4.8,1.28,-13.57),m.apple.position,.86),40);break
   case 19:cam(-5.52+1.34*E(106,110),1.73,-15.18-1.58*E(106,110),V(-4.69,1.39,-13.57),44);break
   case 20:cam(-8.6+.43*u,1.47,-15.02,V(-9.17+.51*u,1.15,-17.28),55);break
   case 21:own(path(V(-8.46,.41,-17.19),V(-8.67,9.32,-30),E(123.45,126.78)),63-17*u);break
   case 22:pair(2.98,.34,-.29+u*.58,44);break
   case 23:cam(-8.51,1.72,-15.6,V(-8.66,9.78,-30),34);break
   case 24:cam(-6.31,1.47,-17.59,V(-7.09,1.21,-14.89),42);break
   case 25:if(t<154.55)cam(-8.57,2.08+u*3,-18.12-u*3.6,V(-8.72,8.36-u,-28.7),40-17*E(148,151))
     else cam(-8.54,6.05,-25.25,V(-8.9,6.68-1.57*E(154.45,156.5),-28),36);break
   case 26:close(eye,.16,1.56-.16*u,38);break
   case 27:cam(-5.65-.61*u,1.55,-15.68,eye,41);break
   case 28:pair(2.62,.06-.44*W(171.45,173.7),.24,45);break
   case 29:if(t<181)shot(eye.clone().add(V(1,.02,-.89)),at(A.spine,0,.236,.21),39);else cam(-5.25,1.61,-16.38,V(-4.29,1.31,-13.66),46);break
   case 30:cam(-4.32,1.75,-15.72,V(-3.6-.77*u,1.5-.27*u,-13.4),45);break
   case 31:cam(-5.17,.78,-16.78,eye.clone().add(V(0,-.55-.65*W(199,201,.92),0)),49);break
   case 32:cam(-5.45,1.48,-17.19,V(-5.86-.31*u,1.26,-13.61),47);break
   case 33:cam(-6.37,1.38,-17.25,V(-6.19,1.22+.37*u,-13.64),49);break
   case 34:cam(-6.53-1.2*u,1.92,-15.86-1.62*u,path(caught,V(-7.34,1.24,-13.81),E(223,226)),47);break
   case 35:cam(-4.02,1.73,-15.72,V(-4.07-.56*u,1.29,-13.7),44);break
   case 36:pair(2.52,.12,.52,43);break
   case 37:if(t<246)cam(-5.93,1.35,-15.68,path(bun,m.half.position,.47),43);else pair(2.34,.08,.13,42);break
   case 38:if(t<254.22)own(bun,61);else close(eye,-.49,1.39);break
   case 39:if(t<263.78)shot(m.flask.position.clone().add(V(.06,.11,-.63)),m.flask.position,35);else close(eye,-.43,1.51);break
   case 40:close(te,.59,1.56,42);break
   case 41:pair(2.5-u*.2,.06,-.18);break
   case 42:cam(-10.73-u*.48,1.83,-15.94,path(at(m.kid.head),m.notice.position,E(291,293.1)),41);break
   case 43:close(te,.49,1.45,39);break
   case 44:pair(2.19,.084,-.05,43);break
   case 45:shot(eye.clone().add(V(-.11,.008,-1.14)),at(A.spine,0,.217,.211),42);break
   case 46:pair(2.21,.123,-.49+.43*u);break
   case 47:shot(mid.clone().add(V(.16+2.45*u,.23+.26*u,-2.35+1.59*u)),mid.clone().add(V(0,-.18,0)),52);break
   case 48:case 49:shot(mid.clone().add(V(1.38*(1-E(337,343)),.57,3.67)),mid.clone().add(V(0,-.34,0)),49);break
  }
 }
 return {m,direct}
}
