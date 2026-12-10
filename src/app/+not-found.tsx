import { Link, Stack } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { Screen } from '@/components';
import { Spacing } from '@/constants';
import { useTheme } from '@/theme';

export default function NotFoundScreen() {
  const { typography } = useTheme();
  return (
    <>
      <Stack.Screen options={{ title: 'Page not found' }} />
      <Screen>
        <Text style={typography.h2}>This screen doesn&apos;t exist.</Text>
        <Link href="/" asChild>
          <Pressable
            accessibilityRole="button"
            style={({ pressed }) => [styles.link, pressed && styles.pressed]}
          >
            <Text style={[typography.link, styles.linkText]}>Go to welcome screen</Text>
          </Pressable>
        </Link>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  link: {
    alignSelf: 'flex-start',
    marginTop: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  linkText: {
    fontSize: 15,
  },
  pressed: {
    opacity: 0.7,
  },
});
