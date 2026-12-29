// Dry granite impacts, a continuous sliding bed, and the distant stand.
// All nodes are created after a gesture. Still scenes need no audio context.
export class ArenaSound {
  muted = false

  unlock() {
    if (!globalThis.AudioContext || this.unavailable) return
    try {
      if (!this.ctx) {
        const ctx = new AudioContext()
        const bus = ctx.createGain()
        bus.gain.value = this.muted ? 0 : 0.62
        const limiter = ctx.createDynamicsCompressor()
        limiter.threshold.value = -12
        limiter.ratio.value = 6
        bus.connect(limiter).connect(ctx.destination)
        this.bus = bus
        this.noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
        const samples = this.noise.getChannelData(0)
        for (let i = 0; i < samples.length; ++i) samples[i] = 2 * Math.random() - 1
        this.ctx = ctx
        this.rumble = this.noiseVoice(210, 'lowpass', 0.9)
        this.brush = this.noiseVoice(1700, 'bandpass', 0.7)
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {})
    } catch {
      this.ctx?.close().catch(() => {})
      this.ctx = null
      this.unavailable = true
    }
  }

  toggleMute() {
    this.muted = !this.muted
    if (this.ctx) this.bus.gain.setTargetAtTime(this.muted ? 0 : 0.62, this.ctx.currentTime, 0.012)
    return this.muted
  }

  noiseVoice(hz, type, q, when = this.ctx.currentTime, duration = 0) {
    const src = this.ctx.createBufferSource()
    src.buffer = this.noise
    src.loop = true
    const filter = this.ctx.createBiquadFilter()
    filter.type = type
    filter.frequency.value = hz
    filter.Q.value = q
    const amp = this.ctx.createGain()
    amp.gain.value = 0
    src.connect(filter).connect(amp).connect(this.bus)
    src.start(when, Math.random() * 2)
    if (duration) src.stop(when + duration)
    return { hz: filter.frequency, volume: amp.gain }
  }

  ice(speed, sweep) {
    if (!this.ctx) return
    const now = this.ctx.currentTime
    const pace = Math.min(1, Math.sqrt(Math.max(0, speed) / 500))
    if (!pace && !this.sliding) return
    this.sliding = pace > 0
    const stroke = 0.5 + 0.5 * Math.sin(now * 29)
    this.rumble.hz.setTargetAtTime(95 + 260 * pace, now, 0.06)
    this.rumble.volume.setTargetAtTime(0.51 * pace, now, 0.05)
    this.brush.hz.setTargetAtTime(1200 + 1500 * stroke, now, 0.012)
    this.brush.volume.setTargetAtTime(pace ? sweep * (0.05 + 0.28 * stroke) : 0, now, 0.014)
  }

  // Short, inharmonic resonances give the stone both weight and a hard edge.
  impact(hz, volume, decay) {
    const now = this.ctx.currentTime
    const osc = this.ctx.createOscillator()
    const amp = this.ctx.createGain()
    osc.frequency.setValueAtTime(hz * 1.18, now)
    osc.frequency.exponentialRampToValueAtTime(hz, now + 0.018)
    amp.gain.setValueAtTime(volume, now)
    amp.gain.exponentialRampToValueAtTime(0.0001, now + decay)
    osc.connect(amp).connect(this.bus)
    osc.start(now)
    osc.stop(now + decay)
  }

  click() {
    if (this.ctx && !this.muted) this.impact(920, 0.11, 0.045)
  }

  release() {
    if (!this.ctx || this.muted) return
    this.impact(125, 0.2, 0.12)
    const now = this.ctx.currentTime
    const flick = this.noiseVoice(950, 'bandpass', 0.55, now, 0.24)
    flick.hz.linearRampToValueAtTime(300, now + 0.23)
    flick.volume.setValueAtTime(0.33, now)
    flick.volume.exponentialRampToValueAtTime(0.0001, now + 0.23)
  }

  clack(intensity) {
    if (!this.ctx || this.muted) return
    const weight = Math.sqrt(Math.min(1, Math.max(0, intensity) / 440))
    this.impact(191, weight * 0.52, 0.14)
    this.impact(684, weight * 0.34, 0.085)
    this.impact(1760, weight * 0.22, 0.057)
    const now = this.ctx.currentTime
    const crack = this.noiseVoice(2500, 'bandpass', 0.9, now, 0.06)
    crack.volume.setValueAtTime(weight * 0.75, now)
    crack.volume.exponentialRampToValueAtTime(0.0001, now + 0.055)
  }

  cheer(points) {
    if (!this.ctx || this.muted || !points) return
    const length = 1.3 + points * 0.17
    for (let i = 0; i < 18; ++i) {
      const t = this.ctx.currentTime + Math.random() * 0.27
      const peak = t + 0.19 + Math.random() * 0.27
      const pitch = 370 + Math.random() * 570
      const applause = i < 3
      const voice = this.noiseVoice(applause ? 2100 : pitch, 'bandpass', applause ? 0.6 : 18, t, length)
      if (!applause) {
        voice.hz.setValueAtTime(pitch, t)
        voice.hz.linearRampToValueAtTime(pitch * 1.38, peak)
        voice.hz.linearRampToValueAtTime(pitch * 0.95, t + length)
      }
      voice.volume.setValueAtTime(0, t)
      voice.volume.linearRampToValueAtTime(applause ? 0.095 : 0.35, peak)
      voice.volume.exponentialRampToValueAtTime(0.0001, t + length)
    }
  }
}
