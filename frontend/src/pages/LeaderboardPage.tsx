import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Star, Trophy } from 'lucide-react';
import { api } from '../services/api';
import { ToyButton } from '../components/ui/ToyButton';

const GAME_TABS = [
  { key: 'all', label: '🌟 Tất cả' },
  { key: 'MemoryMatch', label: '🃏 Lật Thẻ' },
  { key: 'WhackAMole', label: '🔨 Đập Chuột' },
  { key: 'MathDash', label: '🧮 Toán Siêu Tốc' },
  { key: 'KidsQuiz', label: '💡 Đố Vui' },
  { key: 'LuckyWheel', label: '🎡 Vòng Quay' },
];

const GAME_NAME_MAP: Record<string, string> = {
  LuckyWheel: 'Vòng Quay May Mắn',
  MemoryMatch: 'Lật Thẻ Trí Nhớ',
  WhackAMole: 'Đập Chuột & Bắt Sao',
  MathDash: 'Toán Học Siêu Tốc',
  KidsQuiz: 'Đố Vui Emoji',
};

export const LeaderboardPage: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState('all');

  const { data: entries = [], isLoading } = useQuery({
    queryKey: ['leaderboard', selectedTab],
    queryFn: () => api.getLeaderboard(selectedTab),
  });

  const renderMedal = (rank: number) => {
    if (rank === 1) return <span className="text-3xl">🥇</span>;
    if (rank === 2) return <span className="text-3xl">🥈</span>;
    if (rank === 3) return <span className="text-3xl">🥉</span>;
    return (
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 font-black text-slate-600">
        #{rank}
      </span>
    );
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="mb-6 text-center">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-amber-100 text-amber-500 mb-3 border-2 border-amber-300">
          <Trophy className="h-9 w-9" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-800">
          🏆 Bảng Xếp Hạng Siêu Sao
        </h1>
        <p className="mt-1 text-base font-bold text-slate-500">
          Top 10 điểm số cao nhất của các bé trong Tiny Arcade!
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="mb-6 flex flex-wrap justify-center gap-2">
        {GAME_TABS.map((tab) => (
          <ToyButton
            key={tab.key}
            size="sm"
            color={selectedTab === tab.key ? 'orange' : 'white'}
            onClick={() => setSelectedTab(tab.key)}
          >
            {tab.label}
          </ToyButton>
        ))}
      </div>

      {/* List */}
      <div className="rounded-3xl bg-white p-5 sm:p-6 shadow-xl border-4 border-amber-200">
        {isLoading ? (
          <div className="py-12 text-center font-extrabold text-sky-600">
            Đang tải bảng xếp hạng...
          </div>
        ) : entries.length === 0 ? (
          <div className="py-14 text-center">
            <div className="text-6xl mb-3">🎮</div>
            <p className="text-xl font-black text-slate-700">
              Chưa có kỷ lục nào ở mục này!
            </p>
            <p className="mt-1 font-bold text-slate-400">
              Hãy chơi ngay một ván để trở thành người đầu tiên lên bảng vàng nhé!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {entries.map((entry) => (
              <div
                key={`${entry.kidProfileId}-${entry.rank}-${entry.playedAt}`}
                className={[
                  'flex items-center justify-between gap-3 rounded-2xl border-2 p-3.5 transition-all',
                  entry.rank === 1
                    ? 'bg-amber-50 border-amber-300'
                    : entry.rank === 2
                      ? 'bg-slate-50 border-slate-300'
                      : entry.rank === 3
                        ? 'bg-orange-50 border-orange-200'
                        : 'bg-white border-slate-100',
                ].join(' ')}
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 flex justify-center">
                    {renderMedal(entry.rank)}
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-xs text-3xl border border-slate-100">
                    {entry.avatarEmoji}
                  </div>
                  <div>
                    <div className="text-lg font-black text-slate-800">
                      {entry.displayName}
                    </div>
                    <div className="text-xs font-bold text-slate-500">
                      {GAME_NAME_MAP[entry.gameType] ?? entry.gameType} •{' '}
                      {entry.durationSeconds}s
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-2xl font-black text-sky-600">
                      {entry.score}
                    </div>
                    <div className="flex items-center justify-end gap-1 text-xs font-extrabold text-amber-600">
                      <Star className="h-3.5 w-3.5 fill-amber-400" />+
                      {entry.starsEarned} Sao
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
