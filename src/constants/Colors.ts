/**
 * Theme palettes.
 *
 * The dark palette is the original SharesOrbit look: near-black surfaces with
 * mint/cyan accents. The light palette keeps the same brand hues but darkens
 * the accents so they stay readable on white, and uses `onMint` / `onCyan`
 * for text placed on top of solid accent fills.
 */
export const darkColors = {
  // Brand accents (mint/cyan on near-black surfaces)
  accent: {
    mint: '#00E8BA',
    onMint: '#08090A',
    mintSoft: 'rgba(0, 232, 186, 0.12)',
    mintBorder: 'rgba(0, 232, 186, 0.30)',
    cyan: '#75F7FF',
    onCyan: '#08090A',
    cyanSoft: 'rgba(117, 247, 255, 0.12)',
    cyanBorder: 'rgba(117, 247, 255, 0.30)',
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
    600: '#00C29B',
    700: '#00E8BA',
    800: '#00B894',
    900: '#004D3E',
  },

  background: {
    light: '#131415',
    main: '#08090A',
    dark: '#000000',
    nav: '#0C0D0E',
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
};

export type ThemeColors = typeof darkColors;

/**
 * Light palette. Accent text is a deeper mint/cyan so it reads on white;
 * `accent.onMint` / `accent.onCyan` are the foregrounds for solid fills.
 */
export const lightColors: ThemeColors = {
  accent: {
    mint: '#00876B',
    onMint: '#FFFFFF',
    mintSoft: 'rgba(0, 135, 107, 0.10)',
    mintBorder: 'rgba(0, 135, 107, 0.26)',
    cyan: '#0E7490',
    onCyan: '#FFFFFF',
    cyanSoft: 'rgba(14, 116, 144, 0.10)',
    cyanBorder: 'rgba(14, 116, 144, 0.26)',
    teal: '#00806A',
    tealSoft: 'rgba(0, 128, 106, 0.10)',
  },

  primary: {
    50: '#F1F5F4',
    100: '#E7EDEC',
    200: '#D9E2E0',
    300: '#C2CFCC',
    400: '#7A8A8B',
    500: '#5C6B6D',
    600: '#3F4E50',
    700: '#2B3A3C',
    800: '#182426',
    900: '#0A1416',
  },

  secondary: {
    50: 'rgba(0, 135, 107, 0.10)',
    100: 'rgba(0, 135, 107, 0.16)',
    200: 'rgba(0, 135, 107, 0.26)',
    300: '#42B79C',
    400: '#159C80',
    500: '#00876B',
    600: '#00745C',
    700: '#00876B',
    800: '#005F4C',
    900: '#003B30',
  },

  background: {
    light: '#FFFFFF',
    main: '#F4F7F6',
    dark: '#E8EEEC',
    nav: '#FFFFFF',
  },
  surface: {
    card: '#FFFFFF',
    white: '#FFFFFF',
    muted: '#EDF2F1',
    subtle: '#F7FAF9',
  },
  text: {
    primary: '#0A1416',
    secondary: '#445557',
    muted: '#6B7B7D',
    subtle: '#93A2A4',
    inverse: '#FFFFFF',
  },
  border: {
    light: 'rgba(10, 20, 22, 0.06)',
    default: 'rgba(10, 20, 22, 0.12)',
    strong: '#C4D0D0',
  },
  success: {
    light: 'rgba(0, 135, 107, 0.12)',
    main: '#00876B',
    dark: '#005F4C',
  },
  warning: {
    light: 'rgba(180, 120, 0, 0.12)',
    main: '#9A6700',
    dark: '#7A4F00',
  },
  error: {
    light: 'rgba(194, 45, 60, 0.10)',
    main: '#C22D3C',
    dark: '#96202C',
  },
};
