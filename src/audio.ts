// A tiny original instrumental loop; no external audio or network required.
export class BirthdayMusic {
  private context?: AudioContext
  private master?: GainNode
  private timer?: ReturnType<typeof setInterval>
  private track?: HTMLAudioElement
  private index = 0
  private active = false
  private readonly melody = [72, 76, 79, 76, 74, 77, 81, 77, 71, 74, 79, 74, 72, 76, 79, 84, 81, 77, 74, 77, 79, 76, 72, 67]

  async play(url: string) {
    if (this.active) return true
    this.active = true
    try {
      if (url) {
        this.track ??= new Audio(url)
        this.track.loop = true
        this.track.volume = 0.32
        await this.track.play()
      } else {
        this.context ??= new AudioContext()
        await this.context.resume()
        if (!this.active) return false
        this.master ??= this.context.createGain()
        this.master.disconnect()
        this.master.connect(this.context.destination)
        this.master.gain.value = 0.17
        const note = () => this.playNote()
        note()
        this.timer = setInterval(note, 680)
      }
      return this.active
    } catch {
      this.pause()
      return false
    }
  }

  private playNote() {
    const context = this.context
    const master = this.master
    if (!context || !master || !this.active) return
    const now = context.currentTime
    const midi = this.melody[this.index++ % this.melody.length]
    const tone = context.createOscillator()
    const envelope = context.createGain()
    tone.type = 'sine'
    tone.frequency.value = 440 * 2 ** ((midi - 69) / 12)
    envelope.gain.setValueAtTime(0.001, now)
    envelope.gain.exponentialRampToValueAtTime(0.55, now + 0.018)
    envelope.gain.exponentialRampToValueAtTime(0.001, now + 1.25)
    tone.connect(envelope).connect(master)
    tone.start(now)
    tone.stop(now + 1.3)
  }

  pause() {
    this.active = false
    if (this.timer) clearInterval(this.timer)
    this.timer = undefined
    this.track?.pause()
    if (this.master) this.master.gain.value = 0
  }

  dispose() {
    this.pause()
    if (this.context) void this.context.close().catch(() => undefined)
  }
}
