import {
  CARD_COUNT_OPTIONS,
  DEFAULT_CARD_COUNT,
  DEFAULT_SUSPENSE_MODE,
  SAMPLE_NAMES,
  SAMPLE_PRESET_NAME,
  STORAGE_KEYS,
  SUSPENSE_MODE_OPTIONS,
} from '../constants'
import type {
  DrawRound,
  PersistedAppState,
  Preset,
  SuspenseMode,
} from '../types'
import { createId } from './id'
import { normalizeName } from './parser'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function toStringArray(value: unknown): string[] | null {
  if (!Array.isArray(value)) return null

  return value
    .filter((item): item is string => typeof item === 'string')
    .map(normalizeName)
    .filter((item) => item.length > 0)
}

function toRound(value: unknown): DrawRound | null {
  if (!isRecord(value)) return null

  const names = toStringArray(value.names)
  if (!names || names.length === 0) return null

  return {
    id: typeof value.id === 'string' ? value.id : createId('round'),
    drawnAt:
      typeof value.drawnAt === 'number' && Number.isFinite(value.drawnAt)
        ? value.drawnAt
        : Date.now(),
    names,
  }
}

function isSuspenseMode(value: unknown): value is SuspenseMode {
  return (
    typeof value === 'string' &&
    SUSPENSE_MODE_OPTIONS.some((option) => option.value === value)
  )
}

export function createDefaultState(): PersistedAppState {
  return {
    version: 1,
    allNames: [...SAMPLE_NAMES],
    pickedNames: [],
    history: [],
    currentRound: [],
    cardCount: DEFAULT_CARD_COUNT,
    excludePicked: true,
    soundEnabled: true,
    bgmEnabled: true,
    suspenseMode: DEFAULT_SUSPENSE_MODE,
  }
}

export function loadAppState(): PersistedAppState {
  const fallback = createDefaultState()

  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.state)
    if (raw === null) return fallback

    const parsed: unknown = JSON.parse(raw)
    if (!isRecord(parsed)) return fallback

    const allNames = toStringArray(parsed.allNames)
    const pickedNames = toStringArray(parsed.pickedNames)
    const currentRound = toStringArray(parsed.currentRound)
    const history = Array.isArray(parsed.history)
      ? parsed.history
          .map(toRound)
          .filter((round): round is DrawRound => round !== null)
      : []

    const cardCount =
      typeof parsed.cardCount === 'number' &&
      (CARD_COUNT_OPTIONS as readonly number[]).includes(parsed.cardCount)
        ? parsed.cardCount
        : DEFAULT_CARD_COUNT

    return {
      version: 1,
      allNames: allNames ?? fallback.allNames,
      pickedNames: pickedNames ?? [],
      history,
      currentRound: currentRound ?? [],
      cardCount,
      excludePicked:
        typeof parsed.excludePicked === 'boolean' ? parsed.excludePicked : true,
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      bgmEnabled:
        typeof parsed.bgmEnabled === 'boolean' ? parsed.bgmEnabled : true,
      suspenseMode: isSuspenseMode(parsed.suspenseMode)
        ? parsed.suspenseMode
        : DEFAULT_SUSPENSE_MODE,
    }
  } catch {
    return fallback
  }
}

export function saveAppState(state: PersistedAppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.state, JSON.stringify(state))
  } catch {
    // Trình duyệt có thể chặn localStorage (chế độ riêng tư / hết dung lượng).
  }
}

function createDefaultPreset(): Preset {
  const now = Date.now()

  return {
    id: createId('preset'),
    name: SAMPLE_PRESET_NAME,
    names: [...SAMPLE_NAMES],
    createdAt: now,
    updatedAt: now,
  }
}

function toPreset(value: unknown): Preset | null {
  if (!isRecord(value)) return null

  const names = toStringArray(value.names)
  const name = typeof value.name === 'string' ? value.name.trim() : ''
  if (!names || name.length === 0) return null

  return {
    id: typeof value.id === 'string' ? value.id : createId('preset'),
    name,
    names,
    createdAt:
      typeof value.createdAt === 'number' && Number.isFinite(value.createdAt)
        ? value.createdAt
        : Date.now(),
    updatedAt:
      typeof value.updatedAt === 'number' && Number.isFinite(value.updatedAt)
        ? value.updatedAt
        : Date.now(),
  }
}

export function loadPresets(): Preset[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.presets)
    if (raw === null) return [createDefaultPreset()]

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return [createDefaultPreset()]

    return parsed
      .map(toPreset)
      .filter((preset): preset is Preset => preset !== null)
  } catch {
    return [createDefaultPreset()]
  }
}

export function savePresets(presets: readonly Preset[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.presets, JSON.stringify(presets))
  } catch {
    // Bỏ qua khi localStorage không khả dụng.
  }
}
