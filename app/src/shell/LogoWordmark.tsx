import { useRef } from 'react';
import { LogoMark } from '@/components/icons/LogoMark';
import { usePlayer } from '@/state/player';
import { useMarkWave } from './markWave';

/**
 * The sidebar wordmark: the N and the word, with the mark's three ribbons
 * rippling while a track plays.
 *
 * The mark itself holds its place - no drift, no rotation, no scale. The wave
 * lives inside the N, in its three strokes, and it is driven by the playback
 * state rather than by CSS, so it can follow the music and settle to the still
 * mark when the music stops. See markWave.ts for the motion and its limits.
 */
export function LogoWordmark({ size = 22 }: { size?: number }) {
  const mark = useRef<HTMLSpanElement>(null);
  const playing = usePlayer((s) => s.status === 'playing' || s.status === 'buffering');
  useMarkWave(mark, playing);
  return (
    <span className="nuta-wordmark" aria-label="Nuta">
      <span className="nuta-wordmark-mark" ref={mark}>
        <LogoMark size={size} />
      </span>
      <span className="nuta-wordmark-tail">uta</span>
    </span>
  );
}
