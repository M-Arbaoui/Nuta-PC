import { describe, expect, it, vi } from 'vitest';
import { join } from 'node:path';
import { adoptDataFolder, type IdentityFs } from './identity';

const APP_DATA = '/home/someone/.config';
const LEGACY = join(APP_DATA, '@bitchord', 'desktop');
const NUTA = join(APP_DATA, 'Nuta');

function fakeFs(present: string[], renameFails = false) {
  const folders = new Set(present);
  const calls: string[] = [];
  const fs: IdentityFs = {
    exists: (path) => folders.has(path),
    rename: (from, to) => {
      calls.push(`rename ${from} -> ${to}`);
      if (renameFails) throw new Error('EXDEV');
      folders.delete(from);
      folders.add(to);
    },
    copy: (from, to) => {
      calls.push(`copy ${from} -> ${to}`);
      folders.add(to);
    },
    remove: (path) => {
      calls.push(`remove ${path}`);
      folders.delete(path);
    },
  };
  return { fs, calls, has: (path: string) => folders.has(path) };
}

describe('adoptDataFolder', () => {
  it('moves the old folder when it is the only one there', () => {
    const { fs, has } = fakeFs([LEGACY]);
    expect(adoptDataFolder(APP_DATA, 'Nuta', fs)).toBe('moved');
    expect(has(NUTA)).toBe(true);
    expect(has(LEGACY)).toBe(false);
  });

  it('copies and then removes the old folder when a rename is not possible', () => {
    const { fs, calls, has } = fakeFs([LEGACY], true);
    expect(adoptDataFolder(APP_DATA, 'Nuta', fs)).toBe('copied');
    expect(calls).toEqual([`rename ${LEGACY} -> ${NUTA}`, `copy ${LEGACY} -> ${NUTA}`, `remove ${LEGACY}`]);
    expect(has(NUTA)).toBe(true);
    expect(has(LEGACY)).toBe(false);
  });

  it('leaves a folder that is already there alone, even beside the old one', () => {
    const { fs, calls, has } = fakeFs([LEGACY, NUTA]);
    expect(adoptDataFolder(APP_DATA, 'Nuta', fs)).toBe('kept');
    expect(calls).toEqual([]);
    expect(has(LEGACY)).toBe(true);
    expect(has(NUTA)).toBe(true);
  });

  it('does nothing on a machine that never ran the old app', () => {
    const { fs, calls } = fakeFs([]);
    expect(adoptDataFolder(APP_DATA, 'Nuta', fs)).toBe('nothing');
    expect(calls).toEqual([]);
  });

  it('asks the filesystem about the two folders it needs, not about anything else', () => {
    const { fs } = fakeFs([LEGACY]);
    const exists = vi.spyOn(fs, 'exists');
    adoptDataFolder(APP_DATA, 'Nuta', fs);
    expect(exists.mock.calls.map(([path]) => path)).toEqual([NUTA, LEGACY]);
  });
});
