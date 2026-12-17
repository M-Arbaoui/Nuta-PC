import { cpSync, existsSync, renameSync, rmSync } from 'node:fs';
import { join } from 'node:path';

/**
 * The app's data folder is named after the app, so giving the app its own name
 * moves it. Everything he has set up lives in that folder - settings, the last
 * played track and its position, the download index, the renderer's own
 * storage - so it moves with the name, once, on the first run of a build that
 * knows the new one.
 *
 * The old folder is the one the package id produced before the app was called
 * Nuta: appData/@bitchord/desktop.
 */

const LEGACY_FOLDER = join('@bitchord', 'desktop');

export interface IdentityFs {
  exists(path: string): boolean;
  rename(from: string, to: string): void;
  copy(from: string, to: string): void;
  remove(path: string): void;
}

const nodeFs: IdentityFs = {
  exists: (path) => existsSync(path),
  rename: (from, to) => renameSync(from, to),
  copy: (from, to) => cpSync(from, to, { recursive: true }),
  remove: (path) => rmSync(path, { recursive: true, force: true }),
};

/**
 * `moved`: the old folder is now the new one. `copied`: it had to be copied
 * (another volume, or a file held open), and the old one is gone. `kept`: the
 * new folder is already there, so nothing is touched - a second run, or a
 * fresh install. `nothing`: there was no old folder to bring over.
 */
export type AdoptResult = 'moved' | 'copied' | 'kept' | 'nothing';

export function adoptDataFolder(appData: string, name: string, fs: IdentityFs = nodeFs): AdoptResult {
  const from = join(appData, LEGACY_FOLDER);
  const to = join(appData, name);
  // Never merge into a folder that already holds a run of this app: the older
  // data would land on top of the newer settings.
  if (fs.exists(to)) return 'kept';
  if (!fs.exists(from)) return 'nothing';
  try {
    fs.rename(from, to);
    return 'moved';
  } catch {
    fs.copy(from, to);
    fs.remove(from);
    return 'copied';
  }
}
