export function validateProfessionalId(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'Please enter your Professional ID.';
  }
  if (trimmed.length < 3) {
    return 'Professional ID must be at least 3 characters.';
  }
  return null;
}

export function validatePassword(value: string): string | null {
  if (!value) {
    return 'Please enter your password.';
  }
  if (value.length < 6) {
    return 'Password must be at least 6 characters.';
  }
  return null;
}

export function validateResetCode(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'Please enter the 6-digit verification code.';
  }
  if (!/^\d{6}$/.test(trimmed)) {
    return 'Verification code must be 6 digits.';
  }
  return null;
}

export function validateConfirmPassword(
  password: string,
  confirmPassword: string,
): string | null {
  if (!confirmPassword) {
    return 'Please confirm your new password.';
  }
  if (password !== confirmPassword) {
    return 'Passwords do not match.';
  }
  return null;
}
