type AudioContextConstructor = new () => AudioContext

/**
 * Hệ thống âm thanh & nhạc nền gameshow tổng hợp 100% bằng Web Audio API:
 * - Nhạc nền hồi hộp (BGM) kiểu gameshow truyền hình với bass nhịp tim, arpeggio bí ẩn & đồng hồ tích tắc.
 * - Hiệu ứng xáo tên (roulette ticks), khóa mục tiêu (lock-in boom), trống dồn (snare drumroll + riser),
 *   tiếng lật bài whoosh + chuông mở thẻ tăng dần cao độ, và nhạc hiệu chiến thắng (grand fanfare).
 */
class SpinAudio {
  private context: AudioContext | null = null
  private compressor: DynamicsCompressorNode | null = null
  private sfxMaster: GainNode | null = null
  private bgmMaster: GainNode | null = null
  private noiseBuffer: AudioBuffer | null = null

  private sfxSources = new Set<AudioScheduledSourceNode>()
  private bgmSources = new Set<AudioScheduledSourceNode>()

  private sfxEnabled = true
  private bgmEnabled = true
  private bgmIntense = false

  private bgmSchedulerId: number | null = null
  private nextStepTime = 0
  private currentStep = 0

  setSfxEnabled(enabled: boolean): void {
    this.sfxEnabled = enabled
    if (!enabled) {
      this.stopSfx()
    }
  }

  setBgmEnabled(enabled: boolean): void {
    this.bgmEnabled = enabled
    if (enabled) {
      this.startBgmLoop()
    } else {
      this.stopBgmLoop()
    }
  }

  /** Tăng độ căng của nhạc nền khi đang quay hoặc đang chờ tự tay mở thẻ */
  setBgmIntensity(intense: boolean): void {
    this.bgmIntense = intense
    if (!this.context || !this.bgmMaster) return
    const now = this.context.currentTime
    const targetGain = this.bgmEnabled ? (intense ? 0.34 : 0.22) : 0.0001
    this.bgmMaster.gain.cancelScheduledValues(now)
    this.bgmMaster.gain.setTargetAtTime(targetGain, now, 0.18)
  }

  /** Gọi ở tương tác đầu tiên của người dùng để mở khóa AudioContext trên trình duyệt */
  unlock(): void {
    const audio = this.ensureContext()
    if (!audio) return
    if (this.bgmEnabled && this.bgmSchedulerId === null) {
      this.startBgmLoop()
    }
  }

  stopSfx(): void {
    this.sfxSources.forEach((source) => {
      try {
        source.stop()
      } catch {
        // Nguồn đã tự dừng
      }
    })
    this.sfxSources.clear()
  }

  stopAll(): void {
    this.stopSfx()
    this.stopBgmLoop()
  }

  /** Tiếng click nhẹ khi bấm nút điều khiển */
  playClick(): void {
    if (!this.sfxEnabled) return
    const audio = this.ensureContext()
    if (!audio) return
    const { context, sfxMaster } = audio
    const now = context.currentTime + 0.005

    this.scheduleTick(context, sfxMaster, now, {
      frequency: 760,
      gain: 0.06,
      duration: 0.032,
    })
  }

  /** Tiếng tích tắc roulette khi tên đang đảo liên tục trên mặt thẻ */
  playShuffleTick(progress: number): void {
    if (!this.sfxEnabled) return
    const audio = this.ensureContext()
    if (!audio) return
    const { context, sfxMaster } = audio
    const now = context.currentTime + 0.005
    const clamped = Math.max(0, Math.min(1, progress))

    // Tiếng lạch cạch cơ khí + âm trầm nhẹ như lá bài lướt qua
    this.scheduleTick(context, sfxMaster, now, {
      frequency: 620 + clamped * 680,
      gain: 0.055 + clamped * 0.045,
      duration: 0.038,
    })

    if (clamped > 0.55) {
      this.scheduleNoiseBurst(context, sfxMaster, now, {
        duration: 0.028,
        gain: 0.025 * clamped,
        bandpassHz: 1800 + clamped * 900,
      })
    }
  }

