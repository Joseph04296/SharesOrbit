import { StyleSheet, Text, View } from 'react-native';
import { ArrowDownLeft, ArrowUpRight, FileText } from 'lucide-react-native';
import { Card } from '@/components';
import { DemoBadge } from './DemoBadge';
import { Radius, Spacing } from '@/constants';
import { useThemeStyles, useTheme, type ThemeTokens } from '@/theme';
import { Activity } from '@/types';
import { formatSignedMwk, formatDate } from '@/utils/format';

interface RecentActivityProps {
  activities: Activity[];
}

export function RecentActivity({ activities }: RecentActivityProps) {
  const styles = useThemeStyles(createStyles);
  const { colors } = useTheme();
  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Recent activity</Text>
        <DemoBadge />
      </View>
      {activities.map((item, index) => (
        <View key={item.id} style={[styles.row, index === 0 && styles.rowFirst]}>
          <View
            style={[
              styles.iconWrap,
              {
                backgroundColor:
                  item.amount && item.amount >= 0 ? colors.success.light : colors.primary[50],
              },
            ]}
          >
            {item.type === 'dividend' && (
              <ArrowDownLeft size={16} color={colors.success.main} />
            )}
            {item.type === 'purchase' && <ArrowUpRight size={16} color={colors.secondary[700]} />}
            {item.type === 'sale' && <ArrowDownLeft size={16} color={colors.success.main} />}
            {item.type === 'statement' && <FileText size={16} color={colors.text.primary} />}
          </View>
          <View style={styles.info}>
            <Text style={styles.itemTitle}>{item.title}</Text>
            <Text style={styles.itemDate}>{formatDate(item.date)}</Text>
          </View>
          <View style={styles.right}>
            {item.amount !== null && (
              <Text
                style={[
                  styles.amount,
                  { color: item.amount >= 0 ? colors.success.main : colors.text.primary },
                ]}
              >
                {formatSignedMwk(item.amount)}
              </Text>
            )}
            <View
              style={[
                styles.statusPill,
                {
                  backgroundColor:
                    item.status === 'completed' ? colors.success.light : colors.warning.light,
                },
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  {
                    color:
                      item.status === 'completed' ? colors.success.dark : colors.warning.dark,
                  },
                ]}
              >
                {item.status === 'completed' ? 'Completed' : 'Pending'}
              </Text>
            </View>
          </View>
        </View>
      ))}
    </Card>
  );
}

const createStyles = ({ colors, typography }: ThemeTokens) =>
  StyleSheet.create({
  card: {
    paddingVertical: Spacing.md + 2,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  title: {
    ...typography.sectionTitle,
    fontSize: 16,
    lineHeight: 22,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm + 2,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  rowFirst: {
    borderTopWidth: 0,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm + 2,
  },
  info: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  itemTitle: {
    ...typography.label,
    fontSize: 13,
    lineHeight: 18,
  },
  itemDate: {
    ...typography.footnote,
    marginTop: 2,
  },
  right: {
    alignItems: 'flex-end',
    gap: 4,
  },
  amount: {
    ...typography.change,
    fontSize: 13,
    lineHeight: 18,
  },
  statusPill: {
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  statusText: {
    ...typography.labelSmall,
    fontSize: 10,
    lineHeight: 13,
  },
  });
