import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, layout, radius, spacing } from '../theme';

interface ScreenContainerProps {
  hero?: React.ReactNode;
  children: React.ReactNode;
}

export function ScreenContainer({ hero, children }: ScreenContainerProps) {
  return (
    <View style={styles.root}>
      {/* Match top safe area to the forest-green hero so light status bar icons stay visible on iOS */}
      <SafeAreaView
        edges={['top']}
        style={hero ? styles.topSafeHero : styles.topSafeDefault}
      />
      <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.safeArea}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.viewport}>
            {hero ? (
              <View style={styles.heroBand}>
                <View style={styles.heroInner}>{hero}</View>
              </View>
            ) : null}
            <View style={[styles.body, hero ? styles.bodyOverlap : null]}>
              <View style={styles.inner}>{children}</View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  topSafeHero: {
    flex: 0,
    backgroundColor: colors.primary,
  },
  topSafeDefault: {
    flex: 0,
    backgroundColor: colors.background,
  },
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  flex: {
    flex: 1,
  },
  viewport: {
    flex: 1,
    overflow: 'hidden',
  },
  heroBand: {
    backgroundColor: colors.primary,
    paddingTop: spacing.md + 4,
    paddingBottom: spacing.xl + spacing.sm,
    paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: radius.lg + 8,
    borderBottomRightRadius: radius.lg + 8,
  },
  heroInner: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
  },
  body: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  bodyOverlap: {
    marginTop: -spacing.lg - 4,
  },
  inner: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
  },
});
