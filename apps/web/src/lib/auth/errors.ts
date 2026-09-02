export class AuthError extends Error {
  constructor(
    message: string,
    readonly status: number = 400,
    readonly code?: string,
  ) {
    super(message);
    this.name = "AuthError";
  }
}

export function firebaseMessageToAuthError(raw: string): AuthError {
  const code = raw.split(":")[0]?.trim() ?? raw;
  switch (code) {
    case "EMAIL_EXISTS":
      return new AuthError("An account with that email already exists.", 409, code);
    case "EMAIL_NOT_FOUND":
    case "INVALID_PASSWORD":
    case "INVALID_LOGIN_CREDENTIALS":
    case "USER_NOT_FOUND":
      return new AuthError("Invalid email or password.", 401, code);
    case "WEAK_PASSWORD":
      return new AuthError("Use a password with at least 8 characters.", 400, code);
    case "OPERATION_NOT_ALLOWED":
      return new AuthError(
        "This sign-in method is not enabled in Firebase. Turn on Email/Password and Anonymous under Authentication → Sign-in method.",
        503,
        code,
      );
    case "TOO_MANY_ATTEMPTS_TRY_LATER":
      return new AuthError("Too many attempts. Try again later.", 429, code);
    case "USER_DISABLED":
      return new AuthError("This account has been disabled.", 403, code);
    case "API_KEY_INVALID":
    case "API_KEY_HTTP_REFERRER_BLOCKED":
    case "API_KEY_IP_ADDRESS_BLOCKED":
      return new AuthError(
        "Firebase rejected the API key. In Google Cloud, allow Identity Toolkit and avoid HTTP-referrer restrictions on this key.",
        401,
        code,
      );
    case "ADMIN_ONLY_OPERATION":
    case "INVALID_REFRESH_TOKEN":
    case "TOKEN_EXPIRED":
    case "INVALID_ID_TOKEN":
    case "CREDENTIAL_TOO_OLD_LOGIN_AGAIN":
      return new AuthError("Your guest session expired. Refresh the page and try again.", 401, code);
    default:
      return new AuthError(
        raw && raw !== "Firebase auth failed."
          ? raw.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase())
          : "Unable to complete that request.",
        400,
        code,
      );
  }
}
