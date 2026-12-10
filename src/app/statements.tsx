import { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack } from 'expo-router';
import { FileText } from 'lucide-react-native';

import { Card, ContentContainer, EmptyState, ErrorState, Skeleton } from '@/components';
import { DemoBadge } from '@/components/dashboard';
import { api } from '@/services';
import { useAsyncData } from '@/hooks/useAsyncData';
import { Radius, Spacing } from '@/constants';
import { useThemeStyles, useTheme, type ThemeTokens } from '@/theme';

export default function StatementsScreen() {
  const styles = useThemeStyles(createStyles);
  const { colors } = useTheme();
  const statements = useAsyncData(() => api.getStatements());
  const [refreshing, setRefreshing] = useState(false);
  const items = statements.data ?? [];
  const loading = statements.loading && !statements.data;

  const handleRefresh = async () => {
    setRefreshing(true);
    await statements.refresh();
    setRefreshing(false);
  };

  return (
    <>
      <Stack.Screen options={{ title: 'Statements', headerShown: true }} />
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={colors.accent.mint}
              colors={[colors.accent.mint]}
            />
          }
        >
          <ContentContainer>
            <View style={styles.headerRow}>
              <Text style={styles.title}>Statements</Text>
              <DemoBadge />
            </View>
            <Text style={styles.subtitle}>Sample account statements available for demo.</Text>

            {loading ? (
              <Card style={styles.card}>
                {[0, 1, 2].map((row) => (
                  <View key={row} style={styles.skeletonRow}>
                    <Skeleton width={36} height={36} radius={Radius.md} />
                    <View style={styles.skeletonInfo}>
                      <Skeleton height={12} width="52%" />
                      <Skeleton height={10} width="34%" style={styles.skeletonLine} />
                    </View>
                    <Skeleton height={10} width={42} />
                  </View>
                ))}
              </Card>
            ) : statements.error ? (
              <ErrorState
                message={statements.error}
                onRetry={() => {
                  void statements.refresh();
                }}
              />
            ) : (
              <Card style={styles.card}>
                {items.length === 0 ? (
                  <EmptyState
                    title="No statements available"
                    message="Statements will appear here once your broker account is connected."
                  />
                ) : (
                  items.map((statement, index) => (
                    <View key={statement.id} style={[styles.row, index === 0 && styles.rowFirst]}>
                      <View style={styles.iconWrap}>
                        <FileText size={18} color={colors.secondary[700]} />
                      </View>
                      <View style={styles.info}>
                        <Text style={styles.rowTitle}>{statement.title}</Text>
                        <Text style={styles.period}>{statement.period}</Text>
                      </View>
                      <Text style={styles.size}>{statement.size}</Text>
                    </View>
                  ))
                )}
              </Card>
            )}

            <Text style={styles.footnote}>
              Statement downloads will be available once your broker account is connected.
            </Text>
          </ContentContainer>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const createStyles = ({ colors, typography }: ThemeTokens) =>
  StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background.main,
  },
  scroll: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xxl,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    ...typography.screenTitleCompact,
  },
  subtitle: {
    ...typography.body,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 4,
    marginBottom: Spacing.lg,
  },
  card: {
    paddingVertical: Spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm + 4,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  rowFirst: {
    borderTopWidth: 0,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    backgroundColor: colors.accent.mintSoft,
    borderWidth: 1,
    borderColor: colors.accent.mintBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm + 2,
  },
  info: {
    flex: 1,
  },
  rowTitle: {
    ...typography.label,
    fontSize: 14,
    lineHeight: 20,
  },
  period: {
    ...typography.caption,
    marginTop: 2,
  },
  size: {
    ...typography.labelSmall,
    fontSize: 12,
    lineHeight: 16,
    color: colors.text.secondary,
  },
  skeletonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 2,
    paddingVertical: Spacing.sm + 4,
  },
  skeletonInfo: {
    flex: 1,
  },
  skeletonLine: {
    marginTop: 7,
  },
  footnote: {
    ...typography.footnote,
    textAlign: 'center',
    marginTop: Spacing.lg,
  },
  });
