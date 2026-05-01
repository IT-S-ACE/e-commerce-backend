import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { User } from '../user/entities/user.entity';
import { RefreshToken } from './entities/refresh-token.entity';
import jwtConfig from './config/jwt.config';
import { AuthService } from './auth.service';
import { HashingService } from './hashing/hashing.service';
import { RefreshTokenService } from './refresh-token.service';
import { AuthController } from './auth.controller';
import { BcryptService } from './hashing/bcrypt.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, RefreshToken]),
    JwtModule.registerAsync(jwtConfig.asProvider()),
    ConfigModule.forFeature(jwtConfig),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    RefreshTokenService,
    {
      provide: HashingService,
      useClass: BcryptService,
    },
  ],
  exports: [JwtModule, AuthService],
})
export class AuthModule {}
