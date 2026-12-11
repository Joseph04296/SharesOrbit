import { StyleSheet } from 'react-native';

import type { ThemeColors } from './Colors';

/**
 * SharesOrbit type system.
 *
 * One family only: Satoshi, in three weights (400 / 500 / 700). Satoshi has no
 * 600 cut, so "semibold" styles map to Bold — at these sizes it reads as a
 * confident UI weight rather than heavy display type.
 *
 * Scale:
 *   Heading 1 — 24 px
 *   Title     — 16 px
 *   Body      — 14 px
 *
 * Font keys must match the keys passed to `useFonts` in `src/app/_layout.tsx`
 * (see `satoshiFonts` in `./fonts.ts`).
 */
export const FontFamily = {
  // Body, labels and supporting copy
  regular: 'Satoshi_400Regular',
  medium: 'Satoshi_500Medium',

  // Emphasis, values, buttons
  semiBold: 'Satoshi_700Bold',
  bold: 'Satoshi_700Bold',

  // Headings
  heading: 'Satoshi_700Bold',
  headingSemiBold: 'Satoshi_700Bold',
  headingMedium: 'Satoshi_500Medium',
  headingRegular: 'Satoshi_400Regular',
} as const;

/**
 * Builds the reusable text styles for the active palette. Prefer spreading
 * these into a screen's StyleSheet instead of re-declaring font family,
 * size and line height per element.
 */
export function createTypography(colors: ThemeColors) {
  return StyleSheet.create({
    // -------------------------------------------------------------- headings
    display: {
      fontFamily: FontFamily.heading,
      fontSize: 26,
      lineHeight: 32,
      letterSpacing: -0.6,
      color: colors.text.primary,
    },
    h1: {
      fontFamily: FontFamily.heading,
      fontSize: 24,
      lineHeight: 30,
      letterSpacing: -0.4,
      color: colors.text.primary,
    },
    h2: {
      fontFamily: FontFamily.heading,
      fontSize: 20,
      lineHeight: 26,
      letterSpacing: -0.3,
      color: colors.text.primary,
    },
    h3: {
      fontFamily: FontFamily.headingSemiBold,
      fontSize: 16,
      lineHeight: 22,
      letterSpacing: -0.2,
      color: colors.text.primary,
    },
    screenTitle: {
      fontFamily: FontFamily.heading,
      fontSize: 24,
      lineHeight: 30,
      letterSpacing: -0.4,
      color: colors.text.primary,
    },
    screenTitleCompact: {
      fontFamily: FontFamily.heading,
      fontSize: 24,
      lineHeight: 30,
      letterSpacing: -0.4,
      color: colors.text.primary,
    },
    sectionTitle: {
      fontFamily: FontFamily.headingSemiBold,
      fontSize: 16,
      lineHeight: 22,
      letterSpacing: -0.2,
      color: colors.text.primary,
    },
    cardTitle: {
      fontFamily: FontFamily.headingSemiBold,
      fontSize: 16,
      lineHeight: 22,
      letterSpacing: -0.1,
      color: colors.text.primary,
    },

    // ------------------------------------------------------------ body & UI
    body: {
      fontFamily: FontFamily.regular,
      fontSize: 14,
      lineHeight: 20,
      letterSpacing: 0.05,
      color: colors.text.secondary,
    },
    bodySmall: {
      fontFamily: FontFamily.regular,
      fontSize: 13,
      lineHeight: 19,
      letterSpacing: 0.05,
      color: colors.text.secondary,
    },
    caption: {
      fontFamily: FontFamily.regular,
      fontSize: 12,
      lineHeight: 17,
      letterSpacing: 0.1,
      color: colors.text.muted,
    },
    footnote: {
      fontFamily: FontFamily.regular,
      fontSize: 11,
      lineHeight: 16,
      letterSpacing: 0.15,
      color: colors.text.muted,
    },
    label: {
      fontFamily: FontFamily.medium,
      fontSize: 13,
      lineHeight: 18,
      letterSpacing: 0.1,
      color: colors.text.primary,
    },
    labelSmall: {
      fontFamily: FontFamily.medium,
      fontSize: 11,
      lineHeight: 15,
      letterSpacing: 0.5,
      color: colors.text.secondary,
    },
    button: {
      fontFamily: FontFamily.semiBold,
      fontSize: 15,
      lineHeight: 20,
      letterSpacing: 0.1,
    },
    navLabel: {
      fontFamily: FontFamily.semiBold,
      fontSize: 11,
      lineHeight: 14,
      letterSpacing: 0.2,
    },
    link: {
      fontFamily: FontFamily.semiBold,
      fontSize: 14,
      lineHeight: 20,
      color: colors.accent.mint,
    },

    // ---------------------------------------------- financial values & prices
    valueDisplay: {
      fontFamily: FontFamily.bold,
      fontSize: 34,
      lineHeight: 40,
      letterSpacing: -0.6,
      fontVariant: ['tabular-nums'],
      color: colors.text.primary,
    },
    valueLarge: {
      fontFamily: FontFamily.bold,
      fontSize: 26,
      lineHeight: 32,
      letterSpacing: -0.4,
      fontVariant: ['tabular-nums'],
      color: colors.text.primary,
    },
    valueMedium: {
      fontFamily: FontFamily.bold,
      fontSize: 20,
      lineHeight: 26,
      letterSpacing: -0.2,
      fontVariant: ['tabular-nums'],
      color: colors.text.primary,
    },
    valueSmall: {
      fontFamily: FontFamily.semiBold,
      fontSize: 15,
      lineHeight: 20,
      fontVariant: ['tabular-nums'],
      color: colors.text.primary,
    },
    price: {
      fontFamily: FontFamily.semiBold,
      fontSize: 14,
      lineHeight: 20,
      fontVariant: ['tabular-nums'],
      color: colors.text.primary,
    },
    change: {
      fontFamily: FontFamily.semiBold,
      fontSize: 12,
      lineHeight: 16,
      fontVariant: ['tabular-nums'],
    },
  });
}

export type TypographyStyles = ReturnType<typeof createTypography>;
