import { StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Typography } from '@/constants';

export function DemoBadge({ style }: { style?: object }) {
  return (
    <View style={[styles.badge, style]}>
      <Text style={styles.text}>DEMO DATA</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    backgroundColor: Colors.surface.subtle,
    borderRadius: Radius.sm,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  text: {
    ...Typography.labelSmall,
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 0.5,
    color: Colors.text.secondary,
  },
});
