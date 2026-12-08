import React from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag, Sparkles, Star, Trophy } from 'lucide-react';
import { useKidStore } from '../store/useKidStore';
import { GameCard } from '../components/ui/GameCard';
import { ToyButton } from '../components/ui/ToyButton';

export const HomeHub: React.FC = () => {
  const { activeProfile, setRoute } = useKidStore();

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
      {/* Welcome Hero Banner */}
      <motion.div
        initial={{ y: 12, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-sky-500 via-indigo-500 to-violet-500 p-6 sm:p-8 text-white shadow-xl border-b-[6px] border-indigo-700"
      >
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/15 blur-md" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-24 w-24 rounded-full bg-amber-300/20 blur-md" />

        <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4 text-center sm:text-left">
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ repeat: Infinity, duration: 2.6, ease: 'easeInOut' }}
              className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-white/20 text-5xl shadow-inner backdrop-blur-xs border-2 border-white/30"
            >
              {activeProfile?.avatarEmoji ?? '🎮'}
            </motion.div>
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-extrabold uppercase tracking-wider">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                Chào mừng đến Tiny Arcade
              </div>
              <h1 className="mt-1.5 text-3xl sm:text-4xl font-black">
                Xin chào, {activeProfile?.displayName ?? 'Bé Yêu'}! 👋
              </h1>
              <p className="mt-1 text-base font-bold text-white/90">
                Chọn một trò chơi vui nhộn bên dưới để tích thật nhiều Sao vàng đổi quà nhé!
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <div className="flex items-center gap-2 rounded-2xl bg-amber-400 px-5 py-3 text-amber-950 font-black text-xl shadow-md border-b-4 border-amber-600">
              <Star className="h-6 w-6 fill-white text-white" />
              {activeProfile?.totalStars ?? 0} Sao
            </div>
            <ToyButton color="pink" onClick={() => setRoute('shop')}>
              <ShoppingBag className="h-5 w-5" />
              Đổi Avatar
            </ToyButton>
            <ToyButton color="yellow" onClick={() => setRoute('leaderboard')}>
              <Trophy className="h-5 w-5" />
              Xếp Hạng
            </ToyButton>
          </div>
        </div>
      </motion.div>

      {/* 5 Mini-Games Grid */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-2xl font-black text-slate-800">
          🕹️ 5 Trò Chơi Mini Siêu Vui
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <GameCard
          title="Vòng Quay May Mắn"
          subtitle="Quay vòng kỳ diệu nhận phần thưởng bất ngờ và cộng Sao liền tay!"
          emoji="🎡"
          badge="May Mắn"
          gradientClass="bg-gradient-to-br from-orange-400 to-rose-500"
          borderClass="border-rose-700"
          onPlay={() => setRoute('lucky-wheel')}
        />

        <GameCard
          title="Lật Thẻ Trí Nhớ"
          subtitle="Lật mở các cặp hình 3D siêu cute: Động vật, Trái cây và Vũ trụ."
          emoji="🃏"
          badge="Trí Nhớ"
          gradientClass="bg-gradient-to-br from-sky-400 to-blue-600"
          borderClass="border-blue-800"
          onPlay={() => setRoute('memory-match')}
        />

        <GameCard
          title="Đập Chuột & Bắt Sao"
          subtitle="Phản xạ cực nhanh trong 60 giây! Bắt 🐭 🐰 ⭐ và tránh quả bom 💣."
          emoji="🔨"
          badge="Phản Xạ"
          gradientClass="bg-gradient-to-br from-emerald-400 to-teal-600"
          borderClass="border-teal-800"
          onPlay={() => setRoute('whack-a-mole')}
        />

        <GameCard
          title="Toán Học Siêu Tốc"
          subtitle="Tính nhẩm cộng trừ nhân chia cực nhanh, giữ chuỗi Streak bùng cháy!"
          emoji="🧮"
          badge="Toán Học"
          gradientClass="bg-gradient-to-br from-violet-400 to-purple-600"
          borderClass="border-purple-800"
          onPlay={() => setRoute('math-dash')}
        />

        <GameCard
          title="Đố Vui Emoji"
          subtitle="Khám phá thế giới Động vật, Vũ trụ, Khoa học với trợ giúp 50/50!"
          emoji="💡"
          badge="Đố Vui"
          gradientClass="bg-gradient-to-br from-pink-400 to-fuchsia-600"
          borderClass="border-fuchsia-800"
          onPlay={() => setRoute('kids-quiz')}
        />
      </div>
    </div>
  );
};
