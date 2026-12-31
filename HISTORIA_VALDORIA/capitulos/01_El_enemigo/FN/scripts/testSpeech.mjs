// Comprueba el catálogo neural, el reparto y el reloj de las tomas.
import {readFileSync, existsSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {voices, score, cueAt, duration, parts, partStart} from '../assets/cues.js'
import {Sound} from '../assets/sound.js'

assert.equal(parts.length, 6)
assert.equal(score.length, 33)
assert.equal(partStart[3], score[16].start)
assert.ok(score.slice(16, 22).every(scene => scene.part === 3))

assert.equal(partStart[4], score[22].start)
assert.ok(score.slice(22, 30).every(s => s.part === 4))
assert.equal(score[29].lines.at(-1)[2], 'A mi mamá.')
assert.equal(partStart[5], 1467.8)
assert.ok(score.slice(30).every(s => s.part === 5))
assert.equal(voices.at(-1)[2], '¡DÉJEME SALIR!')
assert.ok(duration - voices.at(-1)[1] < 1 / 30)
const end = score[32]
assert.equal(end.shots.at(-1)[0] - end.lines.at(-4)[1], 3)
assert.deepEqual(end.fx.filter(([t]) => t >= 623.84).map(q => q[1]), ['door', 'door', 'door', 'breath', 'door', 'gasp', 'gasp', 'door', 'door'])
for (const s of score) {
 assert.equal(s.shots[0][0], 0)
 assert.ok(s.shots.every(([a], i) => a < s.duration && (!i || a > s.shots[i - 1][0])))
}
assert.equal(voices.find(q => q[3] === 'Teo · recuerdo')[2], score[14].lines.find(q => q[2].includes('corre hacia mí'))[2])
const script = new URL('../../guiones/31-33_Parte_06.md', import.meta.url)
if (existsSync(script)) {
 const spoken = readFileSync(script, 'utf8').split(/\r?\n/).map(s => s.trim())
  .filter(s => s && !/^(#|\*|\[|---|Toc\.)/.test(s)).map(s => s.replace(/^—/, '')).join(' ')
 assert.equal(score.slice(30).flatMap(s => s.lines.map(q => q[2])).join(' '), spoken)
}

const packed = spawnSync('python3', ['scripts/packVoces.py'], {cwd: new URL('..', import.meta.url), encoding: 'utf8'})
assert.equal(packed.status, 0, packed.stderr)
const {clips, cast} = await import('../assets/voiceBank.js')
const {Narration} = await import('../assets/speech.js')

assert.equal(clips.length, voices.length)
assert.equal(clips.length, 442)
const roles = new Map()
for (const [i, q] of voices.entries()) {
 const [start, endAt, text, role] = q
 const clip = clips[i]
 assert.ok(start >= 0 && start < endAt && endAt <= duration)
 assert.equal(clip.text, text)
 assert.equal(clip.role, role)
 assert.ok(clip.duration > 0.08, 'Toma demasiado corta ' + clip.id)
 assert.ok(clip.data && clip.data.length > 80, 'Falta el audio de ' + clip.id)
 assert.ok(clip.voice && /Neural$/.test(clip.voice), 'Voz no neural en ' + clip.id)
 if (role === 'Cristal') assert.ok(voices.some(v => v[3] === 'Viajero' && v[2] === text && v[1] < start))
 roles.set(role, clip)
}
assert.equal(roles.get('Viajero').voice, roles.get('Cristal').voice)
assert.equal(roles.get('Viajero').voice, roles.get('Pensamiento').voice)
assert.equal(roles.get('Lira').voice, roles.get('Silla').voice)
assert.notEqual(roles.get('Narrador').voice, roles.get('Lira').voice)
assert.notEqual(roles.get('Viajero').voice, roles.get('Milo').voice)
assert.equal(new Set(['Narrador', 'Viajero', 'Teo', 'Milo', 'Bram', 'Lira'].map(r => roles.get(r).voice + roles.get(r).role)).size, 6)
assert.ok(cast.voces.Lira.voice.includes('Elvira'))
assert.ok(!voices.some(q => q[2].includes('de tu especie') || (q[0] < 8 && q[1] > 7.2)))
assert.equal(voices[0][2], 'Estás a punto de conocer a un chico que te va a salvar. Lleva tres años entrenando para matar a los…')
assert.equal(voices[0][1], 7.2)
assert.deepEqual(score[0].fx.filter(([t]) => t < 8).map(q => q[1]), ['flutter', 'flutter', 'glitch'])
const nostalgia = score[12].lines
assert.equal(nostalgia[4][0] - nostalgia[3][1], 3)
assert.equal(voices.find(q => q[3] === 'Teo · recuerdo')[2], score[14].lines.find(q => q[2].includes('corre hacia mí'))[2])

const warning = {hidden: true, textContent: ''}
const button = {setAttribute() {}}
globalThis.window = globalThis
globalThis.atob = data => Buffer.from(data, 'base64').toString('binary')
let started = 0
class FakeBuffer {
 constructor() { this.sampleRate = 24000; this.duration = 1.2; this.length = 28800 }
 getChannelData() {
  const data = new Float32Array(this.length)
  for (let i = 0; i < data.length; i++) data[i] = Math.sin(i / 8) * 0.2
  return data
 }
}
globalThis.AudioContext = class {
 constructor() { this.currentTime = 0; this.destination = {}; this.state = 'running' }
 resume() {}
 createGain() { return {gain: {value: 1}, connect() { return this }} }
 createDynamicsCompressor() { return {threshold: {}, knee: {}, ratio: {}, attack: {}, release: {}, connect() { return this }} }
 createBiquadFilter() { return {frequency: {}, Q: {}, connect() { return this }} }
 createDelay() { return {delayTime: {}, connect() { return this }} }
 createBufferSource() {
  return {
   playbackRate: {value: 1},
   connect() { return this },
   disconnect() {},
   start() { started++ },
   stop() {}
  }
 }
 decodeAudioData() { return Promise.resolve(new FakeBuffer()) }
}

const n = new Narration(button, warning, () => {})
n.start()
assert.ok(n.enabled && n.available && warning.hidden)

let t = 0
for (const q of voices) {
 const [start, endAt] = q
 assert.ok(start >= t && start < endAt && endAt <= duration)
 assert.equal(n.advance(t, duration), start)
 assert.equal(cueAt(start), q)
 n.play(q, 1, start)
 await Promise.resolve()
 await Promise.resolve()
 n.pause()
 assert.ok(n.paused)
 n.start()
 t = n.advance(start, endAt + 1)
 assert.equal(cueAt(Math.min(t, endAt - 0.0001)), q)
 n.cancel()
 t = endAt
}
assert.ok(started > 0)

n.play(voices[0], 1, voices[0][0])
n.cancel()
n.play(voices[1], 1, voices[1][0])
assert.equal(n.active, voices[1])
n.toggle()
assert.ok(!n.enabled && warning.hidden)
console.log('OK ·', voices.length, 'intervenciones neurales, pausas, saltos y catálogo')

const sound = new Sound()
let starts = 0
const param = {setTargetAtTime() {}, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}}
const node = () => ({gain: param, frequency: param, Q: {}, connect(next) { return next }, start() { starts++ }, stop() {}})
sound.ctx = {currentTime: 0, createOscillator: node, createBufferSource: node, createBiquadFilter: node, createGain: node}
sound.on = true
sound.resetBus()
sound.air()
const fx = sound.fx.filter(([at]) => at >= partStart[3])
for (const kind of ['hinge', 'coins', 'breakMagic', 'echo', 'pulse', 'magic', 'laugh'])
 assert.ok(fx.some(([, name]) => name === kind), 'Falta el efecto ' + kind)
for (const [at, kind] of fx) {
 const scene = score.findLast(s => s.start <= at), before = starts
 assert.ok(at < scene.start + scene.duration)
 sound.prev = at - .00001
 sound.sample(at, 1, !!cueAt(at), score.indexOf(scene) + 1, at - scene.start)
 assert.ok(starts > before, 'Efecto sin audio ' + kind + ' en ' + at)
}
console.log('OK ·', fx.length, 'efectos de la plazuela')
