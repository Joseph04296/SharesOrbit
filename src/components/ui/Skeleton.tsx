import { useEffect, useState } from 'react';
import { Animated, StyleProp, StyleSheet, ViewStyle } from 'react-native';

import { Radius } from '@/constants';
import { useThemeStyles, type ThemeTokens } from '@/theme';

interface SkeletonProps {
  width?: number | `${number}%`;
  height?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}

export function Skeleton({ width = '100%', height = 14, radius = Radius.sm, style }: SkeletonProps) {
  const styles = useThemeStyles(createStyles);
  const [opacity] = useState(() => new Animated.Value(0.45));

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.9,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.45,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        styles.base,
        { width, height, borderRadius: radius, opacity },
        style,
      ]}
    />
  );
}

const createStyles = ({ colors }: ThemeTokens) =>
  StyleSheet.create({
  base: {
    backgroundColor: colors.border.light,
  },
  });
