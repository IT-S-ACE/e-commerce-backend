import { SetMetadata } from '@nestjs/common';
import { AuthType } from '../enum/Auth-type.enum';

export const AUTH_TYPE_KEY = 'authType';

export const Auth = (...authTypes: AuthType[]) => {
  return SetMetadata(AUTH_TYPE_KEY, authTypes);
};
