// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/desktop', () => ({
  desktop: {
    platform: 'win32',
    windowControls: { minimize: vi.fn(), maximize: vi.fn(), close: vi.fn() },
  },
}));
vi.mock('@/components/music/SearchField', () => ({
  SearchField: () => <input aria-label="Search" />,
}));

import { useUi } from '@/state/ui';
import { DesktopTopBar } from './DesktopTopBar';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root | null = null;
const bar = () => host.querySelector('header')!;
const query = (selector: string) => host.querySelector<HTMLElement>(selector)!;

/** A fresh router each time: MemoryRouter keeps its first entries across re-renders. */
function render(path = '/home') {
  if (root) act(() => root!.unmount());
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  act(() => root!.render(<MemoryRouter initialEntries={[path]}><DesktopTopBar /></MemoryRouter>));
}

beforeEach(() => {
  useUi.getState().setDrawerOpen(true);
  render();
});
afterEach(() => {
  act(() => root?.unmount());
  root = null;
  document.body.replaceChildren();
});

describe('the desktop top bar', () => {
  it('is the top of the window: menu, wordmark, search and the window buttons, all in one bar', () => {
    const header = bar();
    expect(header.querySelector('[aria-label="Collapse library"]')).toBeTruthy();
    expect(header.querySelector('[aria-label="Nuta, Home"]')).toBeTruthy();
    expect(header.querySelector('[aria-label="Search"]')).toBeTruthy();
    for (const label of ['Minimize', 'Maximize', 'Close']) {
      expect(header.querySelector(`[aria-label="${label}"]`)).toBeTruthy();
    }
    expect(host.querySelectorAll('header')).toHaveLength(1);
  });

  it('leaves the search out on the Search page, which has its own field', () => {
    render('/search');
    expect(bar().querySelector('[aria-label="Search"]')).toBeNull();
    expect(bar().querySelector('[aria-label="Nuta, Home"]')).toBeTruthy();
  });

  it('collapses and expands the rail from the menu button and says which way it will go', () => {
    expect(query('[aria-label="Collapse library"]').getAttribute('aria-expanded')).toBe('true');
    act(() => query('[aria-label="Collapse library"]').click());
    expect(useUi.getState().drawerOpen).toBe(false);
    expect(query('[aria-label="Expand library"]').getAttribute('aria-expanded')).toBe('false');
  });
});
