import { User } from '../entities/user.entity';
import { SanitizedUser } from '../interfaces/user.interface';

/**
 * Removes sensitive fields (password) from user object before returning to client.
 * NEVER expose password hash to API responses - even hashed passwords can be targeted.
 */
export function sanitizeUser(user: User): SanitizedUser {
  const { password, ...sanitized } = user;
  return sanitized as SanitizedUser;
}
