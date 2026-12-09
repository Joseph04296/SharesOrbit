import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { LucideIcon, Inbox } from 'lucide-react-native';

import { Colors, Typography, Spacing } from '@/constants';

interface EmptyStateProps {
  title: string;
  message?: string;
  icon?: LucideIcon;
  action?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function EmptyState({ title, message, icon: Icon = Inbox, action, style }: EmptyStateProps) {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.iconWrap}>
        <Icon size={22} color={Colors.text.muted} />
      </View>
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {action ? <View style={styles.action}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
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
    backgroundColor: Colors.surface.subtle,
    borderWidth: 1,
    borderColor: Colors.border.light,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  title: {
    ...Typography.cardTitle,
    textAlign: 'center',
  },
  message: {
    ...Typography.bodySmall,
    textAlign: 'center',
    maxWidth: 320,
  },
  action: {
    marginTop: Spacing.sm,
  },
});
