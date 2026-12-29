// Cámara en metros de mundo. Cortes locales, incluidos los insertos sin voz.
import {V,at,PI,sin,cos} from './market.js'
export function bridgeCamera({n,t,A,B,D,m,kit,bridge:{bath,show},theatre,f,shot,cam,own,path,L}){
 const a=at(A.head),b=at(B.head),d=at(D.head),hero=at(show.daro.a.head)
 const kid=at(theatre.kid.head),mother=at(theatre.spectators[2].head),child=at(theatre.spectators[3].head)
 const close=(p,x,y,z,angle=43,dy=-.054)=>shot(p.clone().add(V(x,y,z)),p.clone().add(V(0,dy,0)),angle)
 const face=(person,len=1.44,dx=.11,dy=.06,fov=42)=>{
  const target=at(person.head,0,-.053,0)
  const pos=at(person.root,dx,0,len);pos.y=target.y+dy
  shot(pos,target,fov)
 }
 const both=(p,q,x,y,z,angle=45)=>close(path(p,q,.5),x,y,z,angle,-.108)
 const bathShot=(x,y,z,X,Y,Z,angle=51)=>cam(x-25,y,z-33.28,V(X-25,Y,Z-33.28),angle)
 const mirror=(d=.44,dy=1.404,F=69)=>{
  f.mirror=true
  // Apuntar al reflejo a través del espejo. El ojo ligeramente a la
  // derecha separa la silueta de la diadema en la repisa y los ojos.
  const x=.408,y=1.578,depth=.83
  bathShot(x,y,d,(x*depth+.136*d)/(depth+d),(y*depth+dy*d)/(depth+d),0,F*.876)
 }
 const latch=()=>close(at(bath.latch),.643,-.151,-.186,47,.009)
 const low=()=>bathShot(.48,.19,1.71,-.384,.155,2.48,41)
 const wide=()=>cam(-31.28,2.98,-26.88,V(-31.21,1.48,-31.15),46)
 if(n===23){
  if(t<1.6){
   const focus=path(path(a,b,.5),d,.36)
   cam(-28.54+.2*t,4.06+.16*t,-25.92+.21*t,focus.add(V(-.21,-.34,0)),49)
  }else if(t<5)close(at(kit.band,0,.164),-.923,.134,.099,67)
  else if(t<10)both(a,b,.012,.14,-1.39,66)
  else if(t<12.2)cam(-28.87,1.49,-29.57,V(-29.4,.49,-30.91),49)
  else if(t<17)face(D,1.73)
  else if(t<19)close(a,-.45,.06,-.91,64,-.058)
  else if(t<22)face(theatre.kid,1.16)
  else if(t<26)cam(-28.88,2.94,-28.81,V(-29.49,1.19,-30.53),56)
  else if(t<30)close(a,.71,.24,-2.38,46,-.43)
  else cam(-26.36,1.87,-28.61,V(-25.1,1.51,-30.6),72)
 }else if(n===24){
  if(t<11){
   // Pasada lateral por el corredor libre entre la tarima y las gradas.
   const k=L(0,11),turn=L(3.4,9.5),u=turn*turn*(3-2*turn)
   const focus=path(a,path(child,mother,.57),.105+.895*u)
   const x=-31.28+5.31*k
   cam(x,2.65-.93*k,-29.56-.095*k,focus.add(V(0,-.29+.18*u,0)),56)
  }else if(t<14.5)face(B,2.08,.29,.13,45)
  else if(t<17.5)cam(-26.56,1.91,-27.79,V(-25.06,1.29,-30.76),53)
  else if(t<19)latch()
  else if(t<21)bathShot(.79,1.605,.487,-.608,1.304,.54+.954*(1-L(19,20.2)),56)
  else bathShot(1.289,1.369,.857,.277,1.101,.332,45)
 }else if(n===25){
  if(t<5)bathShot(1.318,1.54,1.383,-.11,1.474,.711,63)
  else if(t<16){
   // Una toma continua del espejo deja ver siempre ambas mangas.
   const k=L(5,15.5),s=k*k*(3-2*k)
   mirror(.376+.013*s,1.417-.028*s,89-3*s)
  }
  else if(t<18.4)bathShot(.737,1.582,.455,-.62,1.367,.536,51)
  else if(t<22)mirror(.404,1.449,78)
  else if(t<25)mirror(.395,1.426,85)
  else if(t<29)mirror(.396,1.428,84)
  else if(t<30.6)close(at(A.head,-.21,.397,.023),.693,.231,-.669,43,-.034)
  else if(t<34)mirror(.396,1.435,79)
  else bathShot(.847,1.62,.12,-.12,1.358,a.z+33.28,68-18*L(34,38))
 }else if(n===26){
  if(t<3)bathShot(1.263,1.683,.941,-.31,1.37,2.224,52)
  else if(t<12)latch()
  else if(t<15)bathShot(1.267,1.487,2.239,-.29,1.383,2.14,51)
  else if(t<20)cam(-24.33,1.872,-30.26,path(b,at(B.right.grasp),.32),62)
  else if(t<22)bathShot(1.26,1.525,2.262,-.29,1.387,2.22,55)
  else if(t<26)bathShot(.922,1.568,2.435,-.29,1.327,1.927,68)
  else if(t<31)bathShot(.287,1.515,.171,-.33,1.377,1.911,47)
  else if(t<36)cam(-24.14,1.59,-30.25,path(b,at(B.right.grasp),.43),58)
  else if(t<38.3)cam(-24.66,.21,-29.79,V(-25.39,.179,-30.45),48)
  else if(t<40.6)low()
  else bathShot(.38,.264,2.477,-.25,.205,2.41,51)
 }else if(n===27){
  if(t<4.5)bathShot(1.21,1.42,.33,-.1,1.22,a.z+33.28,51)
  else if(t<6)mirror(.397,1.392,86)
  else if(t<9)mirror(.391,1.369,87)
  else if(t<11)low()
  else if(t<13)bathShot(-.7,1.47,1.9,1.52,2.37,1.3,38)
  else if(t<15)close(at(A.pocket),.7,.08,-.123,41,0)
  else if(t<17)bathShot(-.63,1.69,.48,.07,1.36,2.65,58)
  else if(t<22)mirror(.388,1.412,86)
  else if(t<29)mirror(.388,1.412,87)
  else if(t<31.1)bathShot(.737,1.709,.406,-.62,1.311,.531,51)
  else if(t<33)bathShot(1.333,1.627,1.396,-.062,1.55,.681,62)
  else if(t<35)close(at(show.knot),.502,.204,.95,51,0)
  else if(t<36.6)mirror(.384,1.44,89)
  else latch()
 }else if(n===28){
  if(t<5)cam(-26.954,1.672,-27.18,path(a,b,.44),46)
  else if(t<10)close(a,-.35,.235,2.021,48,.064)
  else if(t<15)close(b,1.215,.13,.943,51)
  else if(t<17)close(a,-1.68,.165,.685,49,.066)
  else if(t<21)close(at(show.knot),1.34,.394,-.365,54,.113)
  else if(t<25)close(path(a,b,.5),.136,.68,1.813,59,.026)
  else if(t<30)cam(-28.72,1.82,-29.7,V(-33.36,1.14,-28.24),29)
  else both(a,b,.54,.443,-2.24,46)
 }else if(n===29){
  if(t<6)cam(-31.09,2.26,-29.92,path(a,d,.49),52)
  else if(t<11)close(a,.974,.341,-1.733,48,.049)
  else if(t<15)close(d,.65,.17,1.78,46)
  else if(t<17.08)both(a,hero,2.21,.308,.824,52)
  else if(t<17.75)cam(-28.35,1.54,-29.95,V(-29.42,1.33,-30.04),53)
  else if(t<21)cam(-30.39,1.87,-28.937,path(a,hero,.49).add(V(0,-.277,0)),58)
  else if(t<26)cam(-30.39,2.53,-28.25,V(-29.86,1.49,-30.85),57)
  else if(t<30)close(hero,1.703,.21,1.357,51,-.261)
  else if(t<34)wide()
  else if(t<36.3)both(kid,b,.04,.06,-1.97,47)
  else face(D,1.72,.31)
 }else{
  if(t<3)cam(-32.09,1.98,-32.69,V(-32.97,1.29,-31.81),66)
  else if(t<6)cam(-33.03,1.6,-28.23,V(-32.89,1.57,-31.39),45)
  else if(t<8)cam(-32.71,2.41,-29.95,path(a,hero,.31),55)
  else if(t<11)own(hero,41)
  else if(t<11.5)wide()
  else if(t<12.91)close(child,.792,.369,-1.307,44,0)
  else if(t<14.92)face(m.elf,1.75,.02)
  else if(t<17)close(at(theatre.heckler.head),.614,.174,-1.295,53,.106)
  else if(t<18.9)face(theatre.spectators[5],1.54,.14,.16,49)
  else if(t<21)close(a,-1.284,.213,1.418,57,.125)
  else if(t<26)close(hero,1.653,.176,1.19,52,-.107)
  else if(t<30.67)face(B,1.673,.127,.09)
  else if(t<35.12)both(mother,child,-.461,.228,-1.439,53)
  else if(t<58.42){
   const nearer=L(35.12,38.77)
   close(a,-1.323+.196*nearer,.176,1.819-.386*nearer,52,.17)
  }else if(t<61.02)both(mother,child,-.393,.211,-1.49,52)
  else if(t<64.31)close(at(A.pocket),-.706,.298,.628,37,.022)
  else if(t<67.12)close(hero,1.453,.154,.953,49,-.089)
  else if(t<71.26)close(a,-1.696+.116*L(67.12,71.26),.131,1.128,52,.133)
  else if(t<72.31)face(B,1.67,.061,.117,49)
  else if(t<73.51)close(d,1.27,.326,1.016,54,-.059)
  else close(hero,1.697,.239,1.153,49,-.036)
 }
}
