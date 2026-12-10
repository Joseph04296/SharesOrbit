import { StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Spacing } from '@/constants';
import { useThemeStyles, type ThemeTokens } from '@/theme';
import { ContentContainer } from './ContentContainer';

interface ScreenProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function Screen({ children, style }: ScreenProps) {
  const styles = useThemeStyles(createStyles);
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ContentContainer style={[styles.content, style]}>{children}</ContentContainer>
    </SafeAreaView>
  );
}

const createStyles = ({ colors }: ThemeTokens) =>
  StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background.main,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
  },
  });
