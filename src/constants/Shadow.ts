/**
 * Elevation presets tuned per colour scheme. Light surfaces need a much
 * softer shadow than the near-black dark theme.
 */
export function createShadow(scheme: 'dark' | 'light') {
  const shadowColor = scheme === 'dark' ? '#000000' : '#0A1416';
  const cardOpacity = scheme === 'dark' ? 0.35 : 0.06;

  return {
    card: {
      shadowColor,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: cardOpacity,
      shadowRadius: 8,
      elevation: 2,
    },
    soft: {
      shadowColor,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: scheme === 'dark' ? 0.45 : 0.1,
      shadowRadius: 18,
      elevation: 4,
    },
  };
}

export type ThemeShadow = ReturnType<typeof createShadow>;
