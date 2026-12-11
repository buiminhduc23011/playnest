type WaveType = OscillatorType

class WheelAudio {
  private ctx: AudioContext | null = null
  private enabled = true

  setEnabled(enabled: boolean): void {
    this.enabled = enabled
  }

  unlock(): void {
    const ctx = this.ensureContext()
    if (ctx?.state === 'suspended') {
      void ctx.resume()
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null

    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext
      if (!AudioCtor) return null
      this.ctx = new AudioCtor()
    }

    return this.ctx
  }

  private tone(
    frequency: number,
    duration: number,
    type: WaveType,
    volume: number,
    delay = 0,
    slideTo?: number,
  ): void {
    if (!this.enabled) return

    const ctx = this.ensureContext()
    if (!ctx) return

    const start = ctx.currentTime + delay
    const oscillator = ctx.createOscillator()
    const gain = ctx.createGain()

    oscillator.type = type
    oscillator.frequency.setValueAtTime(frequency, start)
    if (slideTo !== undefined) {
      oscillator.frequency.exponentialRampToValueAtTime(
        Math.max(1, slideTo),
        start + duration,
      )
    }

    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.008)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)

    oscillator.connect(gain)
    gain.connect(ctx.destination)
    oscillator.start(start)
    oscillator.stop(start + duration + 0.02)
  }

  playClick(): void {
    this.tone(640, 0.055, 'sine', 0.05, 0, 480)
  }

  playTick(progress = 0): void {
    const frequency = 1500 - Math.min(1, progress) * 620
    this.tone(frequency, 0.045, 'square', 0.028)
  }

  playSpinStart(): void {
    this.tone(220, 0.24, 'triangle', 0.05, 0, 520)
  }

  playWin(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5]
    notes.forEach((frequency, index) => {
      this.tone(frequency, 0.24, 'triangle', 0.075, index * 0.1)
    })
    this.tone(1567.98, 0.5, 'sine', 0.05, 0.42)
  }
}

export const wheelAudio = new WheelAudio()
