// Cada bloque usa tiempos locales. Centralizar las sumas evita que al alargar una
// escena se desplacen entre sí las voces, las cámaras y los sonidos de las demás.
import {introCues} from './introCues.js'
import {plazaCues} from './plazaCues.js'
import {friendshipCues} from './friendshipCues.js'

import {greetingCues} from './greetingCues.js'
import {offerCues} from './offerCues.js'

import {bridgeCues} from './bridgeCues.js'
import {finaleCues} from './finalCues.js'
export const score=[...introCues,...plazaCues,...friendshipCues,...greetingCues,...offerCues,...bridgeCues,...finaleCues]
export const scenes=[]
export const marks=[]
export const voices=[]
export const effects=[]
export const parts=['¿Dónde estoy?', 'Este mundo me resulta familiar', 'El primer amigo','Se busca un demonio','Al otro lado del puente','El enemigo']
export const partStart=[]
const precise=t=>Math.round(t*10000)/10000
let offset=0
for(const [index,scene] of score.entries()){
 scene.start=offset
 scene.part=index<5?0:index<10?1:index<16?2:index<22?3:index<30?4:5
 partStart[scene.part]??=offset
 scenes.push([offset,scene.title])
 const clock=t=>precise(offset+t)
 for(const [a,b,...cue] of scene.lines)voices.push([clock(a),clock(b),...cue])
 for(const [at] of scene.shots)marks.push(clock(at))
 for(const [at,name] of scene.fx||[])effects.push([clock(at),name])
 offset=clock(scene.duration)
}
export const duration=offset
export function cueAt(t){
 return voices.find(([a,b])=>a<=t&&t<b)
}
export function sceneAt(t){
 return score[scenes.findLastIndex(([start])=>start<=t)]
}
