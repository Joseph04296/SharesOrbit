import { Tabs } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import {
  ArrowLeftRight,
  Home as HomeIcon,
  Briefcase,
  ClipboardList,
  LineChart,
  User,
} from 'lucide-react-native';
import { Colors } from '@/constants';
import { FontFamily } from '@/constants/Typography';

function TabIcon({
  focused,
  children,
}: {
  focused: boolean;
  children: React.ReactNode;
}) {
  return (
    <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
      {children}
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.accent.mint,
        tabBarInactiveTintColor: Colors.text.muted,
        tabBarStyle: {
          backgroundColor: '#0C0D0E',
          borderTopColor: Colors.border.light,
          borderTopWidth: 1,
          height: 64,
          paddingTop: 8,
          paddingBottom: 8,
        },
        tabBarLabelStyle: {
          fontFamily: FontFamily.medium,
          fontSize: 11,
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
        name="orders"
        options={{
          title: 'Orders',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <ClipboardList size={21} color={color} strokeWidth={focused ? 2.2 : 1.8} />
            </TabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="market"
        options={{
          title: 'Markets',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <LineChart size={21} color={color} strokeWidth={focused ? 2.2 : 1.8} />
            </TabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="trade"
        options={{
          title: 'Trade',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <ArrowLeftRight size={21} color={color} strokeWidth={focused ? 2.2 : 1.8} />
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

const styles = StyleSheet.create({
  iconWrap: {
    width: 42,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: 'rgba(0, 232, 186, 0.10)',
  },
});
