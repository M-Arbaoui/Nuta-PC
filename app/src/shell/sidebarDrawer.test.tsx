// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, useLocation, useNavigate } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/config', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/config')>();
  return { config: { ...original.config, desktop: true } };
});
vi.mock('@/data/music/queries', () => ({
  useLibraryPlaylists: () => ({ data: [] }), useSignedIn: () => true, prefetchPageData: () => {},
}));
vi.mock('@/data/spotify/queries', () => ({ useSpotifyPlaylists: () => ({ data: [] }) }));
vi.mock('@/extension/useExtensionUpdate', () => ({ useExtensionUpdate: () => ({ state: 'current' }) }));
vi.mock('@/extension/useSpotifyAuth', () => ({ useSpotifySignedIn: () => false }));
vi.mock('./AccountButton', () => ({ AccountButton: () => <button type="button">Account</button> }));

import { useUi } from '@/state/ui';
import { MobileTopBar } from './MobileTopBar';
import { Sidebar } from './Sidebar';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function Harness() {
  const location = useLocation();
  const navigate = useNavigate();
  return <><MobileTopBar /><Sidebar /><main>{location.pathname}</main><button id="back" onClick={() => navigate(-1)}>Back</button></>;
}

let host: HTMLDivElement;
let root: Root;
const query = (selector: string) => host.querySelector<HTMLElement>(selector)!;
const openButton = () => query('[aria-label="Open menu"]');
const panel = () => query('#nuta-sidebar');
const click = (selector: string) => act(() => query(selector).click());
const open = () => { openButton().focus(); act(() => openButton().click()); };

beforeEach(() => {
  useUi.getState().setDrawerOpen(false);
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  act(() => root.render(<MemoryRouter initialEntries={['/search', '/home']} initialIndex={1}><Harness /></MemoryRouter>));
});
afterEach(() => { act(() => root.unmount()); host.remove(); });

describe('desktop navigation drawer', () => {
  it('starts collapsed, with no active rail content; expands from the menu button', () => {
    expect(panel().inert).toBe(true);
    expect(openButton().getAttribute('aria-expanded')).toBe('false');
    open();
    expect(panel().inert).toBe(false);
    expect(openButton().getAttribute('aria-expanded')).toBe('true');
    // The rail is permanent on the desktop: its own X is gone, and the title
    // bar's menu button is the one control that collapses and expands it.
    expect(panel().querySelector('[aria-label="Close menu"]')).toBeNull();
    expect([...panel().querySelectorAll('ul:first-of-type > li > a')].slice(0, 3).map((a) => a.textContent)).toEqual(['Home', 'Explore', 'Search']);
    expect([...panel().querySelectorAll('h2')].map((h) => h.textContent)).toEqual(['Library', 'Playlists']);
    expect(query('[aria-label="Settings"]')).toBeTruthy();
  });

  it('collapses via Escape, returning focus', () => {
    open();
    act(() => panel().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })));
    expect(panel().inert).toBe(true);
    expect(document.activeElement).toBe(openButton());
    open();
    expect(panel().inert).toBe(false);
    expect(document.activeElement).toBe(openButton());
    // No backdrop on the desktop: the sidebar is docked, the page beside it is
    // not dimmed, and collapsing is Escape or the title bar's menu button.
    expect(host.querySelector('[data-nav-scrim]')).toBeNull();
  });

  it('uses the same /new route for Explore and stays docked through navigation', () => {
    open();
    click('#nuta-sidebar a[href="/new"]');
    expect(query('main').textContent).toBe('/new');
    expect(panel().inert).toBe(false);
    click('#back');
    expect(query('main').textContent).toBe('/home');
    expect(panel().inert).toBe(false);
  });
});
