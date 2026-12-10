import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';

import { Radius, Spacing } from '@/constants';
import { useThemeStyles, useTheme, type ThemeTokens } from '@/theme';

interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
  accessibilityLabel,
}: ButtonProps) {
  const styles = useThemeStyles(createStyles);
  const { colors } = useTheme();
  const isDisabled = disabled || loading;
  const isPrimary = variant === 'primary';

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      accessibilityLabel={accessibilityLabel ?? title}
      style={({ pressed }) => [
        styles.button,
        isPrimary ? styles.primary : styles.secondary,
        pressed && !isDisabled && (isPrimary ? styles.primaryPressed : styles.secondaryPressed),
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={isPrimary ? colors.accent.onMint : colors.text.primary} />
      ) : (
        <Text style={[styles.title, isPrimary ? styles.primaryTitle : styles.secondaryTitle]}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const createStyles = ({ colors, typography }: ThemeTokens) =>
  StyleSheet.create({
  button: {
    minHeight: 52,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm + 2,
    borderWidth: 1,
  },
  primary: {
    backgroundColor: colors.accent.mint,
    borderColor: colors.accent.mint,
  },
  primaryPressed: {
    backgroundColor: colors.secondary[600],
    borderColor: colors.secondary[600],
  },
  secondary: {
    backgroundColor: colors.surface.card,
    borderColor: colors.border.default,
  },
  secondaryPressed: {
    backgroundColor: colors.surface.subtle,
  },
  disabled: {
    opacity: 0.45,
  },
  title: {
    ...typography.button,
  },
  primaryTitle: {
    color: colors.accent.onMint,
  },
  secondaryTitle: {
    color: colors.text.primary,
  },
  });
