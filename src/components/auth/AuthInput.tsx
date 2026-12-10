import { StyleSheet, Text, TextInput, View, ViewStyle } from 'react-native';
import { Radius, Spacing } from '@/constants';
import { useThemeStyles, useTheme, type ThemeTokens } from '@/theme';

interface AuthInputProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  error?: string | null;
  keyboardType?: 'default' | 'email-address' | 'phone-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words';
  secureTextEntry?: boolean;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  style?: ViewStyle;
}

export function AuthInput({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  secureTextEntry = false,
  leading,
  trailing,
  style,
}: AuthInputProps) {
  const styles = useThemeStyles(createStyles);
  const { colors } = useTheme();
  const borderColor = error ? colors.error.main : colors.border.default;

  return (
    <View style={[styles.container, style]}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.field, { borderColor }]}>
        {leading && <View style={styles.leading}>{leading}</View>}
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.text.muted}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          secureTextEntry={secureTextEntry}
          accessibilityLabel={label}
        />
        {trailing && <View style={styles.trailing}>{trailing}</View>}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const createStyles = ({ colors, typography }: ThemeTokens) =>
  StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
  },
  label: {
    ...typography.label,
    color: colors.text.primary,
    marginBottom: Spacing.sm - 4,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: Radius.md,
    backgroundColor: colors.surface.card,
    paddingHorizontal: Spacing.md - 2,
    height: 52,
  },
  leading: {
    marginRight: Spacing.sm,
  },
  trailing: {
    marginLeft: Spacing.sm,
  },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.text.primary,
    paddingVertical: 0,
  },
  error: {
    ...typography.caption,
    color: colors.error.main,
    marginTop: Spacing.xs,
  },
  });
