import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';

import { Colors, FontFamily, Radius, Spacing } from '@/constants';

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
        <ActivityIndicator color={isPrimary ? Colors.primary[900] : Colors.text.primary} />
      ) : (
        <Text style={[styles.title, isPrimary ? styles.primaryTitle : styles.secondaryTitle]}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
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
    backgroundColor: Colors.accent.mint,
    borderColor: Colors.accent.mint,
  },
  primaryPressed: {
    backgroundColor: Colors.secondary[600],
    borderColor: Colors.secondary[600],
  },
  secondary: {
    backgroundColor: Colors.surface.card,
    borderColor: Colors.border.default,
  },
  secondaryPressed: {
    backgroundColor: Colors.surface.subtle,
  },
  disabled: {
    opacity: 0.45,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: 15,
    lineHeight: 20,
  },
  primaryTitle: {
    color: Colors.primary[900],
  },
  secondaryTitle: {
    color: Colors.text.primary,
  },
});
