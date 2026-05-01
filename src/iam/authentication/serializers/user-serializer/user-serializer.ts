import { PassportSerializer } from '@nestjs/passport';
import { ActiveUserData } from 'src/iam/interface/active-user-data.interface';
import { User } from 'src/user/entities/user.entity';

export class UserSerializer extends PassportSerializer {
  serializeUser(
    user: User,
    done: (err: Error, user: ActiveUserData) => void,
  ): void {
    done(null, {
      sub: user.id,
      email: user.email,
      role: user.role,
      permissions: user.permissions,
    });
  }

  async deserializeUser(
    payload: ActiveUserData,
    done: (err: Error, user: ActiveUserData) => void,
  ): Promise<void> {
    done(null, payload);
  }
}
