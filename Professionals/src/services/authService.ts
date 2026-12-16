export interface LoginRequest {
  professionalId: string;
  password: string;
  rememberMe: boolean;
}

export interface ResetPasswordRequest {
  professionalId: string;
  code: string;
  newPassword: string;
}

export interface AuthActionResult {
  success: boolean;
  message: string;
}

/**
 * Placeholder auth service.
 * Replace these implementations with your backend API client calls.
 */
export async function loginProfessional({
  professionalId,
  rememberMe,
}: LoginRequest): Promise<AuthActionResult> {
  await new Promise<void>(resolve => setTimeout(resolve, 350));
  const sessionNote = rememberMe
    ? 'Your session will stay signed in on this device.'
    : 'Session active for this visit.';
  return {
    success: true,
    message: `Signed in as ${professionalId.trim()}. ${sessionNote}`,
  };
}

export async function requestPasswordReset(
  professionalId: string,
): Promise<AuthActionResult> {
  await new Promise<void>(resolve => setTimeout(resolve, 350));
  return {
    success: true,
    message: `A 6-digit verification code was sent for ${professionalId.trim()}.`,
  };
}

export async function verifyAndResetPassword({
  professionalId,
}: ResetPasswordRequest): Promise<AuthActionResult> {
  await new Promise<void>(resolve => setTimeout(resolve, 350));
  return {
    success: true,
    message: `Password updated for ${professionalId.trim()}. You can now sign in with your new password.`,
  };
}
