import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BottomControls } from './components/BottomControls'
import { CardStage } from './components/CardStage'
import { EditListModal } from './components/EditListModal'
import { HistoryDrawer } from './components/HistoryDrawer'
import { TopBar } from './components/TopBar'
import { DEFAULT_CARD_COUNT } from './constants'
import type {
  DrawRound,
  PersistedAppState,
  Preset,
  StageCard,
  StageNotice,
} from './types'
import { spinAudio } from './utils/audio'
import { celebrate } from './utils/celebrate'
import { createId } from './utils/id'
import { secureSample } from './utils/random'
import {
  loadAppState,
  loadPresets,
  saveAppState,
  savePresets,
} from './utils/storage'

const FLIP_START_DELAY = 120
const FLIP_DURATION = 700
const FLIP_STAGGER = 150
const FLIP_SETTLE = 80

function createStageCards(names: readonly string[]): StageCard[] {
  return names.map((name) => ({
    id: createId('card'),
    name,
    flipped: false,
    delay: 0,
  }))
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
  const [excludePicked, setExcludePicked] = useState<boolean>(
    initialState.excludePicked,
  )
  const [soundEnabled, setSoundEnabled] = useState<boolean>(
    initialState.soundEnabled,
  )
  const [presets, setPresets] = useState<Preset[]>(loadPresets)
  const [stageCards, setStageCards] = useState<StageCard[]>(() =>
    initialState.currentRound.map((name) => ({
      id: createId('card'),
      name,
      flipped: true,
      delay: 0,
    })),
  )
  const [isSpinning, setIsSpinning] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)

  const timersRef = useRef<number[]>([])
  const spinningRef = useRef(false)

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer))
    timersRef.current = []
  }, [])

  useEffect(() => {
    return () => clearTimers()
  }, [clearTimers])

  useEffect(() => {
    spinAudio.setEnabled(soundEnabled)
  }, [soundEnabled])

  useEffect(() => {
    return () => spinAudio.stopAll()
  }, [])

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

    if (remainingNames.length === 0) {
      return {
        tone: 'warning',
        message: 'Đã hết danh sách - Bấm Đặt lại lượt.',
      }
    }

    if (remainingNames.length < cardCount) {
      return {
        tone: 'info',
        message: `Chỉ còn ${remainingNames.length} người, sẽ lật ${remainingNames.length} thẻ thay vì ${cardCount}.`,
      }
    }

    return null
  }, [allNames.length, cardCount, remainingNames.length])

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
      delay: 0,
    }))
  }, [cardCount, remainingNames.length, stageCards])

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
    }
    saveAppState(state)
  }, [
    allNames,
    cardCount,
    currentRound,
    excludePicked,
    history,
    pickedNames,
    soundEnabled,
  ])

  useEffect(() => {
    savePresets(presets)
  }, [presets])

  useEffect(() => {
    if (!editOpen && !historyOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [editOpen, historyOpen])

  const handleSpin = () => {
    if (spinningRef.current || isSpinning || remainingNames.length === 0) return

    clearTimers()
    spinningRef.current = true

    const drawCount = Math.min(cardCount, remainingNames.length)
    const drawnNames = secureSample(remainingNames, drawCount)
    const newCards = createStageCards(drawnNames)

    setIsSpinning(true)
    setStageCards(newCards)

    const totalAnimationTime =
      FLIP_START_DELAY +
      FLIP_DURATION +
      Math.max(0, drawCount - 1) * FLIP_STAGGER +
      FLIP_SETTLE

    spinAudio.playSpin({
      cardCount: drawCount,
      startDelayMs: FLIP_START_DELAY,
      staggerMs: FLIP_STAGGER,
      durationMs: totalAnimationTime,
    })

    const flipTimer = window.setTimeout(() => {
      setStageCards(
        newCards.map((card, index) => ({
          ...card,
          flipped: true,
          delay: index * FLIP_STAGGER,
        })),
      )
    }, FLIP_START_DELAY)

    const doneTimer = window.setTimeout(() => {
      setIsSpinning(false)
      spinningRef.current = false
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
      celebrate()
      timersRef.current = []
    }, totalAnimationTime)

    timersRef.current = [flipTimer, doneTimer]
  }

  const handleReset = () => {
    if (isSpinning) return

    clearTimers()
    setPickedNames(new Set())
    setHistory([])
    setCurrentRound([])
    setStageCards([])
  }

  const handleCardCountChange = (count: number) => {
    if (isSpinning) return

    setCardCount(count)
    setCurrentRound([])
    setStageCards([])
  }

  const handleExcludePickedChange = (checked: boolean) => {
    if (isSpinning) return
    setExcludePicked(checked)
  }

  const handleOpenEdit = () => {
    if (isSpinning) return
    setEditOpen(true)
  }

  const handleToggleSound = () => {
    setSoundEnabled((current) => !current)
  }

  const handleSaveList = (names: string[], resetAfterSave: boolean) => {
    setAllNames(names)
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

  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar
        remaining={remainingNames.length}
        total={allNames.length}
        pickedCount={pickedNames.size}
        isSpinning={isSpinning}
        soundEnabled={soundEnabled}
        onReset={handleReset}
        onOpenHistory={() => setHistoryOpen(true)}
        onOpenEdit={handleOpenEdit}
        onToggleSound={handleToggleSound}
      />

      <main className="relative flex flex-1 flex-col justify-center px-3 py-3 sm:px-6 sm:py-8">
        <div
          className="stage-dots pointer-events-none absolute inset-0"
          aria-hidden="true"
        />
        <div className="relative mx-auto w-full max-w-6xl">
          <CardStage
            cards={displayCards}
            excludePicked={excludePicked}
            isSpinning={isSpinning}
            isEmptyList={allNames.length === 0}
            onOpenEdit={handleOpenEdit}
          />
        </div>
      </main>

      <div className="h-60 sm:hidden" aria-hidden="true" />

      <BottomControls
        cardCount={cardCount}
        onCardCountChange={handleCardCountChange}
        excludePicked={excludePicked}
        onExcludePickedChange={handleExcludePickedChange}
        isSpinning={isSpinning}
        canSpin={remainingNames.length > 0}
        notice={notice}
        onSpin={handleSpin}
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
