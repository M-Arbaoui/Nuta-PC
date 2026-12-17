import { LogoMark } from '@/components/icons/LogoMark';

/**
 * The sidebar wordmark, with the N free to leave its place.
 *
 * The N detaches, circles the whole word and settles back, once every eighteen
 * seconds: slow enough that it reads as a quiet detail rather than a loop you
 * notice. It is pure CSS, it stops for `prefers-reduced-motion` (the app's own
 * Reduce Motion), and it parks itself whenever the window is not focused or the
 * tab is hidden - see the body attribute in AppShell.
 */
export function LogoWordmark({ size = 22 }: { size?: number }) {
  return (
    <span className="nuta-wordmark" aria-label="Nuta">
      <span className="nuta-wordmark-mark">
        <LogoMark size={size} />
      </span>
      <span className="nuta-wordmark-tail">uta</span>
      <span className="nuta-wordmark-runner" aria-hidden="true">
        <LogoMark size={size} />
      </span>
    </span>
  );
}
