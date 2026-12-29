import React from 'react';
import { StyleSheet, View, ViewProps } from 'react-native';

export const initialWindowMetrics = {
  frame: { x: 0, y: 0, width: 0, height: 0 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

export function useSafeAreaInsets() {
  return initialWindowMetrics.insets;
}

export function SafeAreaProvider({ children, style, ...rest }: ViewProps) {
  return (
    <View style={[styles.fill, style]} {...rest}>
      {children}
    </View>
  );
}

interface SafeAreaViewProps extends ViewProps {
  edges?: readonly string[];
}

export function SafeAreaView({
  children,
  style,
  edges: _edges,
  ...rest
}: SafeAreaViewProps) {
  return (
    <View style={[styles.fill, style]} {...rest}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
});
