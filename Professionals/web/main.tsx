import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { StyleSheet, View } from 'react-native';

import { ForgotPasswordScreen } from '../src/screens/auth/ForgotPasswordScreen';
import { LoginScreen } from '../src/screens/auth/LoginScreen';
import type { AuthStackParamList } from '../src/navigation/types';
import { colors } from '../src/theme';

type RouteState =
  | { name: 'Login'; params: undefined }
  | {
      name: 'ForgotPassword';
      params: AuthStackParamList['ForgotPassword'];
    };

function WebApp() {
  const [route, setRoute] = useState<RouteState>({
    name: 'Login',
    params: undefined,
  });

  const navigation = {
    navigate: (name: keyof AuthStackParamList, params?: unknown) => {
      setRoute({ name, params } as RouteState);
    },
    goBack: () => {
      setRoute({ name: 'Login', params: undefined });
    },
  } as any;

  return (
    <View style={styles.root}>
      {route.name === 'Login' ? (
        <LoginScreen
          navigation={navigation}
          route={{ key: 'login', name: 'Login', params: undefined }}
        />
      ) : (
        <ForgotPasswordScreen
          navigation={navigation}
          route={{
            key: 'forgot-password',
            name: 'ForgotPassword',
            params: route.params,
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    height: '100vh' as any,
    overflow: 'hidden',
    backgroundColor: colors.background,
  },
});

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(<WebApp />);
}
