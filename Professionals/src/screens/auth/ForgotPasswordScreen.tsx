import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { BrandMark } from '../../components/BrandMark';
import { FormInput, FormInputRef } from '../../components/FormInput';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import type { AuthStackParamList } from '../../navigation/types';
import {
  requestPasswordReset,
  verifyAndResetPassword,
} from '../../services/authService';
import { colors, radius, shadows, spacing, typography } from '../../theme';
import {
  validateConfirmPassword,
  validatePassword,
  validateProfessionalId,
  validateResetCode,
} from '../../utils/validation';

type Props = NativeStackScreenProps<AuthStackParamList, 'ForgotPassword'>;
type ResetStep = 'request' | 'verify' | 'done';

export function ForgotPasswordScreen({ navigation, route }: Props) {
  const newPasswordRef = useRef<FormInputRef>(null);
  const confirmPasswordRef = useRef<FormInputRef>(null);

  const [step, setStep] = useState<ResetStep>('request');
  const [professionalId, setProfessionalId] = useState(
    route.params?.professionalId ?? '',
  );
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [idError, setIdError] = useState<string | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const handleSendCode = async () => {
    const nextIdError = validateProfessionalId(professionalId);
    setIdError(nextIdError);

    if (nextIdError) {
      return;
    }

    setSubmitting(true);
    try {
      const result = await requestPasswordReset(professionalId.trim());
      setInfoMessage(result.message);
      setStep('verify');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendCode = async () => {
    setSubmitting(true);
    try {
      await requestPasswordReset(professionalId.trim());
      setInfoMessage(
        `A fresh 6-digit code was sent for ${professionalId.trim()}.`,
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async () => {
    const nextCodeError = validateResetCode(resetCode);
    const nextPasswordError = validatePassword(newPassword);
    const nextConfirmError = validateConfirmPassword(
      newPassword,
      confirmPassword,
    );

    setCodeError(nextCodeError);
    setPasswordError(nextPasswordError);
    setConfirmError(nextConfirmError);

    if (nextCodeError || nextPasswordError || nextConfirmError) {
      return;
    }

    setSubmitting(true);
    try {
      const result = await verifyAndResetPassword({
        professionalId: professionalId.trim(),
        code: resetCode.trim(),
        newPassword,
      });
      setInfoMessage(result.message);
      setStep('done');
    } finally {
      setSubmitting(false);
    }
  };

  const heroContent = (
    <View>
      <Pressable
        onPress={() => navigation.goBack()}
        accessibilityRole="button"
        hitSlop={8}
        style={styles.backButton}
        testID="forgot-back-button">
        <Text style={styles.backButtonText}>← Back to Login</Text>
      </Pressable>
      <BrandMark compact subtitle="ACCOUNT RECOVERY" />
    </View>
  );

  return (
    <ScreenContainer hero={heroContent}>
      <View style={styles.card}>
        {step !== 'done' ? (
          <View style={styles.stepPill}>
            <Text style={styles.stepPillText}>
              {step === 'request' ? 'STEP 1 OF 2' : 'STEP 2 OF 2'}
            </Text>
          </View>
        ) : null}

        {step === 'request' ? (
          <>
            <View style={styles.cardHeader}>
              <Text style={styles.title}>Forgot Password</Text>
              <Text style={styles.subtitle}>
                Enter your Professional ID to receive a 6-digit verification
                code on your registered contact.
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
              }}
              error={idError}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={handleSendCode}
              testID="forgot-id-input"
            />

            <PrimaryButton
              title="Send Verification Code"
              onPress={handleSendCode}
              loading={submitting}
              testID="forgot-submit-button"
            />
          </>
        ) : null}

        {step === 'verify' ? (
          <>
            <View style={styles.cardHeader}>
              <Text style={styles.title}>Verify & Reset</Text>
              <Text style={styles.subtitle}>
                {infoMessage ??
                  `Enter the 6-digit code sent for ${professionalId.trim()} and choose a new password.`}
              </Text>
            </View>

            <FormInput
              label="Verification Code"
              placeholder="Enter 6-digit code"
              icon="code"
              value={resetCode}
              onChangeText={value => {
                setResetCode(value.replace(/[^0-9]/g, ''));
                if (codeError) {
                  setCodeError(null);
                }
              }}
              error={codeError}
              keyboardType="number-pad"
              maxLength={6}
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => newPasswordRef.current?.focus()}
              testID="forgot-otp-input"
            />

            <FormInput
              ref={newPasswordRef}
              label="New Password"
              placeholder="At least 6 characters"
              icon="lock"
              value={newPassword}
              onChangeText={value => {
                setNewPassword(value);
                if (passwordError) {
                  setPasswordError(null);
                }
              }}
              error={passwordError}
              isPassword
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => confirmPasswordRef.current?.focus()}
              testID="forgot-new-password-input"
            />

            <FormInput
              ref={confirmPasswordRef}
              label="Confirm New Password"
              placeholder="Re-enter your new password"
              icon="lock"
              value={confirmPassword}
              onChangeText={value => {
                setConfirmPassword(value);
                if (confirmError) {
                  setConfirmError(null);
                }
              }}
              error={confirmError}
              isPassword
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={handleResetPassword}
              testID="forgot-confirm-password-input"
            />

            <PrimaryButton
              title="Reset Password"
              onPress={handleResetPassword}
              loading={submitting}
              testID="forgot-reset-button"
            />

            <View style={styles.verifyLinks}>
              <Pressable
                onPress={handleResendCode}
                disabled={submitting}
                accessibilityRole="button"
                hitSlop={8}
                testID="forgot-resend-link">
                <Text style={styles.secondaryLink}>Resend code</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setStep('request');
                  setCodeError(null);
                  setPasswordError(null);
                  setConfirmError(null);
                }}
                accessibilityRole="button"
                hitSlop={8}
                testID="forgot-change-id-link">
                <Text style={styles.secondaryLink}>Change ID</Text>
              </Pressable>
            </View>
          </>
        ) : null}

        {step === 'done' ? (
          <View style={styles.successBox} testID="forgot-success-box">
            <View style={styles.successBadge}>
              <Text style={styles.successBadgeText}>✓</Text>
            </View>
            <Text style={styles.successTitle}>Password Updated</Text>
            <Text style={styles.successBody}>
              {infoMessage ??
                `Your password for ${professionalId.trim()} has been reset. You can now sign in.`}
            </Text>

            <PrimaryButton
              title="Back to Login"
              onPress={() => navigation.navigate('Login')}
              testID="forgot-return-login-button"
            />
          </View>
        ) : null}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: spacing.sm,
    paddingVertical: spacing.xs,
  },
  backButtonText: {
    ...typography.label,
    color: colors.card,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg + 2,
    padding: spacing.md + 4,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.subtle,
  },
  stepPill: {
    alignSelf: 'flex-start',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md - 4,
    paddingVertical: spacing.xs,
    marginBottom: spacing.sm + 2,
  },
  stepPillText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    color: colors.primary,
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
  verifyLinks: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  secondaryLink: {
    ...typography.label,
    color: colors.primary,
  },
  successBox: {
    alignItems: 'stretch',
    backgroundColor: colors.successBg,
    borderRadius: radius.md,
    padding: spacing.lg,
  },
  successBadge: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
  successBadgeText: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.card,
  },
  successTitle: {
    ...typography.subtitle,
    color: colors.success,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  successBody: {
    ...typography.body,
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
});
