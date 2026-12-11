/**
 * SharesOrbit's single typeface: Satoshi (Indian Type Foundry, distributed by
 * Fontshare under the ITF Free Font License).
 *
 * Fontshare does not publish Satoshi on Google Fonts, so the app cannot use an
 * `@expo-google-fonts` package. The weights below are pinned to versioned
 * Fontshare CDN URLs and registered with `useFonts` in `src/app/_layout.tsx`.
 *
 * Keys must stay in sync with `FontFamily` in `./Typography.ts`.
 *
 * ── Prefer local files? ──────────────────────────────────────────────────────
 * Run `node scripts/fetch-fonts.mjs` once. It downloads the three TTFs into
 * `assets/fonts/` (they are then bundled with the app and work offline). After
 * that, replace this object with:
 *
 *   export const satoshiFonts: Record<string, FontSource> = {
 *     Satoshi_400Regular: require('../../assets/fonts/Satoshi-Regular.ttf'),
 *     Satoshi_500Medium: require('../../assets/fonts/Satoshi-Medium.ttf'),
 *     Satoshi_700Bold: require('../../assets/fonts/Satoshi-Bold.ttf'),
 *   };
 *
 * Nothing else changes — every screen reads the family names from `FontFamily`.
 */

import type { FontSource } from 'expo-font';

const CDN = 'https://cdn.fontshare.com/wf';

export const satoshiFonts: Record<string, FontSource> = {
  Satoshi_400Regular: {
    uri: `${CDN}/TTX2Z3BF3P6Y5BQT3IV2VNOK6FL22KUT/7QYRJOI3JIMYHGY6CH7SOIFRQLZOLNJ6/KFIAZD4RUMEZIYV6FQ3T3GP5PDBDB6JY.ttf`,
  },
  Satoshi_500Medium: {
    uri: `${CDN}/P2LQKHE6KA6ZP4AAGN72KDWMHH6ZH3TA/ZC32TK2P7FPS5GFTL46EU6KQJA24ZYDB/7AHDUZ4A7LFLVFUIFSARGIWCRQJHISQP.ttf`,
  },
  Satoshi_700Bold: {
    uri: `${CDN}/LAFFD4SDUCDVQEXFPDC7C53EQ4ZELWQI/PXCT3G6LO6ICM5I3NTYENYPWJAECAWDD/GHM6WVH6MILNYOOCXHXB5GTSGNTMGXZR.ttf`,
  },
};
