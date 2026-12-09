import { StyleSheet, Text, View } from 'react-native';
import { ArrowDownLeft, ArrowUpRight, FileText } from 'lucide-react-native';
import { Card } from '@/components';
import { DemoBadge } from './DemoBadge';
import { Colors, Radius, Spacing, Typography } from '@/constants';
import { Activity } from '@/types';
import { formatSignedMwk, formatDate } from '@/utils/format';

interface RecentActivityProps {
  activities: Activity[];
}

export function RecentActivity({ activities }: RecentActivityProps) {
  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Recent activity</Text>
        <DemoBadge />
      </View>
      {activities.map((item) => (
        <View key={item.id} style={styles.row}>
          <View
            style={[
              styles.iconWrap,
              {
                backgroundColor:
                  item.amount && item.amount >= 0 ? Colors.success.light : Colors.primary[50],
              },
            ]}
          >
            {item.type === 'dividend' && (
              <ArrowDownLeft size={16} color={Colors.success.main} />
            )}
            {item.type === 'purchase' && <ArrowUpRight size={16} color={Colors.secondary[700]} />}
            {item.type === 'sale' && <ArrowDownLeft size={16} color={Colors.success.main} />}
            {item.type === 'statement' && <FileText size={16} color={Colors.text.primary} />}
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
                  { color: item.amount >= 0 ? Colors.success.main : Colors.text.primary },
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
                    item.status === 'completed' ? Colors.success.light : Colors.warning.light,
                },
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  {
                    color:
                      item.status === 'completed' ? Colors.success.dark : Colors.warning.dark,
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

const styles = StyleSheet.create({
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
    ...Typography.sectionTitle,
    fontSize: 16,
    lineHeight: 22,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm + 2,
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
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
    ...Typography.label,
    fontSize: 13,
    lineHeight: 18,
  },
  itemDate: {
    ...Typography.footnote,
    marginTop: 2,
  },
  right: {
    alignItems: 'flex-end',
    gap: 4,
  },
  amount: {
    ...Typography.change,
    fontSize: 13,
    lineHeight: 18,
  },
  statusPill: {
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  statusText: {
    ...Typography.labelSmall,
    fontSize: 10,
    lineHeight: 13,
  },
});
