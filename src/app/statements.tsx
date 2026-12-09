import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack } from 'expo-router';
import { FileText } from 'lucide-react-native';

import { Card, ContentContainer, EmptyState } from '@/components';
import { DemoBadge } from '@/components/dashboard';
import { mockStatements } from '@/services';
import { Colors, Radius, Spacing, Typography } from '@/constants';

export default function StatementsScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Statements', headerShown: true }} />
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <ContentContainer>
            <View style={styles.headerRow}>
              <Text style={styles.title}>Statements</Text>
              <DemoBadge />
            </View>
            <Text style={styles.subtitle}>Sample account statements available for demo.</Text>

            <Card style={styles.card}>
              {mockStatements.length === 0 ? (
                <EmptyState
                  title="No statements available"
                  message="Statements will appear here once your broker account is connected."
                />
              ) : (
                mockStatements.map((statement, index) => (
                  <View key={statement.id} style={[styles.row, index === 0 && styles.rowFirst]}>
                    <View style={styles.iconWrap}>
                      <FileText size={18} color={Colors.secondary[700]} />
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

            <Text style={styles.footnote}>
              Statement downloads will be available once your broker account is connected.
            </Text>
          </ContentContainer>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background.main,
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
    ...Typography.screenTitleCompact,
  },
  subtitle: {
    ...Typography.body,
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
    borderTopColor: Colors.border.light,
  },
  rowFirst: {
    borderTopWidth: 0,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    backgroundColor: Colors.accent.mintSoft,
    borderWidth: 1,
    borderColor: Colors.accent.mintBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm + 2,
  },
  info: {
    flex: 1,
  },
  rowTitle: {
    ...Typography.label,
    fontSize: 14,
    lineHeight: 20,
  },
  period: {
    ...Typography.caption,
    marginTop: 2,
  },
  size: {
    ...Typography.labelSmall,
    fontSize: 12,
    lineHeight: 16,
    color: Colors.text.secondary,
  },
  footnote: {
    ...Typography.footnote,
    textAlign: 'center',
    marginTop: Spacing.lg,
  },
});
