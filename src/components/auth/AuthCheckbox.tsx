import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { useThemeStyles, useTheme, type ThemeTokens } from '@/theme';

interface AuthCheckboxProps {
  checked: boolean;
  onToggle: () => void;
  label: string;
  linkText?: string;
  onLinkPress?: () => void;
}

export function AuthCheckbox({ checked, onToggle, label, linkText, onLinkPress }: AuthCheckboxProps) {
  const styles = useThemeStyles(createStyles);
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <Pressable
        onPress={onToggle}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        accessibilityLabel={label}
        style={({ pressed }) => [styles.box, checked && styles.boxChecked, pressed && { opacity: 0.7 }]}
      >
        {checked && <Check size={14} color={colors.accent.onMint} />}
      </Pressable>
      <Text style={styles.label}>
        {label}
        {linkText && onLinkPress && ' '}
        {linkText && onLinkPress && (
          <Text style={styles.link} onPress={onLinkPress}>
            {linkText}
          </Text>
        )}
      </Text>
    </View>
  );
}

const createStyles = ({ colors, typography }: ThemeTokens) =>
  StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  box: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.border.strong,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface.card,
    marginRight: 10,
  },
  boxChecked: {
    backgroundColor: colors.secondary[700],
    borderColor: colors.secondary[700],
  },
  label: {
    flex: 1,
    ...typography.bodySmall,
    color: colors.text.secondary,
  },
  link: {
    ...typography.link,
    fontSize: 13,
    color: colors.secondary[700],
  },
  });
