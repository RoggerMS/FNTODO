import {voices, cueAt} from './cues.js'
import {clips, cast} from './voiceBank.js'

const effects = cast?.efectos || {}
const silentFace = role => /pensamiento|narrador|cristal/i.test(role || '')

function decode64(data) {
 const raw = atob(data)
 const out = new Uint8Array(raw.length)
 for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i)
 return out.buffer
}

function rms(buffer, time) {
 if (!buffer) return 0
 const data = buffer.getChannelData(0)
 const i = Math.max(0, Math.min(data.length - 1, Math.floor(time * buffer.sampleRate)))
 const n = Math.max(32, Math.floor(buffer.sampleRate / 40))
 let sum = 0, count = 0
 for (let k = 0; k < n && i + k < data.length; k++) {
  const v = data[i + k]
  sum += v * v
  count++
 }
 return count ? Math.sqrt(sum / count) : 0
}

function openFrom(level) {
 return Math.max(0, Math.min(1, (level - 0.018) * 7.4))
}

// Tomas neurales empaquetadas. El reloj del montaje manda; la boca sigue la onda.
export class Narration {
 constructor(button, warning, refresh) {
  this.enabled = true
  this.button = button
  this.warning = warning
  this.refresh = refresh
  this.failed = false
  this.active = null
  this.last = null
  this.clip = null
  this.buffer = null
  this.source = null
  this.mouth = 0
  this.rate = 1
  this.offset = 0
  this.paused = false
  this.started = false
  this.live = false
  this.buffers = new Map()
  this.pending = new Map()
  this.token = 0
 }
 get available() { return !!(clips?.length === voices.length && clips.every(c => c?.data) && !this.failed) }
 get fallback() { return this.enabled && this.started && !this.available }
 status() {
  this.button.setAttribute('aria-pressed', this.enabled)
  this.warning.hidden = !this.fallback
  this.warning.textContent = this.failed
   ? 'No se pudo reproducir la voz. Subtítulos activos.'
   : 'No se encontraron las voces del capítulo. Subtítulos activos.'
 }
 clipOf(q) {
  const i = voices.indexOf(q)
  return i >= 0 ? clips[i] : null
 }
 unlock() {
  if (this.ctx) {
   this.ctx.resume?.()
   return
  }
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) {
   this.failed = true
   this.status()
   return
  }
  const ctx = this.ctx = new AC()
  this.comp = ctx.createDynamicsCompressor()
  this.comp.threshold.value = -18
  this.comp.knee.value = 12
  this.comp.ratio.value = 2.6
  this.comp.attack.value = 0.004
  this.comp.release.value = 0.12
  this.gain = ctx.createGain()
  this.gain.connect(this.comp)
  this.comp.connect(ctx.destination)
  ctx.resume?.()
 }
 start() {
  this.started = true
  this.unlock()
  if (this.paused) {
   this.paused = false
   if (this.active) this.launch(this.active, this.rate, this.offset)
  }
  this.status()
  this.prefetch(0)
 }
 toggle() {
  this.cancel()
  this.enabled = !this.enabled
  this.failed = false
  this.status()
 }
 pause() {
  if (!this.active || this.paused) return
  this.offset = this.playhead()
  this.halt()
  this.paused = true
  this.live = false
 }
 cancel() {
  this.token++
  this.halt()
  this.active = this.last = this.clip = this.buffer = null
  this.paused = false
  this.live = false
  this.offset = 0
  this.mouth = 0
 }
 halt() {
  if (this.source) {
   try { this.source.stop() } catch {}
   this.source.disconnect()
   this.source = null
  }
  this.startedAt = 0
 }
 playhead() {
  if (this.paused || !this.ctx || !this.startedAt) return this.offset || 0
  return this.offset + (this.ctx.currentTime - this.startedAt) * this.rate
 }
 stillSpeaking() {
  if (!this.active || !this.clip) return false
  return this.playhead() < this.clip.duration - 0.02
 }
 // No se salta una intervención aunque se pierdan fotogramas.
 // Si la toma dura más que su hueco, el montaje espera al final de la voz.
 advance(t, target) {
  if (!this.enabled || !this.available) return target
  if (this.active && this.stillSpeaking() && target >= this.active[1])
   return Math.min(target, Math.max(t, this.active[1] - 0.0001))
  const next = voices.find(q => q !== this.last && q[1] > t && q[0] <= target)
  return next ? Math.min(target, Math.max(t, next[0])) : target
 }
 prefetch(from) {
  if (!this.ctx || !this.available) return
  for (let i = from; i < Math.min(clips.length, from + 3); i++) this.decode(clips[i])
 }
 decode(clip) {
  if (!clip || !this.ctx) return Promise.resolve(null)
  if (this.buffers.has(clip.id)) return Promise.resolve(this.buffers.get(clip.id))
  if (this.pending.has(clip.id)) return this.pending.get(clip.id)
  const job = this.ctx.decodeAudioData(decode64(clip.data).slice(0)).then(buffer => {
   this.buffers.set(clip.id, buffer)
   this.pending.delete(clip.id)
   this.refresh()
   return buffer
  }).catch(() => {
   this.pending.delete(clip.id)
   this.failed = true
   this.status()
   return null
  })
  this.pending.set(clip.id, job)
  return job
 }
 wire(role, direction = {}) {
  const ctx = this.ctx
  const fx = effects[role] || {}
  const gain = ctx.createGain()
  const level = direction.volume ?? fx.gain ?? 1
  gain.gain.value = level
  let node = gain
  if (fx.filtro === 'pensamiento' || fx.filtro === 'recuerdo') {
   const filter = ctx.createBiquadFilter()
   filter.type = 'lowpass'
   filter.frequency.value = fx.filtro === 'pensamiento' ? 2400 : 3200
   filter.Q.value = 0.7
   gain.connect(filter)
   node = filter
  }
  if (fx.filtro === 'cristal') {
   const delay = ctx.createDelay()
   const echo = ctx.createGain()
   delay.delayTime.value = 0.085
   echo.gain.value = 0.28
   gain.connect(delay)
   delay.connect(echo)
   echo.connect(this.gain)
  }
  node.connect(this.gain)
  return gain
 }
 async launch(q, rate, offset) {
  const clip = this.clipOf(q)
  if (!clip || !this.ctx) return
  const token = ++this.token
  this.clip = clip
  this.rate = rate
  this.offset = offset
  const buffer = await this.decode(clip)
  if (token !== this.token || this.active !== q || this.paused || !buffer) return
  this.halt()
  this.buffer = buffer
  const source = this.ctx.createBufferSource()
  source.buffer = buffer
  source.playbackRate.value = rate
  source.connect(this.wire(q[3], q[4] || clip.direction || {}))
  source.onended = () => {
   if (this.source !== source) return
   this.source = null
   this.live = false
   this.refresh()
  }
  const startAt = Math.max(0, Math.min(offset, Math.max(0, buffer.duration - 0.01)))
  source.start(0, startAt)
  this.source = source
  this.startedAt = this.ctx.currentTime
  this.offset = startAt
  this.live = true
  const index = voices.indexOf(q)
  this.prefetch(index + 1)
 }
 play(q, rate, time = q?.[0] || 0) {
  if (!this.enabled || !this.available || !q || this.paused) return
  this.unlock()
  const offset = Math.max(0, time - q[0])
  if (this.active === q && this.source && Math.abs(this.rate - rate) < 0.001) return
  if (this.active === q && this.clip && offset >= this.clip.duration) {
   this.live = false
   return
  }
  this.last = this.active = q
  this.launch(q, rate, offset)
 }
 locate(t, playing) {
  const q = cueAt(t)
  if (this.enabled && this.available) this.unlock()
  if (!this.enabled || !this.available || !q) {
   this.mouth += (0 - this.mouth) * 0.45
   if (!playing) this.live = false
   return
  }
  const clip = this.clipOf(q)
  const local = playing && this.active === q ? this.playhead() : t - q[0]
  const buffer = clip && this.buffers.get(clip.id)
  if (!buffer && clip && this.ctx) this.decode(clip)
  const inside = clip && local >= 0 && local < clip.duration
  const target = inside && buffer && !silentFace(q[3]) ? openFrom(rms(buffer, local)) : 0
  const rise = target > this.mouth ? 0.58 : 0.32
  this.mouth += (target - this.mouth) * rise
  if (!playing) this.live = !!(inside && buffer)
 }
 face(role) {
  return this.enabled && this.available && !silentFace(role) ? this.mouth : null
 }
}
