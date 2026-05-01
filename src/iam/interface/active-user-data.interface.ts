import { UserRole } from 'src/user/enums/user-role.enum';
import { permissionType } from '../authorization/permission.type';

export interface ActiveUserData {
  sub: number;
  email: string;
  role: UserRole;
  permissions: permissionType[];
}
