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
}
