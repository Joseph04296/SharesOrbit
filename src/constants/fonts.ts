/**
 * SharesOrbit's single typeface: Satoshi (Indian Type Foundry, distributed by
 * Fontshare under the ITF Free Font License).
 *
 * The TTFs are bundled from `assets/fonts/` (run `node scripts/fetch-fonts.mjs`
 * to refresh them), so the typeface loads instantly and works offline on first
 * launch. Keys must stay in sync with `FontFamily` in `./Typography.ts`.
 */

import type { FontSource } from 'expo-font';

export const satoshiFonts: Record<string, FontSource> = {
  Satoshi_400Regular: require('../../assets/fonts/Satoshi-Regular.ttf'),
  Satoshi_500Medium: require('../../assets/fonts/Satoshi-Medium.ttf'),
  Satoshi_700Bold: require('../../assets/fonts/Satoshi-Bold.ttf'),
};
