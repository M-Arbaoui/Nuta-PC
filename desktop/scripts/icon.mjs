// Renders the desktop app's icon and tray icon from the site's app icon
// (app/public/favicon.svg), which is the same vector the phone's launcher icon
// is drawn from. Everything here is generated, nothing is hand-made, and the
// files are committed:
//
//   corepack pnpm --dir desktop icon
//
//   build/icon.png           1024 px; electron-builder turns it into the .ico,
//                            .icns and the Linux sizes, and the main process
//                            loads it as the window icon
//   build/tray.png           the notification-area icon, 16 px, with @2x and
//                            @3x for high-density screens (src/tray.ts)
//   build/installerIcon.ico  what the NSIS installer shows in its title bar,
//   build/uninstallerIcon.ico  taskbar and Add/Remove Programs, at the seven
//                            sizes Windows asks for
//
// The installer's side and header bitmaps (installerSidebar.bmp,
// uninstallerSidebar.bmp, installerHeader.bmp) are a composed panel, not this
// icon, so this script does not touch them. Their mark was recoloured once, by
// hand, from the old white to the same violet ramp the icon uses; the panels'
// layout, rings and type are the artwork they always were.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';

const source = readFileSync(new URL('../../app/public/favicon.svg', import.meta.url), 'utf8');
const target = fileURLToPath(new URL('../build/', import.meta.url));
mkdirSync(target, { recursive: true });

const render = (size) => new Resvg(source, { fitTo: { mode: 'width', value: size } }).render().asPng();

writeFileSync(`${target}icon.png`, render(1024));
console.log('build/icon.png');

for (const [scale, suffix] of [[1, ''], [2, '@2x'], [3, '@3x']]) {
  writeFileSync(`${target}tray${suffix}.png`, render(16 * scale));
  console.log(`build/tray${suffix}.png`);
}

// An .ico is a directory of images; each frame here is a PNG, which Windows has
// read at every size since Vista. The order is largest first, and 256 is written
// as 0 in the directory, which is how the format spells that size.
const SIZES = [256, 128, 64, 48, 32, 24, 16];
function ico(sizes) {
  const frames = sizes.map((size) => ({ size, png: render(size) }));
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(frames.length, 4);
  let offset = 6 + 16 * frames.length;
  const entries = frames.map(({ size, png }) => {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(png.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += png.length;
    return entry;
  });
  return Buffer.concat([header, ...entries, ...frames.map((f) => f.png)]);
}

for (const name of ['installerIcon.ico', 'uninstallerIcon.ico']) {
  writeFileSync(`${target}${name}`, ico(SIZES));
  console.log(`build/${name}`);
}
