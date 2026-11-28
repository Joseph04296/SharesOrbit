import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Briefcase, TrendingUp, TrendingDown, FileText } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Card } from '@/components';
import { Colors, Radius, Spacing, FontFamily } from '@/constants';

const ACTIONS = [
  { label: 'Portfolio', icon: Briefcase, href: '/portfolio' as const },
  { label: 'Buy Shares', icon: TrendingUp, href: '/trade?type=buy' as const },
  { label: 'Sell Shares', icon: TrendingDown, href: '/trade?type=sell' as const },
  { label: 'Statements', icon: FileText, href: '/statements' as const },
];

export function QuickActions() {
  const router = useRouter();

  return (
    <Card style={styles.card}>
      <Text style={styles.title}>Quick actions</Text>
      <View style={styles.row}>
        {ACTIONS.map(({ label, icon: Icon, href }) => (
          <Pressable
            key={label}
            onPress={() => router.push(href)}
            accessibilityRole="button"
            accessibilityLabel={label}
            style={({ pressed }) => [styles.item, pressed && { opacity: 0.7 }]}
          >
            <View style={styles.iconWrap}>
              <Icon size={20} color={Colors.secondary[700]} />
            </View>
            <Text style={styles.label}>{label}</Text>
          </Pressable>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: Spacing.md + 2,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: 15,
    color: Colors.text.primary,
    marginBottom: Spacing.md - 2,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  item: {
    alignItems: 'center',
    flex: 1,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: Colors.accent.mintSoft,
    borderWidth: 1,
    borderColor: Colors.accent.mintBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs + 2,
  },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: Colors.text.secondary,
    textAlign: 'center',
  },
});
