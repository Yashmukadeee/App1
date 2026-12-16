import {
  validateConfirmPassword,
  validatePassword,
  validateProfessionalId,
  validateResetCode,
} from '../src/utils/validation';

describe('auth validation helpers', () => {
  test('validateProfessionalId rejects empty and short values', () => {
    expect(validateProfessionalId('')).toBe(
      'Please enter your Professional ID.',
    );
    expect(validateProfessionalId('   ')).toBe(
      'Please enter your Professional ID.',
    );
    expect(validateProfessionalId('ab')).toBe(
      'Professional ID must be at least 3 characters.',
    );
  });

  test('validateProfessionalId accepts valid IDs', () => {
    expect(validateProfessionalId('PRO-1024')).toBeNull();
    expect(validateProfessionalId('  pro@odp.in  ')).toBeNull();
  });

  test('validatePassword rejects empty and short passwords', () => {
    expect(validatePassword('')).toBe('Please enter your password.');
    expect(validatePassword('12345')).toBe(
      'Password must be at least 6 characters.',
    );
  });

  test('validatePassword accepts valid passwords', () => {
    expect(validatePassword('secret123')).toBeNull();
  });

  test('validateResetCode enforces 6 numeric digits', () => {
    expect(validateResetCode('')).toBe(
      'Please enter the 6-digit verification code.',
    );
    expect(validateResetCode('12345')).toBe(
      'Verification code must be 6 digits.',
    );
    expect(validateResetCode('12ab56')).toBe(
      'Verification code must be 6 digits.',
    );
    expect(validateResetCode('482910')).toBeNull();
  });

  test('validateConfirmPassword checks presence and match', () => {
    expect(validateConfirmPassword('secret123', '')).toBe(
      'Please confirm your new password.',
    );
    expect(validateConfirmPassword('secret123', 'different')).toBe(
      'Passwords do not match.',
    );
    expect(validateConfirmPassword('secret123', 'secret123')).toBeNull();
  });
});
