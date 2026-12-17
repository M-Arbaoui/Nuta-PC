// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const playTrack = vi.fn();
vi.mock('@/state/player', () => ({
  usePlayer: { getState: () => ({ playTrack }) },
}));

import type { Track } from '@/data/music/types';
import { HomeHero } from './HomeHero';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const track: Track = {
  videoId: 'abc123',
  title: 'Midnight City',
  artists: [{ name: 'M83', id: null }],
  album: { name: 'Hurry Up, We\u2019re Dreaming', id: null },
  durationSec: 243,
  explicit: false,
  thumbnail: 'https://lh3.googleusercontent.com/cover=w544-h544-l90-rj',
  index: null,
  plays: null,
};

describe('HomeHero', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    playTrack.mockReset();
  });

  function render(eyebrow = 'Pick up where you left off') {
    act(() => {
      root.render(
        <MemoryRouter>
          <HomeHero track={track} eyebrow={eyebrow} />
        </MemoryRouter>,
      );
    });
  }

  it('names the track, its artist and the album', () => {
    render();
    const text = container.textContent ?? '';
    expect(text).toContain('Midnight City');
    expect(text).toContain('M83');
    expect(text).toContain('Hurry Up');
    expect(text).toContain('Pick up where you left off');
  });

  it('resumes the track on the primary action and nothing else', () => {
    render();
    const buttons = [...container.querySelectorAll('button')];
    expect(buttons).toHaveLength(1);
    act(() => buttons[0]!.click());
    expect(playTrack).toHaveBeenCalledTimes(1);
    expect(playTrack.mock.calls[0]![0]).toMatchObject({ videoId: 'abc123' });
  });

  it('sends the quiet link to the library rather than playing anything', () => {
    render();
    const link = container.querySelector('a');
    expect(link?.getAttribute('href')).toBe('/library');
    expect(playTrack).not.toHaveBeenCalled();
  });

  it('uses the real artwork for the panel and the cover', () => {
    render();
    const images = [...container.querySelectorAll('img')];
    expect(images.length).toBe(2);
    for (const img of images) expect(img.getAttribute('src')).toContain('googleusercontent');
  });
});
