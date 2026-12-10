import { useMemo } from 'react';

import { useTheme, type ThemeTokens } from './ThemeProvider';

/**
 * Builds a themed StyleSheet once per palette change.
 *
 * ```ts
 * const createStyles = ({ colors, typography }: ThemeTokens) =>
 *   StyleSheet.create({ ... });
 *
 * const styles = useThemeStyles(createStyles);
 * ```
 */
export function useThemeStyles<T>(factory: (theme: ThemeTokens) => T): T {
  const theme = useTheme();
  return useMemo(() => factory(theme), [factory, theme]);
}
