import type { Strings } from '../i18n';

export function localizedAuthError(
  error: { code?: string; message: string },
  t: Strings,
): string {
  switch (error.code) {
    case 'invalid_credentials': return t.errAuthInvalidCredentials;
    case 'user_already_exists':
    case 'email_exists': return t.errAuthUserExists;
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit': return t.errAuthRateLimit;
    case 'weak_password': return t.errAuthWeakPassword;
    case 'email_not_confirmed': return t.errAuthEmailNotConfirmed;
    default: return t.errAuthGeneric;
  }
}
