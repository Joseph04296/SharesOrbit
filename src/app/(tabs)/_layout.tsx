import { Tabs } from 'expo-router';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Home as HomeIcon,
  Briefcase,
  LineChart,
  User,
} from 'lucide-react-native';

import { useTheme } from '@/theme';

function TabIcon({
  focused,
  children,
}: {
  focused: boolean;
  children: React.ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        width: 42,
        height: 30,
        borderRadius: 15,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: focused ? colors.accent.mintSoft : 'transparent',
      }}
    >
      {children}
    </View>
  );
}

export default function TabLayout() {
  const { colors, typography } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent.mint,
        tabBarInactiveTintColor: colors.text.muted,
        tabBarStyle: {
          backgroundColor: colors.background.nav,
          borderTopColor: colors.border.light,
          borderTopWidth: 1,
          // Keep the 64px design height for the icons + labels, then add the
          // device's bottom inset so nothing sits under the home indicator or
          // Android gesture bar.
          height: 64 + insets.bottom,
          paddingTop: 8,
          paddingBottom: Math.max(insets.bottom, 8),
        },
        tabBarLabelStyle: {
          ...typography.navLabel,
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <HomeIcon size={21} color={color} strokeWidth={focused ? 2.2 : 1.8} />
            </TabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="market"
        options={{
          title: 'Market',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <LineChart size={21} color={color} strokeWidth={focused ? 2.2 : 1.8} />
            </TabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="portfolio"
        options={{
          title: 'Portfolio',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <Briefcase size={21} color={color} strokeWidth={focused ? 2.2 : 1.8} />
            </TabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <User size={21} color={color} strokeWidth={focused ? 2.2 : 1.8} />
            </TabIcon>
          ),
        }}
      />
    </Tabs>
  );
}
