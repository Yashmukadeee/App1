import { loadStoredJson, saveStoredJson } from '../utils/storage';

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

const CREDENTIALS_STORAGE_KEY = 'odp_professionals_demo_credentials_v1';

export const DEMO_DEFAULT_ID = 'PRO-1024';
export const DEMO_DEFAULT_PASSWORD = 'pass1234';

function getDemoCredentials(): Record<string, string> {
  const stored = loadStoredJson<Record<string, string>>(
    CREDENTIALS_STORAGE_KEY,
  );
  return {
    [DEMO_DEFAULT_ID]: DEMO_DEFAULT_PASSWORD,
    ...(stored ?? {}),
  };
}

export function updateDemoPassword(
  professionalId: string,
  newPassword: string,
): void {
  const normalizedId = professionalId.trim().toUpperCase();
  const next = {
    ...getDemoCredentials(),
    [normalizedId]: newPassword,
  };
  saveStoredJson(CREDENTIALS_STORAGE_KEY, next);
}

/**
 * Frontend demo auth service.
 * Validates against stored demo credentials so wrong passwords show a real
 * error state; swap with your backend HTTP client once APIs are ready.
 */
export async function loginProfessional({
  professionalId,
  password,
  rememberMe,
}: LoginRequest): Promise<AuthActionResult> {
  await new Promise<void>(resolve => setTimeout(resolve, 300));
  const normalizedId = professionalId.trim().toUpperCase();
  const creds = getDemoCredentials();
  const expectedPassword = creds[normalizedId];

  if (!expectedPassword || expectedPassword !== password) {
    return {
      success: false,
      message: `Invalid Professional ID or password. Demo login: ${DEMO_DEFAULT_ID} / ${DEMO_DEFAULT_PASSWORD}`,
    };
  }

  const sessionNote = rememberMe
    ? 'Your session will stay signed in on this device.'
    : 'Session active for this visit.';
  return {
    success: true,
    message: `Signed in as ${normalizedId}. ${sessionNote}`,
  };
}

export async function requestPasswordReset(
  professionalId: string,
): Promise<AuthActionResult> {
  await new Promise<void>(resolve => setTimeout(resolve, 300));
  return {
    success: true,
    message: `A 6-digit verification code was sent for ${professionalId.trim().toUpperCase()} (demo code: 123456).`,
  };
}

export async function verifyAndResetPassword({
  professionalId,
  newPassword,
}: ResetPasswordRequest): Promise<AuthActionResult> {
  await new Promise<void>(resolve => setTimeout(resolve, 300));
  updateDemoPassword(professionalId, newPassword);
  return {
    success: true,
    message: `Password updated for ${professionalId.trim().toUpperCase()}. You can now sign in with your new password.`,
  };
}
