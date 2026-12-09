export type SuspenseMode = 'fast' | 'suspense' | 'dramatic' | 'manual'

export type DrawPhase =
  | 'idle'
  | 'shuffling'
  | 'locking'
  | 'revealing'
  | 'awaiting-manual'
  | 'revealed'

export interface DrawRound {
  id: string
  drawnAt: number
  names: string[]
}

export interface Preset {
  id: string
  name: string
  names: string[]
  createdAt: number
  updatedAt: number
}

export interface StageCard {
  id: string
  name: string
  flipped: boolean
  charging: boolean
  locked: boolean
  justRevealed: boolean
  delay: number
}

export interface StageNotice {
  tone: 'info' | 'warning' | 'muted'
  message: string
}

export interface PersistedAppState {
  version: 1
  allNames: string[]
  pickedNames: string[]
  history: DrawRound[]
  currentRound: string[]
  cardCount: number
  excludePicked: boolean
  soundEnabled: boolean
  bgmEnabled: boolean
  suspenseMode: SuspenseMode
}
