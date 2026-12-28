import * as T from 'three'
import {group,box,ball,cyl,ring,figure,PI,sin,cos,line,V} from './market.js'
import {batch} from './theatre.js'

const gold=0xffc557,wood=0x854224,blue=0x1e5681,red=0xb31e39
function sun(p,x,y,z,r){
 for(let j=0;j<6;j++)box(p,gold,x,y,z,r*.15,2*r,.022).rotation.z=j*PI/6
 ball(p,0xffe57f,x,y,z+.017,r*.54,r*.54,.027)
}
// El actor de la compañía lleva la peluca por encima del pelo castaño.
export function daroDesign(parent){
 const a=figure(parent,'#d88a56','#552618','#2e5788','#ffd894',1.055,false,'brisk',.16,
  {styleHair:'crop',outfit:'vest',cheeks:.24,freckles:true})
 const wig=group(a.head)
 ball(wig,0xfff1cf,0,.268,-.03,.411,.242,.43)
 for(let i=0;i<19;i++){
  const angle=2*PI*i/19
  const lock=ball(wig,i%3?0xfff9e5:0xe9e2e7,.34*sin(angle),.187+.14*cos(angle),.341*cos(angle),.107,.126+.072*(1-cos(angle)),.105)
  lock.rotation.z=.24+.29*sin(angle)
 }
 ball(wig,0xfff4e2,-.124,.266,.326,.067,.177,.065).rotation.z=-.58
 const cape=group(a.spine,0,.394,-.1)
 for(let i=-4;i<=4;i++){
  box(cape,i%2?blue:0x294778,i*.058,-.396,-.078+.014*cos(i*2),.069,.793,.033)
  box(cape,gold,i*.058,-.762,-.078+.014*cos(i*2),.07,.012,.038)
 }
 const breast=group(a.spine)
 ball(breast,wood,0,.276,.113,.243,.18,.098)
 ball(breast,blue,0,.284,.12,.23,.16,.1)
 sun(breast,0,.284,.217,.134)
 for(const s of [-1,1]){
  const d=s<0?a.right:a.left
  ball(d.shoulder,wood,0,-.036,0,.162,.093,.162)
  ball(d.shoulder,gold,0,-.021,0,.161,.087,.164)
  ball(d.shoulder,blue,0,-.006,0,.152,.081,.15)
  box(d.elbow,wood,0,-.106,.062,.121,.18,.039)
  for(const j of [-1,1])box(d.elbow,gold,0,-.106+j*.072,.082,.132,.023,.024)
 }
 batch(wig);batch(breast);batch(cape)
 return {a,cape,wig}
}
export function troupe(parent,kit){
 const root=group(parent),daro=daroDesign(root)
 const stage=group(root,-31.5,.419,-30.98)
 const fixed=group(stage)
 box(fixed,0xfff5ce,1.84,.009,0,.055,.012,1.24)
 for(let i=0;i<6;i++)box(fixed,0xfce4a4,-.66+i*.1,.009,.13,.067,.01,.038)
 const mattress=group(fixed,3.89,.046,.04)
 box(mattress,0x702a42,0,0,0,1.48,.092,1.01)
 for(let j=-3;j<=3;j++)ball(mattress,0xb94b38,.205*j,.028,0,.126,.063,.508)
 for(const k of [-1,1])box(mattress,gold,.56*k,.072,0,.045,.062,1.026)
 const rails=[]
 for(const s of [-1,1]){
  const rail=group(stage,-.22,.023,s*.734)
  for(let j=-3;j<=3;j++){
   box(rail,wood,j*.729,.31,0,.103,.62,.104)
   ball(rail,gold,j*.729,.625,0,.075)
   cyl(rail,0x613141,j*.729,0,0,.069,.125).rotation.x=PI/2
   if(j<3)box(rail,0xd18a43,j*.729+.365,.29,0,.824,.069,.055).rotation.z=.51
  }
  box(rail,wood,0,.548,0,4.62,.101,.117)
  box(rail,gold,0,.59,0,4.66,.024,.122)
  batch(rail);rails.push(rail)
 }
 const river=group(stage,0,-.015,.984)
 for(let j=-20;j<=20;j++){
  box(river,j%2?0x135897:0x1978ae,.145*j,-.185,.024*sin(j),.158,.39,.065)
  ball(river,0x72dfdf,.145*j,-.095+.035*cos(1.37*j),.077,.1,.032,.018)
 }
 const families=[]
 for(let i=0;i<2;i++){
  const cutout=group(stage,-1.26,0,-.585)
  box(cutout,wood,0,.64,-.058,.041,1.3,.048)
  for(let j=0;j<2;j++){
   const g=group(cutout,j*.44)
   g.scale.setScalar(j?.66:1)
   for(const s of [-1,1])box(g,wood,s*.107,.153,0,.119,.298,.041)
   box(g,i?0xc94235:0x489584,0,.518,0,.394,.578,.046)
   ball(g,wood,0,1,0,.244,.261,.032)
   ball(g,0xffc282,-.029,.96,.029,.202,.186,.019)
   ball(g,wood,-.135,.98,.049,.016,.029,.009)
   box(g,0xf7cb75,(j?-.286:.252),.573,0,.118,.35,.051).rotation.z=j?-.67:.53
  }
  batch(cutout);families.push(cutout)
 }
 batch(fixed);batch(river)
 const curtain=group(root,-28.25,0,-29.93)
 box(curtain,wood,.62,3.1,0,1.98,.093,.108)
 cyl(curtain,wood,1.59,1.56,0,.064,3.12)
 const fabric=group(curtain,1.57,0,0)
 for(let i=0;i<12;i++){
  box(fabric,i%2?red:0x862039,-.116*i,1.63,.05*cos(i*3),.134,2.958,.094)
  box(fabric,gold,-.116*i,.217,.055*cos(i*3),.138,.08,.101)
 }
 batch(fabric)
 const strap=group(root)
 for(let i=0;i<9;i++)box(strap,red,0,-.054*i,.019*sin(i),.087,.066,.029)
 const knot=group(kit.band,0,-.19,-.636)
 for(const s of [-1,1]){
  ball(knot,red,.074*s,0,0,.096,.057,.042).rotation.z=s*.29
  for(let i=0;i<12;i++){
   const k=i/12
   const start=V(.29*s,.02,0),finish=V(0,-.19,-.636)
   const point=q=>start.clone().lerp(finish,q).add(V(s*.327*sin(q*PI),-.052*sin(q*PI),-.119*sin(q*PI)))
   line(cyl(knot,red,0,0,0,.026,1),point(k).sub(knot.position),point(k+1/12).sub(knot.position))
  }
 }
 ball(knot,0xf34b41,0,0,-.03,.065)
 const tail=group(knot)
 box(tail,red,.241,0,0,.49,.071,.038)
 const braid=group(root)
 for(let i=0;i<2;i++)cyl(braid,red,0,0,0,.026,1)
 const shield=group(kit.shield)
 sun(shield,0,0,.115,.191)
 const patch=group(kit.sword)
 ball(patch,0xf4bd6f,0,.79,0,.049,.048,.037)
 box(patch,0x623331,0,.07,.028,.054,.063,.02)
 return {root,stage,daro,families,rails,river,fabric,knot,tail,strap,braid,shield,patch}
}
