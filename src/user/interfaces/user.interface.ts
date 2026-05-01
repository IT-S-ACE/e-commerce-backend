import { UserRole } from '../enums/user-role.enum';

/**
 * Sanitized user representation - never includes password.
 * Used when returning user data to clients (e.g., after login, in JWT payload).
 */
export interface SanitizedUser {
  id: number;
  email: string;
  role: UserRole;
  profile: string;
}

/**
 * JWT payload structure - defines what's embedded in the token.
 * Keep this minimal; only include necessary claims.
 */
export interface JwtPayload {
  sub: number;
  email: string;
  role: string;
  type: 'access' | 'refresh';
}
