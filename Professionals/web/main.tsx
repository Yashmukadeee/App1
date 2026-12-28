import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppProvider, useApp } from '../src/context/AppContext';
import type {
  AuthStackParamList,
  MainTabParamList,
} from '../src/navigation/types';
import { ForgotPasswordScreen } from '../src/screens/auth/ForgotPasswordScreen';
import { LoginScreen } from '../src/screens/auth/LoginScreen';
import { HomeScreen } from '../src/screens/home/HomeScreen';
import { JobsScreen } from '../src/screens/jobs/JobsScreen';
import { ProfileScreen } from '../src/screens/profile/ProfileScreen';
import { RevenueScreen } from '../src/screens/revenue/RevenueScreen';
import { colors, spacing } from '../src/theme';

type AuthRouteState =
  | { name: 'Login'; params: undefined }
  | {
      name: 'ForgotPassword';
      params: AuthStackParamList['ForgotPassword'];
    };

const TABS: { key: keyof MainTabParamList; label: string; glyph: string }[] = [
  { key: 'Home', label: 'Home', glyph: '⌂' },
  { key: 'Job', label: 'Job', glyph: '✓' },
  { key: 'Revenue', label: 'Revenue', glyph: '₹' },
  { key: 'Profile', label: 'Profile', glyph: '●' },
];

function WebShell() {
  const { isAuthenticated } = useApp();
  const [authRoute, setAuthRoute] = useState<AuthRouteState>({
    name: 'Login',
    params: undefined,
  });
  const [activeTab, setActiveTab] = useState<keyof MainTabParamList>('Home');

  const authNavigation = {
    navigate: (name: keyof AuthStackParamList, params?: unknown) => {
      setAuthRoute({ name, params } as AuthRouteState);
    },
    goBack: () => {
      setAuthRoute({ name: 'Login', params: undefined });
    },
  } as any;

  if (!isAuthenticated) {
    return (
      <View style={styles.authRoot}>
        {authRoute.name === 'Login' ? (
          <LoginScreen
            navigation={authNavigation}
            route={{ key: 'login', name: 'Login', params: undefined }}
          />
        ) : (
          <ForgotPasswordScreen
            navigation={authNavigation}
            route={{
              key: 'forgot-password',
              name: 'ForgotPassword',
              params: authRoute.params,
            }}
          />
        )}
      </View>
    );
  }

  return (
    <View style={styles.appRoot}>
      <View style={styles.tabBody}>
        {activeTab === 'Home' ? (
          <HomeScreen onOpenJobsTab={() => setActiveTab('Job')} />
        ) : null}
        {activeTab === 'Job' ? <JobsScreen /> : null}
        {activeTab === 'Revenue' ? <RevenueScreen /> : null}
        {activeTab === 'Profile' ? <ProfileScreen /> : null}
      </View>

      <View style={styles.tabBar}>
        {TABS.map(tab => {
          const active = activeTab === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              style={styles.tabItem}
              testID={`web-tab-${tab.key.toLowerCase()}`}>
              <Text style={[styles.tabGlyph, active && styles.tabActive]}>
                {tab.glyph}
              </Text>
              <Text style={[styles.tabLabel, active && styles.tabActive]}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  authRoot: {
    flex: 1,
    height: '100vh' as any,
    overflow: 'hidden',
    backgroundColor: colors.background,
  },
  appRoot: {
    flex: 1,
    height: '100vh' as any,
    overflow: 'hidden',
    backgroundColor: colors.background,
  },
  tabBody: {
    flex: 1,
    overflow: 'hidden',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: spacing.xs + 2,
    height: 62,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabGlyph: {
    fontSize: 18,
    color: colors.textMuted,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
    marginTop: 2,
  },
  tabActive: {
    color: colors.primary,
  },
});

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <AppProvider>
      <WebShell />
    </AppProvider>,
  );
}
