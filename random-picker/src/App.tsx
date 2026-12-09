import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BottomControls } from './components/BottomControls'
import { CardStage } from './components/CardStage'
import { EditListModal } from './components/EditListModal'
import { HistoryDrawer } from './components/HistoryDrawer'
import { SettingsModal } from './components/SettingsModal'
import { TopBar } from './components/TopBar'
import { DEFAULT_CARD_COUNT, DEFAULT_SUSPENSE_MODE } from './constants'
import type {
  DrawPhase,
  DrawRound,
  PersistedAppState,
  Preset,
  StageCard,
  StageNotice,
  SuspenseMode,
} from './types'
import { spinAudio } from './utils/audio'
import { celebrateCardReveal, celebrateGrandFinale } from './utils/celebrate'
import { createId } from './utils/id'
import { secureRandomInt, secureSample } from './utils/random'
import {
  loadAppState,
  loadPresets,
  saveAppState,
  savePresets,
} from './utils/storage'

interface ChoreographyTiming {
  shuffleMs: number
  lockPauseMs: number
  chargeMs: number
  finalCardChargeMs: number
  betweenCardsMs: number
  finaleSettleMs: number
}

const MODE_TIMINGS: Record<Exclude<SuspenseMode, 'manual'>, ChoreographyTiming> = {
  fast: {
    shuffleMs: 420,
    lockPauseMs: 110,
    chargeMs: 150,
    finalCardChargeMs: 180,
    betweenCardsMs: 240,
    finaleSettleMs: 460,
  },
  suspense: {
    shuffleMs: 1350,
    lockPauseMs: 380,
    chargeMs: 680,
    finalCardChargeMs: 860,
    betweenCardsMs: 420,
    finaleSettleMs: 560,
  },
  dramatic: {
    shuffleMs: 2050,
    lockPauseMs: 580,
    chargeMs: 1100,
    finalCardChargeMs: 1450,
    betweenCardsMs: 540,
    finaleSettleMs: 640,
  },
}

const MANUAL_SHUFFLE_MS = 1280
const MANUAL_CARD_CHARGE_MS = 580

function createStageCards(names: readonly string[], flipped = false): StageCard[] {
  return names.map((name) => ({
    id: createId('card'),
    name,
    flipped,
    charging: false,
    locked: false,
    justRevealed: false,
    delay: 0,
  }))
}

function pickTeaserNames(pool: readonly string[], count: number): string[] {
  if (pool.length === 0) return Array.from({ length: count }, () => '...')
  return Array.from({ length: count }, () => pool[secureRandomInt(pool.length)])
}

