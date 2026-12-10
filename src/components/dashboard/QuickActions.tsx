import { useState } from 'react';
import { Animated, Pressable, StyleSheet, Text } from 'react-native';
import { ArrowDownLeft, ArrowUpRight, Briefcase, FileText } from 'lucide-react-native';
import { useRouter } from 'expo-router';

import { Spacing } from '@/constants';
import { useTheme, useThemeStyles, type ThemeTokens } from '@/theme';
import { useReducedMotion } from '@/hooks/useReducedMotion';

function ActionButton({
  label,
  icon: Icon,
  href,
  tint,
  reduceMotion,
}: {
  label: string;
  icon: typeof ArrowUpRight;
  href: '/trade?type=buy' | '/trade?type=sell' | '/portfolio' | '/statements';
  tint: string;
  reduceMotion: boolean;
}) {
  const styles = useThemeStyles(createStyles);
  const router = useRouter();
  const [scale] = useState(() => new Animated.Value(1));

  const pressIn = () => {
    if (reduceMotion) return;
    Animated.spring(scale, { toValue: 0.96, useNativeDriver: true, speed: 50, bounciness: 0 }).start();
  };
  const pressOut = () => {
    if (reduceMotion) return;
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 30, bounciness: 4 }).start();
  };

  return (
    <Pressable
      onPress={() => router.push(href)}
      onPressIn={pressIn}
      onPressOut={pressOut}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={styles.item}
    >
      <Animated.View style={[styles.iconWrap, { transform: [{ scale }] }]}>
        <Icon size={20} color={tint} strokeWidth={2} />
      </Animated.View>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

export function QuickActions() {
  const styles = useThemeStyles(createStyles);
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();

  const actions = [
    { label: 'Buy', icon: ArrowUpRight, href: '/trade?type=buy' as const, tint: colors.accent.mint },
    { label: 'Sell', icon: ArrowDownLeft, href: '/trade?type=sell' as const, tint: colors.text.primary },
    { label: 'Portfolio', icon: Briefcase, href: '/portfolio' as const, tint: colors.accent.cyan },
    { label: 'Statements', icon: FileText, href: '/statements' as const, tint: colors.text.primary },
  ];

  return (
    <Animated.View style={styles.row}>
      {actions.map((action) => (
        <ActionButton key={action.label} {...action} reduceMotion={reduceMotion} />
      ))}
    </Animated.View>
  );
}

const createStyles = ({ colors, typography }: ThemeTokens) =>
  StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  item: {
    alignItems: 'center',
    flex: 1,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: colors.surface.card,
    borderWidth: 1,
    borderColor: colors.border.default,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  label: {
    ...typography.labelSmall,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  });
