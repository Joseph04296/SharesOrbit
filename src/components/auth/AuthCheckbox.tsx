import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { Colors, FontFamily } from '@/constants';

interface AuthCheckboxProps {
  checked: boolean;
  onToggle: () => void;
  label: string;
  linkText?: string;
  onLinkPress?: () => void;
}

export function AuthCheckbox({ checked, onToggle, label, linkText, onLinkPress }: AuthCheckboxProps) {
  return (
    <View style={styles.row}>
      <Pressable
        onPress={onToggle}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        accessibilityLabel={label}
        style={({ pressed }) => [styles.box, checked && styles.boxChecked, pressed && { opacity: 0.7 }]}
      >
        {checked && <Check size={14} color={Colors.primary[900]} />}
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

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  box: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: Colors.border.strong,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface.card,
    marginRight: 10,
  },
  boxChecked: {
    backgroundColor: Colors.secondary[700],
    borderColor: Colors.secondary[700],
  },
  label: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
    color: Colors.text.secondary,
  },
  link: {
    fontFamily: FontFamily.semiBold,
    color: Colors.secondary[700],
  },
});
