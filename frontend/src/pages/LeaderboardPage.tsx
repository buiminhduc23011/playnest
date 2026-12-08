import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Star, Trophy } from 'lucide-react';
import { api } from '../services/api';
import { ToyButton } from '../components/ui/ToyButton';

const GAME_TABS = [
  { key: 'all', label: '🌟 Tất cả' },
  { key: 'BubblePop', label: '🫧 Bong Bóng' },
  { key: 'AnimalPiano', label: '🎹 Đàn Nhạc' },
  { key: 'MagicCanvas', label: '🎨 Vẽ Tranh' },
  { key: 'MemoryMatch', label: '🃏 Lật Thẻ' },
  { key: 'WhackAMole', label: '🔨 Bắt Thỏ' },
  { key: 'MathDash', label: '🧮 Toán Vui' },
  { key: 'KidsQuiz', label: '💡 Đố Vui' },
  { key: 'LuckyWheel', label: '🎡 Vòng Quay' },
];

const GAME_NAME_MAP: Record<string, string> = {
  LuckyWheel: 'Vòng Quay May Mắn',
  MemoryMatch: 'Lật Thẻ Trí Nhớ',
  WhackAMole: 'Bắt Thỏ & Hái Sao',
  MathDash: 'Toán Học Kẹo Ngọt',
  KidsQuiz: 'Đố Vui Cổ Tích & Emoji',
  BubblePop: 'Bong Bóng Xoài Diệu Kỳ',
  AnimalPiano: 'Đàn Nhạc Thú Cưng',
  MagicCanvas: 'Xưởng Vẽ & Sticker',
};

export const LeaderboardPage: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState('all');

  const { data: entries = [], isLoading } = useQuery({
    queryKey: ['leaderboard', selectedTab],
    queryFn: () => api.getLeaderboard(selectedTab),
    retry: 1,
  });

  const renderMedal = (rank: number) => {
    if (rank === 1) return <span className="text-2xl sm:text-3xl">🥇</span>;
    if (rank === 2) return <span className="text-2xl sm:text-3xl">🥈</span>;
    if (rank === 3) return <span className="text-2xl sm:text-3xl">🥉</span>;
    return (
      <span className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-pink-50 font-black text-sm text-pink-600">
        #{rank}
      </span>
    );
  };

  return (
    <div className="mx-auto max-w-4xl px-3 sm:px-4 py-4 sm:py-6">
      <div className="mb-5 text-center">
        <div className="inline-flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-3xl bg-amber-100 text-amber-500 mb-2.5 border-2 border-amber-300">
          <Trophy className="h-8 w-8 sm:h-9 sm:w-9" />
        </div>
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-800">
          🏆 Bảng Vàng Kỷ Lục Của Bé Xoài
        </h1>
        <p className="mt-1 text-sm sm:text-base font-bold text-slate-500">
          Top 10 thành tích xuất sắc nhất trong khu vui chơi!
        </p>
      </div>

      {/* Horizontal scrollable filter tabs on Phone, centered wrap on Tablet/Desktop */}
      <div className="mb-5 flex gap-2 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:justify-center">
        {GAME_TABS.map((tab) => (
          <ToyButton
            key={tab.key}
            size="sm"
            color={selectedTab === tab.key ? 'pink' : 'white'}
            onClick={() => setSelectedTab(tab.key)}
            className="shrink-0"
          >
            {tab.label}
          </ToyButton>
        ))}
      </div>

      {/* List */}
      <div className="rounded-3xl bg-white p-4 sm:p-6 shadow-xl border-4 border-pink-200">
        {isLoading ? (
          <div className="py-12 text-center font-extrabold text-pink-600">
            Đang tải bảng vàng...
          </div>
        ) : entries.length === 0 ? (
          <div className="py-12 text-center">
            <div className="text-6xl mb-3">🥭👑</div>
            <p className="text-lg sm:text-xl font-black text-slate-700">
              Chưa có kỷ lục nào ở mục này!
            </p>
            <p className="mt-1 text-sm sm:text-base font-bold text-slate-400">
              Bé Xoài hãy chơi ngay một ván để ghi tên lên vị trí Quán Quân nhé!
            </p>
          </div>
        ) : (
          <div className="space-y-2.5 sm:space-y-3">
            {entries.map((entry) => (
              <div
                key={`${entry.kidProfileId}-${entry.rank}-${entry.playedAt}`}
                className={[
                  'flex items-center justify-between gap-2.5 sm:gap-3 rounded-2xl border-2 p-3 sm:p-3.5 transition-all',
                  entry.rank === 1
                    ? 'bg-amber-50 border-amber-300'
                    : entry.rank === 2
                      ? 'bg-pink-50/50 border-pink-200'
                      : entry.rank === 3
                        ? 'bg-orange-50 border-orange-200'
                        : 'bg-white border-slate-100',
                ].join(' ')}
              >
                <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
                  <div className="w-8 sm:w-10 shrink-0 flex justify-center">
                    {renderMedal(entry.rank)}
                  </div>
                  <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl bg-white shadow-xs text-2xl sm:text-3xl border border-pink-100">
                    {entry.avatarEmoji}
                  </div>
                  <div className="min-w-0">
                    <div className="text-base sm:text-lg font-black text-slate-800 truncate">
                      {entry.displayName}
                    </div>
                    <div className="text-[11px] sm:text-xs font-bold text-slate-500 truncate">
                      {GAME_NAME_MAP[entry.gameType] ?? entry.gameType} •{' '}
                      {entry.durationSeconds}s
                    </div>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <div className="text-xl sm:text-2xl font-black text-pink-600">
                    {entry.score}
                  </div>
                  <div className="flex items-center justify-end gap-1 text-[11px] sm:text-xs font-extrabold text-amber-600">
                    <Star className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-amber-400" />
                    +{entry.starsEarned} Sao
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
