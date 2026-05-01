import { Injectable } from '@nestjs/common';
import { policy } from './interfaces/policy.interface';
import { PolicyHandler } from './interfaces/policy-handler.interface';
import { ActiveUserData } from 'src/iam/interface/active-user-data.interface';
import { PolicyHandlerStorage } from './policy-handler.storage';

export class FrameworkContributorPolicy implements policy {
  name = 'FrameworkContributorPolicy';
}

@Injectable()
export class FrameworkContributorPolicyHandler implements PolicyHandler<FrameworkContributorPolicy> {
  constructor(private readonly policyHandlerStorage: PolicyHandlerStorage) {
    this.policyHandlerStorage.add(FrameworkContributorPolicy, this);
  }

  async handle(
    policy: FrameworkContributorPolicy,
    user: ActiveUserData,
  ): Promise<void> {
    const isContributor = user.email.endsWith('@nestjs.com');
    if (!isContributor) {
      throw new Error('user is not a implemented.');
    }
  }
}
