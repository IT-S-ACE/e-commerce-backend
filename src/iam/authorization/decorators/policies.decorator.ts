import { CustomDecorator, SetMetadata } from '@nestjs/common';
import { policy } from '../policies/interfaces/policy.interface';

export const POLICIES_KEY = 'policies';
export const Policies = (...policies: policy[]): CustomDecorator<string> => {
  return SetMetadata(POLICIES_KEY, policies);
};
