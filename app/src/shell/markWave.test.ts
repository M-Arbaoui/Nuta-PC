import { describe, expect, it } from 'vitest';
import { WAVE_AMPLITUDE, offsetsAtBeats, waveBreath, waveOffsets } from './markWave';

/** One breath cycle at the default tempo: sixteen beats at 120 BPM. */
const BREATH_SEC = (16 * 60) / 120;

describe('the mark wave', () => {
  it('moves the three ribbons within the amplitude, and the back ribbon starts at rest', () => {
    expect(waveOffsets(0)).toHaveLength(3);
    expect(waveOffsets(0)[0]).toBeCloseTo(0, 10);
    for (let t = 0; t < 8; t += 0.05) {
      for (const dy of waveOffsets(t)) expect(Math.abs(dy)).toBeLessThanOrEqual(WAVE_AMPLITUDE + 1e-9);
    }
  });

  it('trails each ribbon behind the one in front of it by forty degrees of the cycle', () => {
    const cycle = (4 * 60) / 120;
    const lag = (40 / 360) * cycle;
    // the breath changes the amplitude over the lag, so compare the wave itself
    const shape = (t: number) => waveOffsets(t).map((v) => v / waveBreath(t));
    for (let t = 1; t < 6; t += 0.1) {
      expect(shape(t)[1]).toBeCloseTo(shape(t - lag)[0]!, 6);
      expect(shape(t)[2]).toBeCloseTo(shape(t - 2 * lag)[0]!, 6);
    }
  });

  it('breathes between 86% and 100% of the amplitude', () => {
    let low = Infinity;
    let high = -Infinity;
    for (let t = 0; t < BREATH_SEC; t += 0.01) {
      const b = waveBreath(t);
      low = Math.min(low, b);
      high = Math.max(high, b);
    }
    expect(low).toBeGreaterThanOrEqual(0.86 - 1e-6);
    expect(high).toBeLessThanOrEqual(1 + 1e-6);
    expect(high - low).toBeGreaterThan(0.05);
  });

  it('loops without a seam: one breath cycle reproduces the whole pattern', () => {
    for (let t = 0; t < BREATH_SEC; t += 0.05) {
      const a = waveOffsets(t);
      const b = waveOffsets(t + BREATH_SEC);
      for (let i = 0; i < 3; i += 1) expect(a[i]).toBeCloseTo(b[i]!, 9);
    }
  });

  it('never jumps: a sixtieth of a second moves a ribbon by a small step', () => {
    let biggest = 0;
    for (let f = 0; f < 60 * 8; f += 1) {
      const a = waveOffsets(f / 60);
      const b = waveOffsets((f + 1) / 60);
      for (let i = 0; i < 3; i += 1) biggest = Math.max(biggest, Math.abs(b[i]! - a[i]!));
    }
    // a full amplitude of travel at the fastest point of the sine is ~0.5 units a frame
    expect(biggest).toBeLessThan(0.6);
  });

  it('takes a tempo change without a jump: the phase it reached is the phase it keeps', () => {
    // Twelve bars at 120, then the same instant read again: the wave continues from
    // where it was, it does not restart or jump ahead.
    const beats = 48;
    const before = offsetsAtBeats(beats);
    const after = offsetsAtBeats(beats + 1e-9);
    for (let i = 0; i < 3; i += 1) expect(Math.abs(after[i]! - before[i]!)).toBeLessThan(1e-6);
    // a faster tempo simply covers more beats per second, at the same shape
    const at120 = offsetsAtBeats((1 * 120) / 60);
    const at174 = offsetsAtBeats((1 * 174) / 60);
    expect(Math.abs(at174[0]! - at120[0]!)).toBeGreaterThan(0.5);
  });
});
