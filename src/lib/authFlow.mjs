// Pure helpers for the professional sign-in flow: verify the email first,
// then create a password, then sign in with email + password.
// Kept dependency-free so the rules are unit-testable without Supabase.

export const MIN_PASSWORD_LENGTH = 10;

export function validateNewPassword(password) {
  if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
    return `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  return null;
}

// After a verified-email session exists, a user who has never set a
// password goes to create one; everyone else goes to the dashboard.
export function postAuthDestination(user) {
  return user?.user_metadata?.password_set === true
    ? "/therapists/dashboard"
    : "/therapists/set-password";
}
