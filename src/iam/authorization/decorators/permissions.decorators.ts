import { SetMetadata } from '@nestjs/common';
import { permissionType } from '../permission.type';

export const PERMISSION_KEY = 'permissions';
export const Permissions = (...permission: permissionType[]) =>
  SetMetadata(PERMISSION_KEY, permission);
