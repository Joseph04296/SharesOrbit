import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { Radius, Spacing } from '@/constants';
import { useThemeStyles, type ThemeTokens } from '@/theme';

interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function Card({ children, style }: CardProps) {
  const styles = useThemeStyles(createStyles);
  return <View style={[styles.card, style]}>{children}</View>;
}

const createStyles = ({ colors, shadow }: ThemeTokens) =>
  StyleSheet.create({
  card: {
    backgroundColor: colors.surface.card,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: colors.border.light,
    ...shadow.card,
  },
  });
