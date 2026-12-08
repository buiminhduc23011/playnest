import type {
  GameResultResponse,
  KidProfile,
  LeaderboardEntry,
  QuizQuestion,
  WheelConfig,
  WheelSegment,
} from '../types';

const defaultHost =
  typeof window !== 'undefined' && window.location.hostname
    ? window.location.hostname
    : 'localhost';

const API_BASE =
  import.meta.env.VITE_API_URL || `http://${defaultHost}:5000/api`;

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
    ...options,
  });

  if (!res.ok) {
    let msg = `Lỗi máy chủ (${res.status})`;
    try {
      const err = await res.json();
      if (err?.message) msg = err.message;
    } catch {
      // ignore
    }
    throw new Error(msg);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}

export const api = {
  // Profiles
  getProfiles: () => request<KidProfile[]>('/profiles'),

  createProfile: (payload: {
    displayName: string;
    avatarEmoji: string;
    ageGroup: 1 | 2;
  }) =>
    request<KidProfile>('/profiles', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteProfile: (id: string) =>
    request<void>(`/profiles/${id}`, {
      method: 'DELETE',
    }),

  updateAvatar: (id: string, avatarEmoji: string) =>
    request<KidProfile>(`/profiles/${id}/avatar`, {
      method: 'PUT',
      body: JSON.stringify({ avatarEmoji }),
    }),

  unlockAvatar: (id: string, avatarEmoji: string, cost: number) =>
    request<KidProfile>(`/profiles/${id}/unlock`, {
      method: 'POST',
      body: JSON.stringify({ avatarEmoji, cost }),
    }),

  spendStars: (id: string, amount: number, reason: string) =>
    request<KidProfile>(`/profiles/${id}/spend-stars`, {
      method: 'POST',
      body: JSON.stringify({ amount, reason }),
    }),

  earnStars: (id: string, amount: number, reason: string) =>
    request<KidProfile>(`/profiles/${id}/earn-stars`, {
      method: 'POST',
      body: JSON.stringify({ amount, reason }),
    }),

  // Games & Leaderboard
  submitGameResult: (payload: {
    kidProfileId: string;
    gameType: string;
    score: number;
    starsEarned: number;
    durationSeconds: number;
  }) =>
    request<GameResultResponse>('/games/result', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getLeaderboard: (gameType: string) =>
    request<LeaderboardEntry[]>(
      `/games/leaderboard?gameType=${encodeURIComponent(gameType)}`
    ),

  // Lucky Wheel
  getWheelConfigs: () => request<WheelConfig[]>('/wheel/configs'),

  updateWheelConfig: (
    id: string,
    payload: {
      title: string;
      segments: WheelSegment[];
      isDefault?: boolean;
    }
  ) =>
    request<WheelConfig>(`/wheel/configs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  // Quiz
  getQuizQuestions: (ageGroup: number, count = 10) =>
    request<QuizQuestion[]>(
      `/quiz/questions?ageGroup=${ageGroup}&count=${count}`
    ),
};
