import {
  MAX_SEGMENTS,
  MIN_SEGMENTS,
  STORAGE_KEY,
} from '../constants'
import type { PersistedWheelState, WheelPreset, WheelSegment } from '../types'
import { createId } from './id'

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function cleanSegment(value: unknown, index: number): WheelSegment | null {
  if (!isRecord(value)) return null

  const label = typeof value.label === 'string' ? value.label.trim() : ''
  if (!label) return null

  const emoji = typeof value.emoji === 'string' && value.emoji.trim()
    ? value.emoji.trim().slice(0, 8)
    : '🎁'
  const color = typeof value.color === 'string' && HEX_COLOR.test(value.color)
    ? value.color
    : '#FFD93D'

  return {
    id: typeof value.id === 'string' && value.id ? value.id : `segment-${index}-${createId('s')}`,
    label: label.slice(0, 60),
    emoji,
    color,
  }
}

function cleanWheel(value: unknown, index: number): WheelPreset | null {
  if (!isRecord(value)) return null

  const segments = Array.isArray(value.segments)
    ? value.segments
        .map((segment, segmentIndex) => cleanSegment(segment, segmentIndex))
        .filter((segment): segment is WheelSegment => segment !== null)
        .slice(0, MAX_SEGMENTS)
    : []

  if (segments.length < MIN_SEGMENTS) return null

  const title = typeof value.title === 'string' ? value.title.trim() : ''

  return {
    id: typeof value.id === 'string' && value.id ? value.id : `wheel-${index}-${createId('w')}`,
    title: (title || `Vòng quay ${index + 1}`).slice(0, 50),
    segments,
  }
}

export function cloneWheels(wheels: readonly WheelPreset[]): WheelPreset[] {
  return wheels.map((wheel) => ({
    ...wheel,
    segments: wheel.segments.map((segment) => ({ ...segment })),
  }))
}

function createDefaultState(defaultWheels: WheelPreset[]): PersistedWheelState {
  const wheels = cloneWheels(defaultWheels)
  const preferredWheel =
    wheels.find((wheel) => wheel.id === 'chores') ?? wheels[0]
  return {
    version: 1,
    wheels,
    selectedWheelId: preferredWheel?.id ?? '',
    soundEnabled: true,
  }
}

export function loadState(defaultWheels: WheelPreset[]): PersistedWheelState {
  const fallback = createDefaultState(defaultWheels)

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw === null) return fallback

    const parsed: unknown = JSON.parse(raw)
    if (!isRecord(parsed)) return fallback

    const wheels = Array.isArray(parsed.wheels)
      ? parsed.wheels
          .map((wheel, index) => cleanWheel(wheel, index))
          .filter((wheel): wheel is WheelPreset => wheel !== null)
      : []

    if (wheels.length === 0) return fallback

    const requestedId = typeof parsed.selectedWheelId === 'string'
      ? parsed.selectedWheelId
      : ''
    const selectedWheelId = wheels.some((wheel) => wheel.id === requestedId)
      ? requestedId
      : wheels[0].id

    return {
      version: 1,
      wheels,
      selectedWheelId,
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
    }
  } catch {
    return fallback
  }
}

export function saveState(state: PersistedWheelState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Trình duyệt có thể chặn localStorage (chế độ riêng tư / hết dung lượng).
  }
}
