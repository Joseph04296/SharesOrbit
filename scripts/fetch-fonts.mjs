#!/usr/bin/env node
/**
 * Downloads the Satoshi TTFs used by SharesOrbit into `assets/fonts/`.
 *
 *   node scripts/fetch-fonts.mjs
 *
 * Local files make the typeface load instantly and work offline. After running
 * this, follow the note in `src/constants/fonts.ts` to point `useFonts` at the
 * bundled files instead of the Fontshare CDN.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'assets', 'fonts');
const cdn = 'https://cdn.fontshare.com/wf';

const files = [
  ['Satoshi-Regular.ttf', `${cdn}/TTX2Z3BF3P6Y5BQT3IV2VNOK6FL22KUT/7QYRJOI3JIMYHGY6CH7SOIFRQLZOLNJ6/KFIAZD4RUMEZIYV6FQ3T3GP5PDBDB6JY.ttf`],
  ['Satoshi-Medium.ttf', `${cdn}/P2LQKHE6KA6ZP4AAGN72KDWMHH6ZH3TA/ZC32TK2P7FPS5GFTL46EU6KQJA24ZYDB/7AHDUZ4A7LFLVFUIFSARGIWCRQJHISQP.ttf`],
  ['Satoshi-Bold.ttf', `${cdn}/LAFFD4SDUCDVQEXFPDC7C53EQ4ZELWQI/PXCT3G6LO6ICM5I3NTYENYPWJAECAWDD/GHM6WVH6MILNYOOCXHXB5GTSGNTMGXZR.ttf`],
];

await mkdir(outDir, { recursive: true });

for (const [name, url] of files) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to download ${name}: ${response.status}`);
  }
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length < 1024) {
    throw new Error(`Downloaded ${name} looks truncated (${bytes.length} bytes)`);
  }
  await writeFile(join(outDir, name), bytes);
  console.log(`${name} — ${(bytes.length / 1024).toFixed(1)} KB`);
}

console.log(`\nSaved to ${outDir}`);
console.log('Now switch src/constants/fonts.ts to the require() version documented there.');
