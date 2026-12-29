import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HomeScreen } from '../screens/home/HomeScreen';
import { JobsScreen } from '../screens/jobs/JobsScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { RevenueScreen } from '../screens/revenue/RevenueScreen';
import { colors } from '../theme';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

function TabIcon({ glyph, focused }: { glyph: string; focused: boolean }) {
  return (
    <Text style={[styles.icon, focused && styles.iconFocused]}>{glyph}</Text>
  );
}

const renderHomeIcon = ({ focused }: { focused: boolean }) => (
  <TabIcon glyph="⌂" focused={focused} />
);
const renderJobIcon = ({ focused }: { focused: boolean }) => (
  <TabIcon glyph="✓" focused={focused} />
);
const renderRevenueIcon = ({ focused }: { focused: boolean }) => (
  <TabIcon glyph="₹" focused={focused} />
);
const renderProfileIcon = ({ focused }: { focused: boolean }) => (
  <TabIcon glyph="●" focused={focused} />
);

export function MainTabNavigator() {
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, 8);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: [
          styles.tabBar,
          {
            height: 56 + bottomPadding,
            paddingBottom: bottomPadding,
          },
        ],
        tabBarLabelStyle: styles.tabLabel,
      }}>
      <Tab.Screen name="Home" options={{ tabBarIcon: renderHomeIcon }}>
        {({ navigation }) => (
          <HomeScreen onOpenJobsTab={() => navigation.navigate('Job')} />
        )}
      </Tab.Screen>
      <Tab.Screen
        name="Job"
        component={JobsScreen}
        options={{ tabBarIcon: renderJobIcon }}
      />
      <Tab.Screen
        name="Revenue"
        component={RevenueScreen}
        options={{ tabBarIcon: renderRevenueIcon }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarIcon: renderProfileIcon }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.card,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    paddingTop: 6,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  icon: {
    fontSize: 18,
    color: colors.textMuted,
  },
  iconFocused: {
    color: colors.primary,
  },
});