function App() {
  const [initialState] = useState(loadAppState)
  const [allNames, setAllNames] = useState<string[]>(initialState.allNames)
  const [pickedNames, setPickedNames] = useState<Set<string>>(
    () => new Set(initialState.pickedNames),
  )
  const [history, setHistory] = useState<DrawRound[]>(initialState.history)
  const [currentRound, setCurrentRound] = useState<string[]>(
    initialState.currentRound,
  )
  const [cardCount, setCardCount] = useState<number>(
    initialState.cardCount || DEFAULT_CARD_COUNT,
  )
  const [suspenseMode, setSuspenseMode] = useState<SuspenseMode>(
    initialState.suspenseMode || DEFAULT_SUSPENSE_MODE,
  )
  const [excludePicked, setExcludePicked] = useState<boolean>(
    initialState.excludePicked,
  )
  const [soundEnabled, setSoundEnabled] = useState<boolean>(
    initialState.soundEnabled,
  )
  const [bgmEnabled, setBgmEnabled] = useState<boolean>(
    initialState.bgmEnabled,
  )
  const [presets, setPresets] = useState<Preset[]>(loadPresets)

  const [stageCards, setStageCards] = useState<StageCard[]>(() =>
    createStageCards(initialState.currentRound, true),
  )
  const [phase, setPhase] = useState<DrawPhase>(() =>
    initialState.currentRound.length > 0 ? 'revealed' : 'idle',
  )
  const [teaserNames, setTeaserNames] = useState<string[]>([])
  const [activeRevealIndex, setActiveRevealIndex] = useState(0)
  const [manualCharging, setManualCharging] = useState(false)

  const [editOpen, setEditOpen] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const timersRef = useRef<number[]>([])
  const busyRef = useRef(false)
  const pendingDrawnRef = useRef<string[]>([])

  const scheduleTimer = useCallback((fn: () => void, delayMs: number): number => {
    const id = window.setTimeout(fn, delayMs)
    timersRef.current.push(id)
    return id
  }, [])

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer))
    timersRef.current = []
  }, [])

  useEffect(() => {
    return () => clearTimers()
  }, [clearTimers])

  useEffect(() => {
    spinAudio.setSfxEnabled(soundEnabled)
  }, [soundEnabled])

  useEffect(() => {
    spinAudio.setBgmEnabled(bgmEnabled)
  }, [bgmEnabled])

  useEffect(() => {
    const intense =
      phase === 'shuffling' ||
      phase === 'locking' ||
      phase === 'revealing' ||
      phase === 'awaiting-manual'
    spinAudio.setBgmIntensity(intense)
  }, [phase])

  // Mở khóa Web Audio ở thao tác đầu tiên của người dùng
  useEffect(() => {
    const handleFirstGesture = () => {
      spinAudio.unlock()
    }

    window.addEventListener('pointerdown', handleFirstGesture, { passive: true })
    window.addEventListener('keydown', handleFirstGesture)
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture)
      window.removeEventListener('keydown', handleFirstGesture)
      spinAudio.stopAll()
    }
  }, [])

  const isAutoAnimating =
    phase === 'shuffling' || phase === 'locking' || phase === 'revealing'
  const isLocked = isAutoAnimating || manualCharging

  const remainingNames = useMemo(
    () =>
      excludePicked
        ? allNames.filter((name) => !pickedNames.has(name))
        : allNames,
    [allNames, excludePicked, pickedNames],
  )

  const notice = useMemo<StageNotice | null>(() => {
    if (allNames.length === 0) {
      return {
        tone: 'muted',
        message: 'Danh sách đang trống - Bấm Sửa danh sách để thêm tên.',
      }
    }

    if (phase === 'awaiting-manual') {
      return null
    }

    if (remainingNames.length === 0) {
      return {
        tone: 'warning',
        message: 'Đã hết danh sách - Bấm Đặt lại để bắt đầu lượt mới.',
      }
    }

    if (remainingNames.length < cardCount && !isAutoAnimating) {
      return {
        tone: 'info',
        message: `Chỉ còn ${remainingNames.length} người, sẽ lật ${remainingNames.length} thẻ thay vì ${cardCount}.`,
      }
    }

    return null
  }, [allNames.length, cardCount, isAutoAnimating, phase, remainingNames.length])

  const displayCards = useMemo<StageCard[]>(() => {
    if (stageCards.length > 0) return stageCards

    const placeholderCount =
      remainingNames.length > 0
        ? Math.min(cardCount, remainingNames.length)
        : cardCount

    return Array.from({ length: placeholderCount }, (_, index) => ({
      id: `placeholder-${index}`,
      name: '',
      flipped: false,
      charging: false,
      locked: false,
      justRevealed: false,
      delay: 0,
    }))
  }, [cardCount, remainingNames.length, stageCards])

  const unflippedManualCount = useMemo(
    () =>
      phase === 'awaiting-manual'
        ? stageCards.filter((card) => !card.flipped).length
        : 0,
    [phase, stageCards],
  )

  useEffect(() => {
    const state: PersistedAppState = {
      version: 1,
      allNames,
      pickedNames: [...pickedNames],
      history,
      currentRound,
      cardCount,
      excludePicked,
      soundEnabled,
      bgmEnabled,
      suspenseMode,
    }
    saveAppState(state)
  }, [
    allNames,
    bgmEnabled,
    cardCount,
    currentRound,
    excludePicked,
    history,
    pickedNames,
    soundEnabled,
    suspenseMode,
  ])

  useEffect(() => {
    savePresets(presets)
  }, [presets])

  useEffect(() => {
    if (!editOpen && !historyOpen && !settingsOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [editOpen, historyOpen, settingsOpen])

  /** Ghi nhận hoàn tất lượt quay, bắn pháo hoa & fanfare */
  const finalizeRound = useCallback((drawnNames: string[]) => {
    busyRef.current = false
    setManualCharging(false)
    setPhase('revealed')
    setCurrentRound(drawnNames)
    setPickedNames((current) => {
      const next = new Set(current)
      drawnNames.forEach((name) => next.add(name))
      return next
    })
    setHistory((current) => [
      ...current,
      {
        id: createId('round'),
        drawnAt: Date.now(),
        names: drawnNames,
      },
    ])
    spinAudio.playWin()
    celebrateGrandFinale()
  }, [])

  /** Lên lịch nhá tên roulette trong giai đoạn xáo bài */
  const scheduleShuffleRoulette = useCallback(
    (pool: readonly string[], drawCount: number, durationMs: number) => {
      let elapsed = 0
      let stepGap = 72

      const runStep = () => {
        if (elapsed >= durationMs - 45) return
        const progress = Math.min(1, elapsed / Math.max(1, durationMs))
        setTeaserNames(pickTeaserNames(pool, drawCount))
        spinAudio.playShuffleTick(progress)

        stepGap = Math.round(72 + progress * progress * 115)
        elapsed += stepGap
        if (elapsed < durationMs - 30) {
          scheduleTimer(runStep, stepGap)
        }
      }

      runStep()
    },
    [scheduleTimer],
  )

  const handleSpin = useCallback(() => {
    if (
      busyRef.current ||
      isLocked ||
      phase === 'awaiting-manual' ||
      remainingNames.length === 0
    ) {
      return
    }

    spinAudio.unlock()
    clearTimers()
    busyRef.current = true

    const drawCount = Math.min(cardCount, remainingNames.length)
    const drawnNames = secureSample(remainingNames, drawCount)
    pendingDrawnRef.current = drawnNames

    const freshCards = createStageCards(drawnNames, false)
    setStageCards(freshCards)
    setActiveRevealIndex(0)
    setPhase('shuffling')
    setTeaserNames(pickTeaserNames(remainingNames, drawCount))

    // Chế độ Tự tay mở từng thẻ
    if (suspenseMode === 'manual') {
      scheduleShuffleRoulette(remainingNames, drawCount, MANUAL_SHUFFLE_MS)

      scheduleTimer(() => {
        spinAudio.playLockIn()
        setStageCards((cards) =>
          cards.map((card) => ({ ...card, locked: true })),
        )
        setPhase('awaiting-manual')
        busyRef.current = false
      }, MANUAL_SHUFFLE_MS)
      return
    }

    // Các chế độ tự động (Nhanh / Hồi hộp / Kịch tính)
    const timing = MODE_TIMINGS[suspenseMode]
    scheduleShuffleRoulette(remainingNames, drawCount, timing.shuffleMs)

    // Bước 2: Khóa mục tiêu
    scheduleTimer(() => {
      spinAudio.playLockIn()
      setPhase('locking')
      setStageCards((cards) =>
        cards.map((card) => ({ ...card, locked: true })),
      )
    }, timing.shuffleMs)

    // Bước 3: Lật tuần tự từng thẻ với trống dồn & hiệu ứng spotlight
    let cursorMs = timing.shuffleMs + timing.lockPauseMs

    for (let idx = 0; idx < drawCount; idx += 1) {
      const isFinalCard = idx === drawCount - 1
      const cardChargeDuration = isFinalCard
        ? timing.finalCardChargeMs
        : timing.chargeMs
      const chargeStartMs = cursorMs
      const flipMomentMs = chargeStartMs + cardChargeDuration

      // Tích tụ năng lượng + trống dồn trên thẻ idx
      scheduleTimer(() => {
        setPhase('revealing')
        setActiveRevealIndex(idx)
        spinAudio.playCardCharge(cardChargeDuration, idx, drawCount)
        setStageCards((cards) =>
          cards.map((card, cIdx) =>
            cIdx === idx ? { ...card, charging: true } : card,
          ),
        )
      }, chargeStartMs)

      // Lật mở thẻ idx + sóng xung kích + chuông + pháo giấy mini
      scheduleTimer(() => {
        spinAudio.playCardFlipReveal(idx, drawCount)
        celebrateCardReveal(idx, drawCount)
        setStageCards((cards) =>
          cards.map((card, cIdx) =>
            cIdx === idx
              ? {
                  ...card,
                  charging: false,
                  locked: false,
                  flipped: true,
                  justRevealed: true,
                }
              : card,
          ),
        )
      }, flipMomentMs)

      cursorMs =
        flipMomentMs + (isFinalCard ? timing.finaleSettleMs : timing.betweenCardsMs)
    }

    // Bước 4: Fanfare tổng kết & lưu lịch sử
    scheduleTimer(() => {
      finalizeRound(drawnNames)
      timersRef.current = []
    }, cursorMs)
  }, [
    cardCount,
    clearTimers,
    finalizeRound,
    isLocked,
    phase,
    remainingNames,
    scheduleShuffleRoulette,
    scheduleTimer,
    suspenseMode,
  ])

  /** Mở 1 thẻ cụ thể khi đang ở chế độ Tự tay mở */
  const handleManualFlipCard = useCallback(
    (cardId: string) => {
      if (phase !== 'awaiting-manual' || manualCharging) return

      const cardIndex = stageCards.findIndex(
        (card) => card.id === cardId && !card.flipped,
      )
      if (cardIndex === -1) return

      spinAudio.unlock()
      setManualCharging(true)

      const alreadyFlippedCount = stageCards.filter((c) => c.flipped).length
      const totalCards = stageCards.length

      spinAudio.playCardCharge(
        MANUAL_CARD_CHARGE_MS,
        alreadyFlippedCount,
        totalCards,
      )

      setStageCards((cards) =>
        cards.map((card) =>
          card.id === cardId ? { ...card, charging: true } : card,
        ),
      )

      scheduleTimer(() => {
        spinAudio.playCardFlipReveal(alreadyFlippedCount, totalCards)
        celebrateCardReveal(cardIndex, totalCards)

        const willCompleteAll = alreadyFlippedCount + 1 >= totalCards

        setStageCards((cards) =>
          cards.map((card) =>
            card.id === cardId
              ? {
                  ...card,
                  charging: false,
                  locked: false,
                  flipped: true,
                  justRevealed: true,
                }
              : card,
          ),
        )

        if (willCompleteAll) {
          scheduleTimer(() => {
            finalizeRound(pendingDrawnRef.current)
          }, 520)
        } else {
          setManualCharging(false)
        }
      }, MANUAL_CARD_CHARGE_MS)
    },
    [finalizeRound, manualCharging, phase, scheduleTimer, stageCards],
  )

  const handleFlipNextManual = useCallback(() => {
    const nextUnflipped = stageCards.find((card) => !card.flipped)
    if (nextUnflipped) {
      handleManualFlipCard(nextUnflipped.id)
    }
  }, [handleManualFlipCard, stageCards])

  const handleRevealAllManual = useCallback(() => {
    if (phase !== 'awaiting-manual' || manualCharging) return

    const unflipped = stageCards
      .map((card, index) => ({ card, index }))
      .filter(({ card }) => !card.flipped)

    if (unflipped.length === 0) return

    spinAudio.unlock()
    setManualCharging(true)
    const alreadyFlipped = stageCards.length - unflipped.length
    const totalCards = stageCards.length

    unflipped.forEach(({ card, index }, stepIdx) => {
      scheduleTimer(() => {
        spinAudio.playCardFlipReveal(alreadyFlipped + stepIdx, totalCards)
        celebrateCardReveal(index, totalCards)
        setStageCards((cards) =>
          cards.map((item) =>
            item.id === card.id
              ? {
                  ...item,
                  charging: false,
                  locked: false,
                  flipped: true,
                  justRevealed: true,
                }
              : item,
          ),
        )
      }, stepIdx * 210)
    })

    scheduleTimer(
      () => {
        finalizeRound(pendingDrawnRef.current)
      },
      (unflipped.length - 1) * 210 + 540,
    )
  }, [finalizeRound, manualCharging, phase, scheduleTimer, stageCards])

  // Phím tắt Space để quay hoặc mở thẻ tiếp theo
  useEffect(() => {
    if (editOpen || historyOpen) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space' || event.repeat) return
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'BUTTON' ||
          target.getAttribute('role') === 'button')
      ) {
        return
      }

      event.preventDefault()
      if (phase === 'awaiting-manual') {
        handleFlipNextManual()
      } else if (!isLocked && remainingNames.length > 0) {
        handleSpin()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [
    editOpen,
    handleFlipNextManual,
    handleSpin,
    historyOpen,
    isLocked,
    phase,
    remainingNames.length,
  ])

  const handleReset = () => {
    if (isLocked) return

    spinAudio.playClick()
    clearTimers()
    busyRef.current = false
    pendingDrawnRef.current = []
    setManualCharging(false)
    setPhase('idle')
    setPickedNames(new Set())
    setHistory([])
    setCurrentRound([])
    setStageCards([])
  }

  const handleCardCountChange = (count: number) => {
    if (isLocked || phase === 'awaiting-manual') return

    spinAudio.playClick()
    setCardCount(count)
    setPhase('idle')
    setCurrentRound([])
    setStageCards([])
  }

  const handleSuspenseModeChange = (mode: SuspenseMode) => {
    if (isLocked || phase === 'awaiting-manual') return

    spinAudio.playClick()
    setSuspenseMode(mode)
  }

  const handleExcludePickedChange = (checked: boolean) => {
    if (isLocked || phase === 'awaiting-manual') return
    spinAudio.playClick()
    setExcludePicked(checked)
  }

  const handleOpenEdit = () => {
    if (isLocked) return
    spinAudio.playClick()
    setEditOpen(true)
  }

  const handleOpenSettings = () => {
    if (isLocked) return
    spinAudio.playClick()
    setSettingsOpen(true)
  }

  const handleToggleSound = () => {
    spinAudio.unlock()
    setSoundEnabled((current) => !current)
  }

  const handleToggleBgm = () => {
    spinAudio.unlock()
    setBgmEnabled((current) => !current)
  }

  const handleSaveList = (names: string[], resetAfterSave: boolean) => {
    clearTimers()
    busyRef.current = false
    pendingDrawnRef.current = []
    setManualCharging(false)
    setAllNames(names)
    setPhase('idle')
    setCurrentRound([])
    setStageCards([])

    if (resetAfterSave) {
      setPickedNames(new Set())
      setHistory([])
      return
    }

    const allowedNames = new Set(names)
    setPickedNames((current) => {
      const next = new Set<string>()
      current.forEach((name) => {
        if (allowedNames.has(name)) next.add(name)
      })
      return next
    })
  }

  const handleSavePreset = (name: string, names: string[]): string => {
    const now = Date.now()
    const preset: Preset = {
      id: createId('preset'),
      name,
      names: [...names],
      createdAt: now,
      updatedAt: now,
    }

    setPresets((current) => [...current, preset])
    return preset.id
  }

  const handleDeletePreset = (id: string) => {
    setPresets((current) => current.filter((preset) => preset.id !== id))
  }

  const showSpotlightDim =
    phase === 'shuffling' ||
    phase === 'locking' ||
    phase === 'revealing' ||
    phase === 'awaiting-manual'

  return (
    <div className="app-backdrop relative flex h-dvh max-h-dvh flex-col overflow-hidden">
      {/* Lớp tối spotlight sân khấu khi đang xáo/mở thẻ */}
      <div
        className={`stage-dimmer pointer-events-none fixed inset-0 z-10 ${
          showSpotlightDim ? 'opacity-100' : 'opacity-0'
        }`}
        aria-hidden="true"
      />

      <TopBar
        remaining={remainingNames.length}
        total={allNames.length}
        pickedCount={pickedNames.size}
        isLocked={isLocked}
        soundEnabled={soundEnabled}
        bgmEnabled={bgmEnabled}
        onReset={handleReset}
        onOpenHistory={() => setHistoryOpen(true)}
        onOpenEdit={handleOpenEdit}
        onOpenSettings={handleOpenSettings}
        onToggleSound={handleToggleSound}
        onToggleBgm={handleToggleBgm}
      />

      <main className="stage-main relative z-20 flex min-h-0 flex-1 flex-col justify-center overflow-hidden px-2.5 py-1.5 sm:px-5 sm:py-2">
        <div
          className="stage-dots pointer-events-none absolute inset-0"
          aria-hidden="true"
        />
        <div className="relative mx-auto w-full max-w-6xl">
          <CardStage
            cards={displayCards}
            excludePicked={excludePicked}
            phase={phase}
            teaserNames={teaserNames}
            activeRevealIndex={activeRevealIndex}
            isEmptyList={allNames.length === 0}
            onOpenEdit={handleOpenEdit}
            onManualFlipCard={handleManualFlipCard}
            onRevealAllManual={handleRevealAllManual}
          />
        </div>
      </main>

      <BottomControls
        cardCount={cardCount}
        onCardCountChange={handleCardCountChange}
        suspenseMode={suspenseMode}
        excludePicked={excludePicked}
        onExcludePickedChange={handleExcludePickedChange}
        phase={phase}
        isLocked={isLocked}
        canSpin={remainingNames.length > 0}
        unflippedManualCount={unflippedManualCount}
        notice={notice}
        onSpin={handleSpin}
        onFlipNextManual={handleFlipNextManual}
        onOpenSettings={handleOpenSettings}
      />

      <SettingsModal
        open={settingsOpen}
        suspenseMode={suspenseMode}
        soundEnabled={soundEnabled}
        bgmEnabled={bgmEnabled}
        isLocked={isLocked}
        onClose={() => setSettingsOpen(false)}
        onSuspenseModeChange={handleSuspenseModeChange}
        onToggleSound={handleToggleSound}
        onToggleBgm={handleToggleBgm}
      />

      <EditListModal
        open={editOpen}
        initialNames={allNames}
        presets={presets}
        onClose={() => setEditOpen(false)}
        onSave={handleSaveList}
        onSavePreset={handleSavePreset}
        onDeletePreset={handleDeletePreset}
      />

      <HistoryDrawer
        open={historyOpen}
        rounds={history}
        onClose={() => setHistoryOpen(false)}
      />
    </div>
  )
}

export default App
