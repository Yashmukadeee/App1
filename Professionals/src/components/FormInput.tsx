import React, { ComponentRef, forwardRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';

import { colors, radius, spacing, typography } from '../theme';

type LeadingIconKind = 'id' | 'lock' | 'code';
export type FormInputRef = ComponentRef<typeof TextInput>;

interface FormInputProps extends TextInputProps {
  label: string;
  error?: string | null;
  isPassword?: boolean;
  icon?: LeadingIconKind;
}

const ICON_BADGES: Record<LeadingIconKind, string> = {
  id: 'ID',
  lock: '••',
  code: '#',
};

export const FormInput = forwardRef<FormInputRef, FormInputProps>(
  ({ label, error, isPassword = false, icon, style, ...rest }, ref) => {
    const [focused, setFocused] = useState(false);
    const [hidden, setHidden] = useState(isPassword);

    return (
      <View style={styles.wrapper}>
        <Text style={styles.label}>{label}</Text>
        <View
          style={[
            styles.inputRow,
            focused && styles.inputRowFocused,
            Boolean(error) && styles.inputRowError,
          ]}>
          {icon ? (
            <View
              style={[
                styles.iconBadge,
                focused && styles.iconBadgeFocused,
              ]}>
              <Text
                style={[
                  styles.iconBadgeText,
                  focused && styles.iconBadgeTextFocused,
                ]}>
                {ICON_BADGES[icon]}
              </Text>
            </View>
          ) : null}
          <TextInput
            ref={ref}
            {...rest}
            secureTextEntry={isPassword ? hidden : false}
            placeholderTextColor={colors.textMuted}
            onFocus={e => {
              setFocused(true);
              rest.onFocus?.(e);
            }}
            onBlur={e => {
              setFocused(false);
              rest.onBlur?.(e);
            }}
            style={[styles.input, style]}
          />
          {isPassword ? (
            <Pressable
              onPress={() => setHidden(prev => !prev)}
              accessibilityRole="button"
              accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
              hitSlop={8}
              style={styles.toggleButton}>
              <Text style={styles.toggleText}>{hidden ? 'Show' : 'Hide'}</Text>
            </Pressable>
          ) : null}
        </View>
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: spacing.sm + 4,
  },
  label: {
    ...typography.label,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md - 4,
  },
  inputRowFocused: {
    borderColor: colors.primary,
  },
  inputRowError: {
    borderColor: colors.error,
  },
  iconBadge: {
    width: 28,
    height: 28,
    borderRadius: radius.sm - 2,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm + 2,
  },
  iconBadgeFocused: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  iconBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
  },
  iconBadgeTextFocused: {
    color: colors.accent,
  },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.text,
    paddingVertical: spacing.sm,
  },
  toggleButton: {
    paddingLeft: spacing.sm,
    paddingVertical: spacing.xs,
  },
  toggleText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.primary,
  },
  errorText: {
    ...typography.caption,
    color: colors.error,
    marginTop: spacing.xs,
  },
});
