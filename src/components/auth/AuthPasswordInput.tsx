import { useState } from 'react';
import { Pressable } from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { AuthInput } from './AuthInput';
import { useTheme } from '@/theme';

interface AuthPasswordInputProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  error?: string | null;
}

export function AuthPasswordInput({
  label,
  value,
  onChangeText,
  placeholder,
  error,
}: AuthPasswordInputProps) {
  const { colors } = useTheme();
  const [visible, setVisible] = useState(false);

  return (
    <AuthInput
      label={label}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      error={error}
      autoCapitalize="none"
      secureTextEntry={!visible}
      trailing={
        <Pressable
          onPress={() => setVisible((v) => !v)}
          accessibilityLabel={visible ? 'Hide password' : 'Show password'}
          accessibilityRole="button"
          style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}
        >
          {visible ? (
            <EyeOff size={20} color={colors.text.muted} />
          ) : (
            <Eye size={20} color={colors.text.muted} />
          )}
        </Pressable>
      }
    />
  );
}
