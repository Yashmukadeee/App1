import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { BrandMark } from '../../components/BrandMark';
import { FormInput, FormInputRef } from '../../components/FormInput';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useApp } from '../../context/AppContext';
import type { AuthStackParamList } from '../../navigation/types';
import {
  DEMO_DEFAULT_ID,
  DEMO_DEFAULT_PASSWORD,
  loginProfessional,
} from '../../services/authService';
import { colors, radius, shadows, spacing, typography } from '../../theme';
import {
  validatePassword,
  validateProfessionalId,
} from '../../utils/validation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const { loginSession } = useApp();
  const passwordRef = useRef<FormInputRef>(null);

  const [professionalId, setProfessionalId] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [idError, setIdError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    const nextIdError = validateProfessionalId(professionalId);
    const nextPasswordError = validatePassword(password);

    setIdError(nextIdError);
    setPasswordError(nextPasswordError);
    setAuthError(null);

    if (nextIdError || nextPasswordError) {
      return;
    }

    setSubmitting(true);
    try {
      const result = await loginProfessional({
        professionalId: professionalId.trim(),
        password,
        rememberMe,
      });
      if (result.success) {
        loginSession(professionalId.trim(), rememberMe);
      } else {
        setAuthError(result.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleFillDemo = () => {
    setProfessionalId(DEMO_DEFAULT_ID);
    setPassword(DEMO_DEFAULT_PASSWORD);
    setIdError(null);
    setPasswordError(null);
    setAuthError(null);
  };

  const handleForgotPassword = () => {
    navigation.navigate('ForgotPassword', {
      professionalId: professionalId.trim() || undefined,
    });
  };

  return (
    <ScreenContainer hero={<BrandMark />}>
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>
            Sign in with your Professional ID and password to continue.
          </Text>
        </View>

        <FormInput
          label="Professional ID"
          placeholder="Enter your ID (e.g. PRO-1024)"
          icon="id"
          value={professionalId}
          onChangeText={value => {
            setProfessionalId(value);
            if (idError) {
              setIdError(null);
            }
            if (authError) {
              setAuthError(null);
            }
          }}
          error={idError}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => passwordRef.current?.focus()}
          testID="login-id-input"
        />

        <FormInput
          ref={passwordRef}
          label="Password"
          placeholder="Enter your password"
          icon="lock"
          value={password}
          onChangeText={value => {
            setPassword(value);
            if (passwordError) {
              setPasswordError(null);
            }
            if (authError) {
              setAuthError(null);
            }
          }}
          error={passwordError}
          isPassword
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="done"
          onSubmitEditing={handleLogin}
          testID="login-password-input"
        />

        <View style={styles.optionsRow}>
          <Pressable
            onPress={() => setRememberMe(prev => !prev)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: rememberMe }}
            hitSlop={8}
            style={styles.rememberRow}
            testID="remember-me-toggle">
            <View
              style={[
                styles.checkbox,
                rememberMe && styles.checkboxChecked,
              ]}>
              {rememberMe ? <Text style={styles.checkmark}>✓</Text> : null}
            </View>
            <Text style={styles.rememberText}>Keep me signed in</Text>
          </Pressable>

          <Pressable
            onPress={handleForgotPassword}
            accessibilityRole="button"
            hitSlop={8}
            style={styles.forgotLink}
            testID="forgot-password-link">
            <Text style={styles.forgotLinkText}>Forgot Password?</Text>
          </Pressable>
        </View>

        {authError ? (
          <View style={styles.errorBanner} testID="login-auth-error">
            <Text style={styles.errorBannerText}>{authError}</Text>
          </View>
        ) : null}

        <PrimaryButton
          title="Sign In"
          onPress={handleLogin}
          loading={submitting}
          testID="login-submit-button"
        />

        <Pressable
          onPress={handleFillDemo}
          accessibilityRole="button"
          hitSlop={8}
          style={styles.demoHelper}
          testID="login-fill-demo-button">
          <Text style={styles.demoHelperText}>
            Use demo account ({DEMO_DEFAULT_ID} / {DEMO_DEFAULT_PASSWORD})
          </Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg + 2,
    padding: spacing.md + 4,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.subtle,
  },
  cardHeader: {
    marginBottom: spacing.md,
  },
  title: {
    ...typography.title,
    fontSize: 24,
    lineHeight: 30,
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
  },
  optionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: -spacing.xs,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkmark: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.accent,
    lineHeight: 14,
  },
  rememberText: {
    ...typography.caption,
    color: colors.text,
    fontWeight: '500',
  },
  forgotLink: {
    paddingVertical: spacing.xs,
  },
  forgotLinkText: {
    ...typography.label,
    color: colors.primary,
  },
  errorBanner: {
    marginBottom: spacing.md,
    backgroundColor: '#FCECEC',
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: radius.sm,
    padding: spacing.sm + 4,
  },
  errorBannerText: {
    ...typography.caption,
    color: colors.error,
    fontWeight: '600',
  },
  demoHelper: {
    marginTop: spacing.sm + 2,
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  demoHelperText: {
    ...typography.caption,
    color: colors.textMuted,
    fontWeight: '600',
  },
});
