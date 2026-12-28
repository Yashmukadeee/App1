import React from 'react';
import { Platform, StatusBar } from 'react-native';
import {
  SafeAreaProvider,
  initialWindowMetrics,
} from 'react-native-safe-area-context';

import { AppProvider } from './src/context/AppContext';
import { RootNavigator } from './src/navigation/RootNavigator';

const webInitialMetrics = {
  frame: { x: 0, y: 0, width: 0, height: 0 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

function App() {
  return (
    <SafeAreaProvider
      initialMetrics={
        Platform.OS === 'web' ? webInitialMetrics : initialWindowMetrics
      }>
      <AppProvider>
        <StatusBar barStyle="light-content" />
        <RootNavigator />
      </AppProvider>
    </SafeAreaProvider>
  );
}

export default App;
