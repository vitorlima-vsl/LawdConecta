const ADMIN_SESSION_KEY = 'lawd_cafe_com_case_admin_session_v1';

/**
 * Stand Admin credentials requested by LAWD team.
 * Can be overridden via Vite env variables in production (Vercel) if desired.
 */
const EXPECTED_USERNAME =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_ADMIN_USER) ||
  'LAWD';
const EXPECTED_PASSWORD =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_ADMIN_PASS) ||
  'LV2002';

export interface AdminLoginResult {
  readonly authenticated: boolean;
  readonly error?: string;
}

export function verifyAdminCredentials(
  username: string,
  password: string
): AdminLoginResult {
  const normalizedUser = username.trim().toUpperCase();
  const normalizedExpectedUser = EXPECTED_USERNAME.trim().toUpperCase();

  if (
    normalizedUser === normalizedExpectedUser &&
    password === EXPECTED_PASSWORD
  ) {
    return { authenticated: true };
  }

  return {
    authenticated: false,
    error: 'Credenciais inválidas. Verifique o login e a senha da equipe LAWD.',
  };
}

export class AdminAuthService {
  isAuthenticated(): boolean {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === 'active';
    } catch {
      return false;
    }
  }

  login(username: string, password: string): AdminLoginResult {
    const result = verifyAdminCredentials(username, password);
    if (result.authenticated && typeof window !== 'undefined') {
      try {
        window.sessionStorage.setItem(ADMIN_SESSION_KEY, 'active');
      } catch {
        // Ignore storage restrictions in private browsing
      }
    }
    return result;
  }

  logout(): void {
    if (typeof window === 'undefined') return;
    try {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
  }
}
