export interface KidProfile {
  id: string;
  displayName: string;
  avatarEmoji: string;
  ageGroup: 1 | 2;
  totalStars: number;
  unlockedAvatars: string[];
  createdAt: string;
}

export interface WheelSegment {
  id: string;
  label: string;
  color: string;
  emoji: string;
  weight: number;
  starReward?: number;
}

export interface WheelConfig {
  id: string;
  title: string;
  segments: WheelSegment[];
  isDefault: boolean;
}

export interface QuizQuestion {
  id: number;
  ageGroup: number;
  category: string;
  questionText: string;
  mediaEmoji: string;
  options: string[];
  correctIndex: number;
}

export interface GameResultResponse {
  scoreId: string;
  starsEarned: number;
  newTotalStars: number;
}

export interface LeaderboardEntry {
  rank: number;
  kidProfileId: string;
  displayName: string;
  avatarEmoji: string;
  gameType: string;
  score: number;
  starsEarned: number;
  durationSeconds: number;
  playedAt: string;
}

export const GAME_ROUTES = [
  'home', 'lucky-wheel', 'memory-match', 'whack-a-mole', 'math-dash',
  'kids-quiz', 'bubble-pop', 'animal-piano', 'magic-canvas', 'badges', 'shop', 'leaderboard',
] as const;

export type GameRoute = typeof GAME_ROUTES[number];

export type GameTypeKey =
  | 'LuckyWheel'
  | 'MemoryMatch'
  | 'WhackAMole'
  | 'MathDash'
  | 'KidsQuiz'
  | 'BubblePop'
  | 'AnimalPiano'
  | 'MagicCanvas';
