import { UserRole } from '../../user/enums/user-role.enum';

export interface AuthenticatedUser {
  userId: number;
  role: UserRole;
  email?: string;
}
