interface SpinSoundOptions {
  cardCount: number
  startDelayMs: number
  staggerMs: number
  durationMs: number
}

type AudioContextConstructor = new () => AudioContext

/**
 * Âm thanh tổng hợp bằng Web Audio API, không cần file mp3 và không phụ thuộc mạng.
 * Tiếng tick/thump tăng dần tạo cảm giác hồi hộp, kết thúc bằng chùm hợp âm chiến thắng.
 */
class SpinAudio {
  private context: AudioContext | null = null
  private master: GainNode | null = null
  private sources = new Set<AudioScheduledSourceNode>()
  private enabled = true

  setEnabled(enabled: boolean): void {
    this.enabled = enabled
    if (!enabled) this.stopAll()
  }

  stopAll(): void {
    this.sources.forEach((source) => {
      try {
        source.stop()
      } catch {
        // Nguồn đã dừng theo lịch.
      }
    })
    this.sources.clear()
  }

  playSpin(options: SpinSoundOptions): void {
    const audio = this.ensureContext()
    if (!audio) return

    const { context, master } = audio
    const start = context.currentTime + 0.02
    const durationSeconds = options.durationMs / 1000
    const startDelay = options.startDelayMs / 1000
    const stagger = options.staggerMs / 1000
    const end = start + durationSeconds

    // Drone nền: quãng A + E, lọc thấp để không chói.
    const droneGain = context.createGain()
    droneGain.gain.setValueAtTime(0.0001, start)
    droneGain.gain.exponentialRampToValueAtTime(0.075, start + 0.12)
    droneGain.gain.setValueAtTime(0.075, Math.max(start + 0.12, end - 0.16))
    droneGain.gain.exponentialRampToValueAtTime(0.0001, end)
    droneGain.connect(master)

    const filter = context.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(260, start)
    filter.frequency.exponentialRampToValueAtTime(620, end)
    filter.Q.value = 3
    filter.connect(droneGain)

    for (const frequency of [55, 82.4, 110]) {
      const oscillator = context.createOscillator()
      oscillator.type = frequency === 55 ? 'sawtooth' : 'triangle'
      oscillator.frequency.setValueAtTime(frequency, start)
      oscillator.detune.value = frequency === 82.4 ? 5 : -3
      oscillator.connect(filter)
      oscillator.start(start)
      oscillator.stop(end + 0.03)
      this.track(oscillator)
    }

    // Tiếng tick nhanh dần về cuối.
    const tickStart = start + startDelay
    const tickGap = 0.14
    for (let time = tickStart; time < end - 0.12; time += tickGap) {
      const progress = Math.min(1, (time - tickStart) / Math.max(0.1, end - tickStart))
      this.tick(context, master, time, {
        frequency: 980 + progress * 420,
        gain: 0.025 + progress * 0.055,
        duration: 0.045,
      })
    }

    // Mỗi thẻ lật: một cú thump trầm + click, đúng nhịp stagger 150ms.
    for (let index = 0; index < options.cardCount; index += 1) {
      const time = start + startDelay + index * stagger
      this.thump(context, master, time)
      this.tick(context, master, time, {
        frequency: 1250 + index * 40,
        gain: 0.08,
        duration: 0.06,
      })
    }

    // Âm dâng nhẹ 220 → 330 Hz tạo suspense.
    const riseGain = context.createGain()
    riseGain.gain.setValueAtTime(0.0001, tickStart)
    riseGain.gain.exponentialRampToValueAtTime(0.028, start + durationSeconds * 0.45)
    riseGain.gain.exponentialRampToValueAtTime(0.0001, end)
    riseGain.connect(master)

    const riseOsc = context.createOscillator()
    riseOsc.type = 'triangle'
    riseOsc.frequency.setValueAtTime(220, tickStart)
    riseOsc.frequency.exponentialRampToValueAtTime(340, end)
    riseOsc.connect(riseGain)
    riseOsc.start(tickStart)
    riseOsc.stop(end + 0.02)
    this.track(riseOsc)
  }

  playWin(): void {
    const audio = this.ensureContext()
    if (!audio) return

    const { context, master } = audio
    const start = context.currentTime + 0.02
    const notes = [523.25, 659.25, 783.99, 1046.5]

    notes.forEach((frequency, index) => {
      const noteStart = start + index * 0.075
      const oscillator = context.createOscillator()
      const gain = context.createGain()

      oscillator.type = index === notes.length - 1 ? 'triangle' : 'sine'
      oscillator.frequency.setValueAtTime(frequency, noteStart)
      gain.gain.setValueAtTime(0.0001, noteStart)
      gain.gain.exponentialRampToValueAtTime(0.14, noteStart + 0.018)
      gain.gain.exponentialRampToValueAtTime(0.0001, noteStart + 0.95)

      oscillator.connect(gain)
      gain.connect(master)
      oscillator.start(noteStart)
      oscillator.stop(noteStart + 1)
      this.track(oscillator)
    })
  }

  private ensureContext(): { context: AudioContext; master: GainNode } | null {
    if (!this.enabled || typeof window === 'undefined') return null

    if (!this.context) {
      const audioWindow = window as typeof window & {
        webkitAudioContext?: AudioContextConstructor
      }
      const AudioContextClass = window.AudioContext ?? audioWindow.webkitAudioContext
      if (!AudioContextClass) return null

      this.context = new AudioContextClass()
      this.master = this.context.createGain()
      this.master.gain.value = 0.72
      this.master.connect(this.context.destination)
    }

    if (this.context.state === 'suspended') {
      void this.context.resume()
    }

    return { context: this.context, master: this.master! }
  }

  private track(source: AudioScheduledSourceNode): void {
    this.sources.add(source)
    source.onended = () => {
      this.sources.delete(source)
    }
  }

  private tick(
    context: AudioContext,
    master: GainNode,
    time: number,
    options: { frequency: number; gain: number; duration: number },
  ): void {
    const oscillator = context.createOscillator()
    const gain = context.createGain()

    oscillator.type = 'triangle'
    oscillator.frequency.setValueAtTime(options.frequency, time)
    oscillator.frequency.exponentialRampToValueAtTime(
      Math.max(120, options.frequency * 0.55),
      time + options.duration,
    )
    gain.gain.setValueAtTime(0.0001, time)
    gain.gain.exponentialRampToValueAtTime(options.gain, time + 0.004)
    gain.gain.exponentialRampToValueAtTime(0.0001, time + options.duration)

    oscillator.connect(gain)
    gain.connect(master)
    oscillator.start(time)
    oscillator.stop(time + options.duration + 0.01)
    this.track(oscillator)
  }

  private thump(context: AudioContext, master: GainNode, time: number): void {
    const oscillator = context.createOscillator()
    const gain = context.createGain()

    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(135, time)
    oscillator.frequency.exponentialRampToValueAtTime(48, time + 0.16)
    gain.gain.setValueAtTime(0.0001, time)
    gain.gain.exponentialRampToValueAtTime(0.2, time + 0.008)
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.2)

    oscillator.connect(gain)
    gain.connect(master)
    oscillator.start(time)
    oscillator.stop(time + 0.22)
    this.track(oscillator)
  }
}

export const spinAudio = new SpinAudio()
