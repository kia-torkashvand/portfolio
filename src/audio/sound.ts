import { tracks } from '../content/profile'
class Sound {
  enabled = localStorage.sound === 'true'
  level = Number(localStorage.volume ?? 0.6)
  private ctx?: AudioContext
  private master?: GainNode
  private siren?: OscillatorNode
  private sounds: Record<string, AudioBuffer> = {}
  private voices = new Map<
    string,
    { source: AudioBufferSourceNode; gain: GainNode; pan: StereoPannerNode }
  >()
  music = ''
  async prepare() {
    if (!window.AudioContext) return
    const ctx = (this.ctx = new AudioContext())
    this.master = ctx.createGain()
    this.master.connect(ctx.destination)
    this.volume(this.level)
    const banks = [import('virtual:loft-sounds'), import('virtual:film-sounds')]
    if (tracks.length) banks.push(import('virtual:piano-recordings'))
    await Promise.all(
      banks.map(async (pending) => {
        const { default: bank } = await pending
        await Promise.allSettled(
          Object.entries(bank).map(async ([id, encoded]) => {
            const raw = atob(encoded)
            const bytes = new Uint8Array(raw.length)
            for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
            this.sounds[id] = await ctx.decodeAudioData(bytes.buffer)
          }),
        )
      }),
    )
    this.loop('rain', 0.48)
  }
  volume(n: number) {
    this.level = n
    localStorage.volume = n
    if (this.master) this.master.gain.value = this.enabled ? n : 0
  }
  resume() {
    if (this.enabled && this.ctx?.state === 'suspended') void this.ctx.resume()
  }
  toggle(value = !this.enabled) {
    this.enabled = value
    localStorage.sound = value
    this.volume(this.level)
    this.resume()
  }
  private loop(id: string, n: number) {
    const ctx = this.ctx
    if (!ctx || !this.sounds[id] || this.voices.has(id)) return
    const source = ctx.createBufferSource(),
      gain = ctx.createGain(),
      pan = ctx.createStereoPanner()
    source.buffer = this.sounds[id]
    source.loop = true
    source.connect(gain).connect(pan).connect(this.master!)
    gain.gain.value = n
    source.start()
    this.voices.set(id, { source, gain, pan })
  }
  // Sweep up and down in alternating long wails and short yelps. Route this
  // through the same spatial gain as the car film so both fade with distance.
  private pursuit() {
    const ctx = this.ctx,
      road = this.voices.get('road')
    if (!ctx || !road) return
    const horn = ctx.createOscillator(),
      filter = ctx.createBiquadFilter(),
      level = ctx.createGain()
    horn.type = 'triangle'
    filter.type = 'lowpass'
    filter.frequency.value = 2100
    const pitch = new Float32Array(721),
      volume = new Float32Array(721)
    for (let i = 0; i <= 720; i++) {
      const t = i / 60,
        cycles = t < 4 ? t / 2 : t < 6 ? (t - 4) * 2.5 : (t - 6) / 3
      pitch[i] = 930 - 363 * Math.cos(cycles * Math.PI * 2)
      volume[i] = 0.012 + 0.039 * Math.sin((t * Math.PI) / 6) ** 2
    }
    const schedule = (when: number) => {
      horn.frequency.setValueCurveAtTime(pitch, when, 12)
      level.gain.setValueCurveAtTime(volume, when, 12)
    }
    const start = ctx.currentTime
    schedule(start)
    let next = start + 12
    const timer = window.setInterval(() => {
      if (ctx.currentTime >= next - 2) {
        next = Math.max(next, ctx.currentTime)
        schedule(next)
        next += 12
      }
    }, 850)
    horn.connect(filter).connect(level).connect(road.gain)
    horn.onended = () => {
      clearInterval(timer)
      horn.disconnect()
      level.disconnect()
      filter.disconnect()
    }
    horn.start()
    this.siren = horn
  }
  stop(id: string) {
    if (id === 'road') {
      this.siren?.stop()
      this.siren = undefined
    }
    this.voices.get(id)?.source.stop()
    this.voices.delete(id)
  }
  film(id: string) {
    for (const key of ['road', 'west', 'guitar']) this.stop(key)
    if (id) this.loop(id, 0.6)
    if (id === 'road') this.pursuit()
  }
  recording(id: string) {
    this.stop(this.music)
    this.music = id
    this.loop(id, 0.74)
  }
  spatial(x: number, z: number, yaw: number) {
    for (const [id, { gain, pan }] of this.voices) {
      const rain = id === 'rain',
        piano = id === this.music
      const dx = (rain ? 0 : piano ? -3.5 : 6.7) - x,
        dz = (rain ? -6 : piano ? -4 : 1.2) - z
      const d = Math.hypot(dx, dz)
      const now = this.ctx!.currentTime
      gain.gain.setTargetAtTime(
        rain ? 0.18 + 0.32 / (1 + d / 6) : 0.7 / (1 + Math.max(0, d - 2) ** 2 * 0.2),
        now,
        0.2,
      )
      pan.pan.setTargetAtTime(
        ((dx * Math.cos(yaw) - dz * Math.sin(yaw)) / (1 + d)) * (rain ? 0.22 : 0.72),
        now,
        0.16,
      )
    }
  }
  // A manually triggered piano voice. The upper partials fade before the fundamental.
  pianoKey(index: number) {
    const ctx = this.ctx
    if (!ctx || !this.master || !this.enabled) return () => {}
    const hz = 27.5 * 2 ** (index / 12)
    const start = ctx.currentTime
    const bus = ctx.createGain(),
      pan = ctx.createStereoPanner()
    pan.pan.value = (index - 43) / 154
    bus.connect(pan).connect(this.master)
    const strings: OscillatorNode[] = []
    const decay = 6.25 - index * 0.046
    for (const [ratio, level, tail] of [
      [1, 1, 1],
      [1.0016, 0.37, 0.847],
      [2.001, 0.32, 0.624],
      [3.003, 0.18, 0.381],
      [4.006, 0.115, 0.23],
      [6.013, 0.058, 0.142],
    ]) {
      if (hz * ratio >= ctx.sampleRate * 0.47) continue
      const string = ctx.createOscillator(),
        env = ctx.createGain()
      strings.push(string)
      string.frequency.value = hz * ratio
      env.gain.setValueAtTime(0.00001, start)
      env.gain.exponentialRampToValueAtTime(0.108 * level, start + 0.006)
      env.gain.exponentialRampToValueAtTime(0.051 * level, start + 0.082)
      env.gain.exponentialRampToValueAtTime(0.00001, start + tail * decay)
      string.connect(env).connect(bus)
      string.start(start)
      string.stop(start + tail * decay + 0.016)
    }
    return () => {
      const stop = Math.max(start + 0.081, ctx.currentTime)
      bus.gain.setTargetAtTime(0.00001, stop, 0.047)
      for (const osc of strings) osc.stop(Math.min(stop + 0.342, start + decay + 0.016))
    }
  }
  note(hz: number, duration = 1.6, volume = 0.18) {
    const ctx = this.ctx
    if (!this.enabled || !ctx) return
    for (const [multiple, level] of [
      [1, 1],
      [2.002, 0.33],
      [3, 0.18],
      [4.01, 0.08],
    ]) {
      const o = ctx.createOscillator(),
        g = ctx.createGain(),
        at = ctx.currentTime
      o.frequency.value = hz * multiple
      g.gain.setValueAtTime(0.0001, at)
      g.gain.exponentialRampToValueAtTime(volume * level, at + 0.008)
      g.gain.exponentialRampToValueAtTime(0.0001, at + duration)
      o.connect(g).connect(this.master!)
      o.start()
      o.stop(at + duration)
    }
  }
  click(hz = 490) {
    this.note(hz, 0.07, 0.07)
    this.note(hz * 0.32, 0.1, 0.055)
  }
}
export const sound = new Sound()
