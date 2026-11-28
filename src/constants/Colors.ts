export const Colors = {
  // Brand accents (Torus-inspired, adapted for light fintech UI)
  accent: {
    mint: '#00E8BA',
    mintSoft: '#E6FCF7',
    mintBorder: '#BFEFE3',
    cyan: '#75F7FF',
    cyanSoft: '#EAFDFE',
    teal: '#008C70',
    tealSoft: '#E6F5F1',
  },

  // Deep teal / primary neutral scale for text, emphasis, and strong UI
  primary: {
    50: '#F0F5F5',
    100: '#DCE8E9',
    200: '#B8D1D3',
    300: '#8FB3B6',
    400: '#5F8E92',
    500: '#2F666B',
    600: '#183337',
    700: '#12292C',
    800: '#0C1E20',
    900: '#001316',
  },

  // Supporting teal/mint scale for positive highlights and selected states
  secondary: {
    50: '#E6FCF7',
    100: '#C8F7EE',
    200: '#97EFE0',
    300: '#5FE2CC',
    400: '#2DD4B8',
    500: '#00E8BA',
    600: '#00B894',
    700: '#008C70',
    800: '#006B56',
    900: '#004D3E',
  },

  background: {
    light: '#F5F8F8',
    main: '#F5F8F8',
    dark: '#EDF3F3',
  },
  surface: {
    card: '#FFFFFF',
    white: '#FFFFFF',
    muted: '#F7FBFB',
    subtle: '#F2F7F7',
  },
  text: {
    primary: '#183337',
    secondary: '#687C7E',
    muted: '#657A7C',
    inverse: '#FFFFFF',
  },
  border: {
    light: '#E5EEEE',
    default: '#D6E3E3',
    strong: '#B8CCCC',
  },
  success: {
    light: '#E8F8F1',
    main: '#008C70',
    dark: '#006B56',
  },
  warning: {
    light: '#FFF6E5',
    main: '#C77700',
    dark: '#955A00',
  },
  error: {
    light: '#FDECEC',
    main: '#D64545',
    dark: '#A93232',
  },
} as const;

export type AppColor = (typeof Colors)[keyof typeof Colors];
