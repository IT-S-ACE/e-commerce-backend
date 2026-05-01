import { ActiveUserData } from 'src/iam/interface/active-user-data.interface';
import { policy } from './policy.interface';

export interface PolicyHandler<T extends policy> {
  handle(policy: T, user: ActiveUserData): Promise<void>;
}
