/**
 * Dark-first palette.
 *
 * Neutrals are built from three brand-dark keys:
 *   #08090A  page background
 *   #292929  card / surface
 *   #676F74  muted icons, outlines and tertiary text
 *
 * Mint and cyan accents are unchanged so the SharesOrbit brand still leads.
 * A few lighter/darker steps are derived from the neutrals for borders,
 * inset fields and elevation — no new hues.
 */
export const Colors = {
  // Brand accents (mint/cyan on near-black surfaces)
  accent: {
    mint: '#00E8BA',
    mintSoft: 'rgba(0, 232, 186, 0.12)',
    mintBorder: 'rgba(0, 232, 186, 0.30)',
    cyan: '#75F7FF',
    cyanSoft: 'rgba(117, 247, 255, 0.12)',
    teal: '#00B894',
    tealSoft: 'rgba(0, 184, 148, 0.12)',
  },

  // Charcoal neutral ramp for text, emphasis, and elevated UI
  primary: {
    50: '#1E1F20',
    100: '#252627',
    200: '#2E3031',
    300: '#3A3C3D',
    400: '#676F74',
    500: '#8A9296',
    600: '#333536',
    700: '#2A2B2C',
    800: '#1A1B1C',
    900: '#08090A',
  },

  // Supporting mint scale for positive highlights and selected states
  secondary: {
    50: 'rgba(0, 232, 186, 0.12)',
    100: 'rgba(0, 232, 186, 0.18)',
    200: 'rgba(0, 232, 186, 0.28)',
    300: '#5FE2CC',
    400: '#2DD4B8',
    500: '#00E8BA',
    600: '#00D4AA',
    700: '#00E8BA',
    800: '#00C29B',
    900: '#004D3E',
  },

  background: {
    light: '#131415',
    main: '#08090A',
    dark: '#000000',
  },
  surface: {
    card: '#292929',
    white: '#F5F7F7',
    muted: '#232425',
    subtle: '#1F2021',
  },
  text: {
    primary: '#F5F7F7',
    secondary: '#B4BBBE',
    muted: '#8A9296',
    subtle: '#676F74',
    inverse: '#FFFFFF',
  },
  border: {
    light: 'rgba(255, 255, 255, 0.07)',
    default: 'rgba(255, 255, 255, 0.12)',
    strong: '#676F74',
  },
  success: {
    light: 'rgba(0, 232, 186, 0.12)',
    main: '#00E8BA',
    dark: '#7CF0D9',
  },
  warning: {
    light: 'rgba(255, 183, 77, 0.14)',
    main: '#F5B24A',
    dark: '#FFD79A',
  },
  error: {
    light: 'rgba(255, 107, 107, 0.14)',
    main: '#FF6B6B',
    dark: '#FFB3B3',
  },
} as const;

export type AppColor = (typeof Colors)[keyof typeof Colors];
