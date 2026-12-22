import { Menu } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router';
import { PrefetchLink } from '@/components/PrefetchLink';
import { SearchField } from '@/components/music/SearchField';
import { useUi } from '@/state/ui';
import { LogoWordmark } from './LogoWordmark';
import { WindowControls } from './WindowControls';

const noDrag = { WebkitAppRegion: 'no-drag' } as React.CSSProperties;

/**
 * The desktop window's own top bar: the full width of the window, at the very
 * top of it, so the wordmark sits in the corner the way it does on the site.
 *
 * The bar itself is the drag region; every control in it opts out. The window's
 * minimize, maximize and close buttons live at its right end, so the bar is the
 * title bar as well as the header.
 */
export function DesktopTopBar() {
  const drawerOpen = useUi((s) => s.drawerOpen);
  const setDrawerOpen = useUi((s) => s.setDrawerOpen);
  const navigate = useNavigate();
  const onSearchPage = useLocation().pathname.startsWith('/search');

  return (
    <header
      className="absolute inset-x-0 top-0 z-(--z-web-chrome) hidden h-(--desktop-top-bar-height) grid-cols-[auto_auto_minmax(0,1fr)_auto] items-center gap-3 pl-4 glass-material [--glassMaterialBackground:var(--nuta-navigation-background)] sm:grid"
      style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
    >
      <button
        type="button"
        style={noDrag}
        className="grid size-9 place-items-center rounded-full text-primary hover:bg-quinary"
        aria-label={drawerOpen ? 'Collapse library' : 'Expand library'}
        title={drawerOpen ? 'Collapse library' : 'Expand library'}
        aria-expanded={drawerOpen}
        onClick={() => setDrawerOpen(!drawerOpen)}
      >
        <Menu size={20} strokeWidth={2} />
      </button>
      <PrefetchLink
        to="/home"
        style={noDrag}
        className="inline-flex items-center gap-1.5 type-[700_16px/20px]"
        aria-label="Nuta, Home"
      >
        <LogoWordmark size={24} />
      </PrefetchLink>
      <div className="flex min-w-0 justify-center" style={noDrag}>
        {!onSearchPage && (
          <SearchField initial="" onSearch={(q) => void navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search')} />
        )}
      </div>
      <WindowControls inline />
    </header>
  );
}
