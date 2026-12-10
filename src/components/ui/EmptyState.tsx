import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { LucideIcon, Inbox } from 'lucide-react-native';

import { Spacing } from '@/constants';
import { useThemeStyles, useTheme, type ThemeTokens } from '@/theme';

interface EmptyStateProps {
  title: string;
  message?: string;
  icon?: LucideIcon;
  action?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function EmptyState({ title, message, icon: Icon = Inbox, action, style }: EmptyStateProps) {
  const styles = useThemeStyles(createStyles);
  const { colors } = useTheme();
  return (
    <View style={[styles.container, style]}>
      <View style={styles.iconWrap}>
        <Icon size={22} color={colors.text.muted} />
      </View>
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {action ? <View style={styles.action}>{action}</View> : null}
    </View>
  );
}

const createStyles = ({ colors, typography }: ThemeTokens) =>
  StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm - 2,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface.subtle,
    borderWidth: 1,
    borderColor: colors.border.light,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  title: {
    ...typography.cardTitle,
    textAlign: 'center',
  },
  message: {
    ...typography.bodySmall,
    textAlign: 'center',
    maxWidth: 320,
  },
  action: {
    marginTop: Spacing.sm,
  },
  });
