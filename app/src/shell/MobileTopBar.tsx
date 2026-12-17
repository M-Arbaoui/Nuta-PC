import { Menu } from 'lucide-react';
import { useLocation } from 'react-router';
import { PrefetchLink } from '@/components/PrefetchLink';
import { config } from '@/config';
import { LogoMark } from '@/components/icons/LogoMark';
import { useUi } from '@/state/ui';
import { scrollPageToTop } from './navigationMemory';

/** Drawer opener at every width in Nuta Desktop, and on narrow web screens. */
export function MobileTopBar() {
  const drawerOpen = useUi((s) => s.drawerOpen);
  const setDrawerOpen = useUi((s) => s.setDrawerOpen);
  const location = useLocation();
  return (
    <header className={`absolute inset-x-0 z-[calc(var(--z-web-chrome)-2)] h-(--mobile-top-bar-height) items-center px-3.5 glass-material ${config.desktop ? 'top-11 grid grid-cols-[auto_1fr_auto] [--glassMaterialBackground:var(--nuta-navigation-background)]' : 'top-0 hidden grid-cols-[44px_1fr_44px] max-sm:grid'}`}>
      <button type="button" className={config.desktop ? 'flex h-9 items-center gap-2 rounded-nav bg-quinary px-3 hover:bg-quaternary' : 'grid size-11 place-items-center rounded-full'} aria-label="Open menu" aria-controls="nuta-sidebar" aria-expanded={drawerOpen} onClick={() => setDrawerOpen(true)}>
        <Menu size={22} strokeWidth={2} className="transition-colors duration-200 [color:var(--artist-icon,currentColor)]" />
        {config.desktop && <span className="type-callout-emphasized">Open menu</span>}
      </button>
      <PrefetchLink
        to="/home"
        state={{ restoreScroll: true }}
        className="inline-flex items-center gap-1.5 justify-self-center type-[700_16px/20px]"
        aria-label="Nuta, Home"
        onClick={(e) => {
          if (location.pathname === '/home') {
            e.preventDefault();
            scrollPageToTop();
          }
        }}
      >
        <LogoMark size={20} className="transition-colors duration-200 [color:var(--artist-icon,var(--systemPrimary))]" />
        <span>uta</span>
      </PrefetchLink>
      <span className="w-11" />
    </header>
  );
}
