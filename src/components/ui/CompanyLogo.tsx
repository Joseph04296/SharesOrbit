import { Image, StyleSheet, Text, View } from 'react-native';
import type { ImageSourcePropType } from 'react-native';

import { useThemeStyles, type ThemeTokens } from '@/theme';
import { companyLogos } from '@/constants/companyLogos';

interface CompanyLogoProps {
  name: string;
  symbol: string;
  size?: number;
  logoSource?: ImageSourcePropType | null;
}

/**
 * Renders an official company logo when available, otherwise a neutral
 * initials placeholder. Never invents a logo.
 */
export function CompanyLogo({ name, symbol, size = 40, logoSource }: CompanyLogoProps) {
  const styles = useThemeStyles(createStyles);
  const initials = symbol.slice(0, 2).toUpperCase();
  const radius = Math.round(size * 0.32);
  const source = logoSource ?? companyLogos[symbol.toUpperCase()] ?? null;

  if (source) {
    return (
      <View
        style={[
          styles.frame,
          {
            width: size,
            height: size,
            borderRadius: radius,
          },
        ]}
      >
        <Image
          source={source}
          accessibilityLabel={`${name} logo`}
          style={{ width: '100%', height: '100%' }}
          resizeMode="contain"
        />
      </View>
    );
  }

  return (
    <View
      accessibilityLabel={`${name} logo placeholder`}
      style={[styles.placeholder, { width: size, height: size, borderRadius: radius }]}
    >
      <Text style={[styles.initials, { fontSize: Math.max(11, Math.round(size * 0.34)) }]}>
        {initials}
      </Text>
    </View>
  );
}

const createStyles = ({ colors, typography }: ThemeTokens) =>
  StyleSheet.create({
  frame: {
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.light,
    overflow: 'hidden',
  },
  placeholder: {
    backgroundColor: colors.surface.muted,
    borderWidth: 1,
    borderColor: colors.border.default,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    ...typography.label,
    color: colors.text.primary,
    letterSpacing: 0.4,
  },
  });
