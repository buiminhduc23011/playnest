export interface WheelSegment {
  id: string
  label: string
  emoji: string
  color: string
}

export interface WheelPreset {
  id: string
  title: string
  segments: WheelSegment[]
}

export interface PersistedWheelState {
  version: 1
  wheels: WheelPreset[]
  selectedWheelId: string
  soundEnabled: boolean
}