  /** Tiếng "KHÓA MỤC TIÊU" trầm hùng trước khi bước vào pha mở thẻ */
  playLockIn(): void {
    if (!this.sfxEnabled) return
    const audio = this.ensureContext()
    if (!audio) return
    const { context, sfxMaster } = audio
    const now = context.currentTime + 0.01

    // Cú timpani trầm + tiếng chuông kim loại khóa chốt
    this.scheduleHeartbeatHit(context, sfxMaster, now, 130, 0.28)
    this.scheduleHeartbeatHit(context, sfxMaster, now + 0.14, 98, 0.34)

    const lockOsc = context.createOscillator()
    const lockGain = context.createGain()
    lockOsc.type = 'triangle'
    lockOsc.frequency.setValueAtTime(880, now + 0.02)
    lockOsc.frequency.exponentialRampToValueAtTime(440, now + 0.28)
    lockGain.gain.setValueAtTime(0.0001, now + 0.02)
    lockGain.gain.exponentialRampToValueAtTime(0.11, now + 0.035)
    lockGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32)
    lockOsc.connect(lockGain)
    lockGain.connect(sfxMaster)
    lockOsc.start(now + 0.02)
    lockOsc.stop(now + 0.34)
    this.trackSfx(lockOsc)
  }

  /**
   * Tiếng trống dồn (drumroll) + nhịp tim đập + âm riser dâng trào ngay trước khi 1 lá bài lật mở.
   */
  playCardCharge(durationMs: number, cardIndex: number, totalCards: number): void {
    if (!this.sfxEnabled) return
    const audio = this.ensureContext()
    if (!audio) return

    const { context, sfxMaster } = audio
    const durationSec = Math.max(0.22, durationMs / 1000)
    const start = context.currentTime + 0.01
    const end = start + durationSec
    const pitchBoost = cardIndex * 36

    // 1. Nhịp tim thình-thịch (lub-dub)
    const beatInterval = 0.42
    for (let t = start; t < end - 0.14; t += beatInterval) {
      const p = (t - start) / durationSec
      this.scheduleHeartbeatHit(context, sfxMaster, t, 108 + p * 20, 0.2 + p * 0.12)
      if (t + 0.13 < end - 0.04) {
        this.scheduleHeartbeatHit(
          context,
          sfxMaster,
          t + 0.13,
          88 + p * 18,
          0.15 + p * 0.1,
        )
      }
    }

    // 2. Trống snare dồn dập (snare roll dày dần về cuối)
    let rollTime = start
    while (rollTime < end - 0.02) {
      const progress = Math.min(1, (rollTime - start) / durationSec)
      const step = 0.075 - progress * 0.043 // từ 75ms thu hẹp còn 32ms
      this.scheduleNoiseBurst(context, sfxMaster, rollTime, {
        duration: 0.034,
        gain: 0.025 + progress * 0.085,
        bandpassHz: 1150 + progress * 1450 + pitchBoost,
      })
      this.scheduleTick(context, sfxMaster, rollTime, {
        frequency: 340 + progress * 520 + pitchBoost,
        gain: 0.018 + progress * 0.045,
        duration: 0.026,
      })
      rollTime += Math.max(0.028, step)
    }

    // 3. Riser synth kéo căng cảm xúc tới sát điểm lật
    const riserOsc = context.createOscillator()
    const riserOsc2 = context.createOscillator()
    const riserFilter = context.createBiquadFilter()
    const riserGain = context.createGain()

    const baseFreq = 196 + cardIndex * 28 + (totalCards === 1 ? 24 : 0)
    riserOsc.type = 'sawtooth'
    riserOsc.frequency.setValueAtTime(baseFreq, start)
    riserOsc.frequency.exponentialRampToValueAtTime(baseFreq * 2.15, end)

    riserOsc2.type = 'triangle'
    riserOsc2.frequency.setValueAtTime(baseFreq * 1.5, start)
    riserOsc2.frequency.exponentialRampToValueAtTime(baseFreq * 3.1, end)

    riserFilter.type = 'lowpass'
    riserFilter.frequency.setValueAtTime(380, start)
    riserFilter.frequency.exponentialRampToValueAtTime(2600, end)
    riserFilter.Q.value = 3.5

    riserGain.gain.setValueAtTime(0.0001, start)
    riserGain.gain.exponentialRampToValueAtTime(0.11, start + durationSec * 0.88)
    riserGain.gain.exponentialRampToValueAtTime(0.0001, end + 0.03)

    riserOsc.connect(riserFilter)
    riserOsc2.connect(riserFilter)
    riserFilter.connect(riserGain)
    riserGain.connect(sfxMaster)

    riserOsc.start(start)
    riserOsc2.start(start)
    riserOsc.stop(end + 0.04)
    riserOsc2.stop(end + 0.04)
    this.trackSfx(riserOsc)
    this.trackSfx(riserOsc2)
  }

  /** Tiếng gió lật bài + cú nổ trầm + hợp âm lấp lánh khi thẻ ngửa mặt ra */
  playCardFlipReveal(cardIndex: number, totalCards: number): void {
    if (!this.sfxEnabled) return
    const audio = this.ensureContext()
    if (!audio) return

    const { context, sfxMaster } = audio
    const now = context.currentTime + 0.01

    // Tiếng gió lật thẻ (filtered whoosh)
    this.scheduleNoiseBurst(context, sfxMaster, now, {
      duration: 0.16,
      gain: 0.14,
      bandpassHz: 1500,
    })

    // Cú impact trầm ấm
    this.scheduleHeartbeatHit(context, sfxMaster, now + 0.04, 142, 0.3)

    // Chuông lấp lánh tăng dần theo thứ tự thẻ (C5 -> D5 -> E5 -> G5 -> A5)
    const rootScale = [523.25, 587.33, 659.25, 783.99, 880]
    const root = rootScale[Math.min(cardIndex, rootScale.length - 1)]
    const isLast = cardIndex >= totalCards - 1
    const intervals = isLast ? [1, 1.25, 1.5, 2] : [1, 1.25, 1.5]

    intervals.forEach((ratio, idx) => {
      const noteTime = now + 0.05 + idx * 0.045
      const osc = context.createOscillator()
      const gain = context.createGain()

      osc.type = idx === intervals.length - 1 ? 'triangle' : 'sine'
      osc.frequency.setValueAtTime(root * ratio, noteTime)

      gain.gain.setValueAtTime(0.0001, noteTime)
      gain.gain.exponentialRampToValueAtTime(0.13, noteTime + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.0001, noteTime + 0.62)

      osc.connect(gain)
      gain.connect(sfxMaster)
      osc.start(noteTime)
      osc.stop(noteTime + 0.65)
      this.trackSfx(osc)
    })
  }

  /** Fanfare chiến thắng hoành tráng khi hoàn thành lượt quay */
  playWin(): void {
    if (!this.sfxEnabled) return
    const audio = this.ensureContext()
    if (!audio) return

    const { context, sfxMaster, bgmMaster } = audio
    const start = context.currentTime + 0.02

    // Hạ nhẹ nhạc nền trong 1.4s để fanfare tỏa sáng rồi hồi lại
    if (this.bgmEnabled && bgmMaster) {
      bgmMaster.gain.cancelScheduledValues(start)
      bgmMaster.gain.setTargetAtTime(0.09, start, 0.06)
      bgmMaster.gain.setTargetAtTime(this.bgmIntense ? 0.32 : 0.22, start + 1.25, 0.35)
    }

    // Dàn kèn đồng / chuông hòa âm chiến thắng: Gsus4 -> Cmaj9
    const fanfareNotes = [
      { freq: 392.0, offset: 0.0, dur: 0.22, gain: 0.13, type: 'triangle' as OscillatorType },
      { freq: 523.25, offset: 0.09, dur: 0.24, gain: 0.14, type: 'triangle' as OscillatorType },
      { freq: 659.25, offset: 0.18, dur: 0.26, gain: 0.15, type: 'triangle' as OscillatorType },
      { freq: 783.99, offset: 0.27, dur: 0.35, gain: 0.16, type: 'triangle' as OscillatorType },
      // Hợp âm kết Cmaj9 rực rỡ
      { freq: 261.63, offset: 0.38, dur: 1.35, gain: 0.15, type: 'triangle' as OscillatorType },
      { freq: 523.25, offset: 0.38, dur: 1.35, gain: 0.14, type: 'sine' as OscillatorType },
      { freq: 659.25, offset: 0.4, dur: 1.3, gain: 0.13, type: 'sine' as OscillatorType },
      { freq: 783.99, offset: 0.42, dur: 1.28, gain: 0.13, type: 'triangle' as OscillatorType },
      { freq: 1046.5, offset: 0.45, dur: 1.4, gain: 0.15, type: 'sine' as OscillatorType },
      { freq: 1174.66, offset: 0.54, dur: 1.15, gain: 0.09, type: 'sine' as OscillatorType },
    ]

    fanfareNotes.forEach((note) => {
      const t = start + note.offset
      const osc = context.createOscillator()
      const gain = context.createGain()

      osc.type = note.type
      osc.frequency.setValueAtTime(note.freq, t)

      gain.gain.setValueAtTime(0.0001, t)
      gain.gain.exponentialRampToValueAtTime(note.gain, t + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + note.dur)

      osc.connect(gain)
      gain.connect(sfxMaster)
      osc.start(t)
      osc.stop(t + note.dur + 0.04)
      this.trackSfx(osc)
    })

    // Cú timpani chốt hạ
    this.scheduleHeartbeatHit(context, sfxMaster, start + 0.38, 130.81, 0.32)
  }

  /* ======================= BGM GAMESHOW LOOP ======================= */

  private startBgmLoop(): void {
    const audio = this.ensureContext()
    if (!audio) return
    const { context, bgmMaster } = audio

    if (context.state === 'suspended') {
      // Sẽ tự chạy ngay khi unlock() được gọi ở thao tác đầu tiên
    }

    const now = context.currentTime
    bgmMaster.gain.cancelScheduledValues(now)
    bgmMaster.gain.setTargetAtTime(this.bgmIntense ? 0.34 : 0.22, now, 0.25)

    if (this.bgmSchedulerId !== null) return

    this.nextStepTime = now + 0.06
    this.currentStep = 0

    const scheduleAheadSec = 0.85
    const stepDuration = 0.24 // ~125 BPM eighth-note pulse

    const tickScheduler = () => {
      if (!this.bgmEnabled || !this.context || !this.bgmMaster) return
      if (this.context.state !== 'running') return

      while (this.nextStepTime < this.context.currentTime + scheduleAheadSec) {
        this.scheduleBgmStep(
          this.context,
          this.bgmMaster,
          this.nextStepTime,
          this.currentStep,
          stepDuration,
        )
        this.nextStepTime += stepDuration
        this.currentStep = (this.currentStep + 1) % 32
      }
    }

    tickScheduler()
    this.bgmSchedulerId = window.setInterval(tickScheduler, 260)
  }

  private stopBgmLoop(): void {
    if (this.bgmSchedulerId !== null) {
      window.clearInterval(this.bgmSchedulerId)
      this.bgmSchedulerId = null
    }

    if (this.context && this.bgmMaster) {
      const now = this.context.currentTime
      this.bgmMaster.gain.cancelScheduledValues(now)
      this.bgmMaster.gain.setTargetAtTime(0.0001, now, 0.08)
    }

    this.bgmSources.forEach((source) => {
      try {
        source.stop()
      } catch {
        // Đã dừng
      }
    })
    this.bgmSources.clear()
  }

  /**
   * Vòng hòa thanh gameshow hồi hộp 32 bước (4 ô nhịp 4/4):
   * Ô 1: Am(add9) | Ô 2: Fmaj7#11 | Ô 3: Dm9 | Ô 4: Esus4 -> E7
   */
  private scheduleBgmStep(
    context: AudioContext,
    destination: GainNode,
    time: number,
    step: number,
    stepDur: number,
  ): void {
    const bar = Math.floor(step / 8)
    const stepInBar = step % 8

    const bassRoots = [55.0, 43.65, 73.42, 82.41] // A1, F1, D2, E2
    const arpeggios = [
      [220.0, 329.63, 493.88, 523.25, 329.63, 493.88, 659.25, 523.25], // Am9
      [174.61, 261.63, 392.0, 493.88, 329.63, 392.0, 587.33, 493.88], // Fmaj7#11
      [293.66, 349.23, 440.0, 659.25, 440.0, 523.25, 659.25, 523.25], // Dm9
      [329.63, 440.0, 493.88, 659.25, 329.63, 415.3, 493.88, 659.25], // Esus4 -> E7
    ]

    // 1. Nhịp tim trầm (Sub-bass pulse ở phách 1, phách 2.5 và phách 4)
    if (stepInBar === 0 || stepInBar === 3 || (this.bgmIntense && stepInBar === 6)) {
      const bassOsc = context.createOscillator()
      const bassFilter = context.createBiquadFilter()
      const bassGain = context.createGain()

      bassOsc.type = 'triangle'
      const rootFreq = bassRoots[bar]
      bassOsc.frequency.setValueAtTime(rootFreq, time)

      bassFilter.type = 'lowpass'
      bassFilter.frequency.setValueAtTime(this.bgmIntense ? 240 : 175, time)

      const peak = stepInBar === 0 ? 0.42 : 0.28
      bassGain.gain.setValueAtTime(0.0001, time)
      bassGain.gain.exponentialRampToValueAtTime(peak, time + 0.025)
      bassGain.gain.exponentialRampToValueAtTime(0.0001, time + stepDur * 1.85)

      bassOsc.connect(bassFilter)
      bassFilter.connect(bassGain)
      bassGain.connect(destination)

      bassOsc.start(time)
      bassOsc.stop(time + stepDur * 1.95)
      this.trackBgm(bassOsc)
    }

    // 2. Pad huyền bí ngân nhẹ đầu mỗi ô nhịp
    if (stepInBar === 0) {
      const padFreqs = [arpeggios[bar][0], arpeggios[bar][1], arpeggios[bar][3] * 0.5]
      padFreqs.forEach((freq) => {
        const padOsc = context.createOscillator()
        const padFilter = context.createBiquadFilter()
        const padGain = context.createGain()

        padOsc.type = 'sine'
        padOsc.frequency.setValueAtTime(freq, time)

        padFilter.type = 'lowpass'
        padFilter.frequency.setValueAtTime(620, time)

        const barDur = stepDur * 7.8
        padGain.gain.setValueAtTime(0.0001, time)
        padGain.gain.exponentialRampToValueAtTime(0.085, time + 0.35)
        padGain.gain.exponentialRampToValueAtTime(0.0001, time + barDur)

        padOsc.connect(padFilter)
        padFilter.connect(padGain)
        padGain.connect(destination)

        padOsc.start(time)
        padOsc.stop(time + barDur + 0.05)
        this.trackBgm(padOsc)
      })
    }

    // 3. Tiếng pluck bí ẩn kiểu "Ai Là Triệu Phú" chạy từng nốt
    const pluckFreq = arpeggios[bar][stepInBar]
    const pluckOsc = context.createOscillator()
    const pluckFilter = context.createBiquadFilter()
    const pluckGain = context.createGain()

    pluckOsc.type = this.bgmIntense ? 'triangle' : 'sine'
    pluckOsc.frequency.setValueAtTime(pluckFreq, time)

    pluckFilter.type = 'lowpass'
    pluckFilter.frequency.setValueAtTime(this.bgmIntense ? 1900 : 1200, time)
    pluckFilter.frequency.exponentialRampToValueAtTime(340, time + stepDur * 0.9)

    const accent = stepInBar % 2 === 0 ? 0.13 : 0.085
    pluckGain.gain.setValueAtTime(0.0001, time)
    pluckGain.gain.exponentialRampToValueAtTime(accent, time + 0.012)
    pluckGain.gain.exponentialRampToValueAtTime(0.0001, time + stepDur * 0.95)

    pluckOsc.connect(pluckFilter)
    pluckFilter.connect(pluckGain)
    pluckGain.connect(destination)

    pluckOsc.start(time)
    pluckOsc.stop(time + stepDur)
    this.trackBgm(pluckOsc)

    // 4. Tiếng kim đồng hồ tích-tắc căng thẳng
    if (stepInBar % 2 === 1 || this.bgmIntense) {
      const clockOsc = context.createOscillator()
      const clockGain = context.createGain()
      clockOsc.type = 'sine'
      clockOsc.frequency.setValueAtTime(stepInBar % 2 === 0 ? 2100 : 1650, time)
      clockGain.gain.setValueAtTime(0.0001, time)
      clockGain.gain.exponentialRampToValueAtTime(
        this.bgmIntense ? 0.045 : 0.024,
        time + 0.003,
      )
      clockGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.025)
      clockOsc.connect(clockGain)
      clockGain.connect(destination)
      clockOsc.start(time)
      clockOsc.stop(time + 0.03)
      this.trackBgm(clockOsc)
    }
  }

  /* ======================= LOW-LEVEL HELPERS ======================= */

  private ensureContext(): {
    context: AudioContext
    sfxMaster: GainNode
    bgmMaster: GainNode
  } | null {
    if (typeof window === 'undefined') return null

    if (!this.context) {
      const audioWindow = window as typeof window & {
        webkitAudioContext?: AudioContextConstructor
      }
      const AudioContextClass = window.AudioContext ?? audioWindow.webkitAudioContext
      if (!AudioContextClass) return null

      this.context = new AudioContextClass()

      this.compressor = this.context.createDynamicsCompressor()
      this.compressor.threshold.value = -14
      this.compressor.knee.value = 18
      this.compressor.ratio.value = 4
      this.compressor.attack.value = 0.005
      this.compressor.release.value = 0.18
      this.compressor.connect(this.context.destination)

      this.sfxMaster = this.context.createGain()
      this.sfxMaster.gain.value = 0.82
      this.sfxMaster.connect(this.compressor)

      this.bgmMaster = this.context.createGain()
      this.bgmMaster.gain.value = this.bgmEnabled ? 0.22 : 0.0001
      this.bgmMaster.connect(this.compressor)
    }

    if (this.context.state === 'suspended') {
      void this.context.resume()
    }

    return {
      context: this.context,
      sfxMaster: this.sfxMaster!,
      bgmMaster: this.bgmMaster!,
    }
  }

  private getNoiseBuffer(context: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === context.sampleRate) {
      return this.noiseBuffer
    }

    const length = Math.floor(context.sampleRate * 0.5)
    const buffer = context.createBuffer(1, length, context.sampleRate)
    const channel = buffer.getChannelData(0)
    for (let i = 0; i < length; i += 1) {
      channel[i] = Math.random() * 2 - 1
    }
    this.noiseBuffer = buffer
    return buffer
  }

  private scheduleNoiseBurst(
    context: AudioContext,
    destination: GainNode,
    time: number,
    options: { duration: number; gain: number; bandpassHz: number },
  ): void {
    const source = context.createBufferSource()
    source.buffer = this.getNoiseBuffer(context)

    const filter = context.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(options.bandpassHz, time)
    filter.Q.value = 1.8

    const gain = context.createGain()
    gain.gain.setValueAtTime(0.0001, time)
    gain.gain.exponentialRampToValueAtTime(options.gain, time + 0.004)
    gain.gain.exponentialRampToValueAtTime(0.0001, time + options.duration)

    source.connect(filter)
    filter.connect(gain)
    gain.connect(destination)

    source.start(time)
    source.stop(time + options.duration + 0.01)
    this.trackSfx(source)
  }

  private scheduleTick(
    context: AudioContext,
    destination: GainNode,
    time: number,
    options: { frequency: number; gain: number; duration: number },
  ): void {
    const osc = context.createOscillator()
    const gain = context.createGain()

    osc.type = 'triangle'
    osc.frequency.setValueAtTime(options.frequency, time)
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(110, options.frequency * 0.5),
      time + options.duration,
    )

    gain.gain.setValueAtTime(0.0001, time)
    gain.gain.exponentialRampToValueAtTime(options.gain, time + 0.003)
    gain.gain.exponentialRampToValueAtTime(0.0001, time + options.duration)

    osc.connect(gain)
    gain.connect(destination)
    osc.start(time)
    osc.stop(time + options.duration + 0.01)
    this.trackSfx(osc)
  }

  private scheduleHeartbeatHit(
    context: AudioContext,
    destination: GainNode,
    time: number,
    startFreq: number,
    peakGain: number,
  ): void {
    const osc = context.createOscillator()
    const gain = context.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(startFreq, time)
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.19)

    gain.gain.setValueAtTime(0.0001, time)
    gain.gain.exponentialRampToValueAtTime(peakGain, time + 0.009)
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.22)

    osc.connect(gain)
    gain.connect(destination)
    osc.start(time)
    osc.stop(time + 0.24)
    this.trackSfx(osc)
  }

  private trackSfx(source: AudioScheduledSourceNode): void {
    this.sfxSources.add(source)
    source.onended = () => {
      this.sfxSources.delete(source)
    }
  }

  private trackBgm(source: AudioScheduledSourceNode): void {
    this.bgmSources.add(source)
    source.onended = () => {
      this.bgmSources.delete(source)
    }
  }
}

export const spinAudio = new SpinAudio()
