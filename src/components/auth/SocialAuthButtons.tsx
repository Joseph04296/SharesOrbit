import { Pressable, StyleSheet, Text, View } from 'react-native';
import FontAwesome from '@expo/vector-icons/FontAwesome';

import { Colors, Radius, Spacing, Typography } from '@/constants';

export type SocialProvider = 'Google' | 'Apple';

interface SocialAuthButtonsProps {
  onUnavailable: (provider: SocialProvider) => void;
}

function SocialButton({
  provider,
  icon,
  onPress,
}: {
  provider: SocialProvider;
  icon: 'google' | 'apple';
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Continue with ${provider}`}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <FontAwesome name={icon} size={18} color={Colors.text.primary} />
      <Text style={styles.buttonText}>{provider}</Text>
    </Pressable>
  );
}

/** Monochrome social entry points that match the SharesOrbit dark theme. */
export function SocialAuthButtons({ onUnavailable }: SocialAuthButtonsProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.dividerRow}>
        <View style={styles.line} />
        <Text style={styles.dividerText}>or continue with</Text>
        <View style={styles.line} />
      </View>
      <View style={styles.row}>
        <SocialButton
          provider="Google"
          icon="google"
          onPress={() => onUnavailable('Google')}
        />
        <SocialButton
          provider="Apple"
          icon="apple"
          onPress={() => onUnavailable('Apple')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: Spacing.lg,
    gap: Spacing.md,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border.light,
  },
  dividerText: {
    ...Typography.caption,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  button: {
    flex: 1,
    minHeight: 50,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.border.default,
    backgroundColor: Colors.surface.card,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  buttonText: {
    ...Typography.button,
    fontSize: 14,
    color: Colors.text.primary,
  },
  pressed: {
    opacity: 0.7,
  },
});
