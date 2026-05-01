import { Module, forwardRef } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    forwardRef(() => AuthModule), // For JwtAuthGuard when adding protected routes
  ],
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService], // AuthModule needs UserService for login/register
})
export class UserModule {}
