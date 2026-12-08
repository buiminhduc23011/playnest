import type { CSSProperties } from 'react';
import { Play } from 'lucide-react';
import { useSoundEffects } from '../../hooks/useSoundEffects';

interface GameCardProps {
  title: string;
  category: string;
  art: string;
  color: string;
  ink: string;
  onPlay: () => void;
}

export function GameCard({ title, category, art, color, ink, onPlay }: GameCardProps) {
  const { playClick } = useSoundEffects();
  return (
    <button
      type="button"
      className="game-tile"
      style={{ '--tile-color': color, '--tile-ink': ink } as CSSProperties}
      onClick={() => { playClick(); onPlay(); }}
    >
      <span className={`tile-picture picture-${art}`} aria-hidden="true">
        <span className="tile-spark spark-one">✦</span>
        <span className="tile-spark spark-two">✧</span>
        {art === 'memory' ? (
          <span className="memory-art"><img src="/play/strawberry.webp" alt="" /></span>
        ) : (
          <img className="tile-object" src={`/play/${art}.webp`} alt="" />
        )}
        {art === 'piano' && <img className="tile-extra" src="/play/notes.webp" alt="" />}
        {art === 'rabbit' && <img className="tile-extra" src="/play/carrot.webp" alt="" />}
      </span>
      <span className="tile-caption">
        <span className="tile-text">
          <span className="tile-title">{title}</span>
          <span className="tile-category">{category}</span>
        </span>
        <span className="tile-play" aria-hidden="true"><Play size={16} fill="currentColor" /></span>
      </span>
    </button>
  );
}
