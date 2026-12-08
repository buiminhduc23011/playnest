import { ChevronLeft, Star, Volume2, VolumeX } from 'lucide-react';
import { useKidStore } from '../../store/useKidStore';
import { useSoundEffects } from '../../hooks/useSoundEffects';
import { PlayNavigation } from './PlayNavigation';

export function Navbar({ onOpenProfileSelector }: { onOpenProfileSelector: () => void }) {
  const { activeProfile, soundEnabled, toggleSound, setRoute } = useKidStore();
  const { playClick, playStart } = useSoundEffects();
  const changeSound = () => {
    toggleSound();
    if (useKidStore.getState().soundEnabled) playStart();
  };
  const goHome = () => { playClick(); setRoute('home'); };
  return (
    <header className="app-header">
      <div className="header-inner">
        <button type="button" className="brand" onClick={goHome} aria-label="Bé Xoài · Sân chơi">
          <img src="/play/mango.webp" alt="" /><span>Bé Xoài<span className="brand-dot">.</span></span>
        </button>
        <button type="button" className="back-to-play" onClick={goHome}><ChevronLeft size={20} /> Sân chơi</button>
        <PlayNavigation />
        <div className="header-actions">
          {activeProfile && (
            <button type="button" className="star-wallet" aria-label={`${activeProfile.totalStars} sao, mở tủ đồ`}
              onClick={() => { playClick(); setRoute('shop'); }}>
              <Star size={19} fill="#ffc748" stroke="#b77b17" /> {activeProfile.totalStars}
            </button>
          )}
          <button type="button" className="sound-control" onClick={changeSound}
            aria-label="Âm thanh" aria-pressed={soundEnabled} title={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}>
            {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
            {!soundEnabled && <span className="sound-prompt">Bật tiếng</span>}
          </button>
          {activeProfile && (
            <button type="button" className="profile-control" aria-label={`Hồ sơ của ${activeProfile.displayName}`}
              onClick={() => { playClick(); onOpenProfileSelector(); }}>
              {activeProfile.avatarEmoji === '🥭' ? <img src="/play/mango.webp" alt="" /> : activeProfile.avatarEmoji}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
