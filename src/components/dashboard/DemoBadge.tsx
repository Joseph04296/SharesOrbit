import { StyleSheet, Text, View } from 'react-native';
import { Radius } from '@/constants';
import { useThemeStyles, type ThemeTokens } from '@/theme';

export function DemoBadge({ style }: { style?: object }) {
  const styles = useThemeStyles(createStyles);
  return (
    <View style={[styles.badge, style]}>
      <Text style={styles.text}>DEMO DATA</Text>
    </View>
  );
}

const createStyles = ({ colors, typography }: ThemeTokens) =>
  StyleSheet.create({
  badge: {
    backgroundColor: colors.surface.subtle,
    borderRadius: Radius.sm,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  text: {
    ...typography.labelSmall,
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 0.5,
    color: colors.text.secondary,
  },
  });
