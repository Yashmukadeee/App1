import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import odpLogo from '../assets/odp-logo.png';
import { colors, radius, spacing } from '../theme';

interface BrandMarkProps {
  compact?: boolean;
  subtitle?: string;
}

export function BrandMark({
  compact = false,
  subtitle = 'PROFESSIONALS PORTAL',
}: BrandMarkProps) {
  return (
    <View style={styles.container}>
      <Image
        source={odpLogo}
        style={compact ? styles.logoCompact : styles.logoDefault}
        resizeMode="contain"
        accessibilityLabel="ODP logo"
      />
      <View style={styles.pill}>
        <Text style={styles.pillText}>{subtitle}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  logoDefault: {
    width: 108,
    height: 72,
    marginBottom: spacing.xs + 2,
  },
  logoCompact: {
    width: 84,
    height: 56,
    marginBottom: spacing.xs,
  },
  pill: {
    backgroundColor: 'rgba(227, 250, 28, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(227, 250, 28, 0.35)',
    paddingHorizontal: spacing.md - 2,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
  pillText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
    color: colors.accent,
  },
});
