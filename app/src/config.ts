/** Build-time configuration, from Vite's `VITE_*` environment variables. */
export const config = {
  /** Pinned in development by the manifest `key` (extension/wxt.config.ts). */
  chromiumExtensionId: import.meta.env.VITE_EXTENSION_ID_CHROMIUM || DEV_EXTENSION_ID,
  /** The extension packages (extension: `pnpm package` copies them into public/downloads). */
  extensionChromeUrl: import.meta.env.VITE_EXTENSION_CHROME_URL || '/downloads/bitchord-extension-chrome.zip',
  extensionFirefoxUrl: import.meta.env.VITE_EXTENSION_FIREFOX_URL || '/downloads/bitchord-extension-firefox.zip',
  /** The version the zips above hold, for the "update available" notice. */
  extensionManifestUrl: import.meta.env.VITE_EXTENSION_MANIFEST_URL || '/downloads/extension.json',
  androidAppUrl: import.meta.env.VITE_ANDROID_APP_URL || 'https://github.com/M-Arbaoui/Nuta/releases/latest',
  /**
   * Nuta's Listen Together server (backend/ in M-Arbaoui/Nuta, on Render), the
   * same one the phone build's BuildConfig.LISTEN_TOGETHER_SERVER names. Not
   * upstream's api.bitchord.kushagrasingh.in: a party has to sit on Nuta's
   * server for the phone and the PC to meet in it. A user's own server in
   * Settings -> Listen Together still wins over both.
   */
  partyServerUrl: import.meta.env.VITE_PARTY_SERVER_URL || 'https://nuta-f5b9.onrender.com',
  /**
   * Running in the desktop app (desktop), whose preload sets this flag.
   * The app is its own bridge there, so nothing asks for the extension.
   */
  desktop: typeof window !== 'undefined' && !!(window as { bitchordDesktop?: unknown }).bitchordDesktop,
} as const;
