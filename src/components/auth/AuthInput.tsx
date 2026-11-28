import { StyleSheet, Text, TextInput, View, ViewStyle } from 'react-native';
import { Colors, Radius, Spacing, FontFamily } from '@/constants';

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
  const borderColor = error ? Colors.error.main : Colors.border.default;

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
          placeholderTextColor={Colors.text.muted}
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

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
  },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: Colors.text.primary,
    marginBottom: Spacing.sm - 4,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: Radius.md,
    backgroundColor: Colors.surface.card,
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
    fontFamily: FontFamily.regular,
    fontSize: 15,
    color: Colors.text.primary,
    paddingVertical: 0,
  },
  error: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: Colors.error.main,
    marginTop: Spacing.xs,
  },
});
