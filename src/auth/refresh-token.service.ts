import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RefreshToken } from './entities/refresh-token.entity';

@Injectable()
export class RefreshTokenService {
  constructor(
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepository: Repository<RefreshToken>,
  ) {}

  async save(userId: number, token: string): Promise<void> {
    await this.refreshTokenRepository.save({ userId, token });
  }

  async isValid(userId: number, token: string): Promise<boolean> {
    const existing = await this.refreshTokenRepository.findOne({
      where: { userId, token },
    });
    return !!existing;
  }

  async rotate(
    userId: number,
    oldToken: string,
    newToken: string,
  ): Promise<void> {
    await this.refreshTokenRepository.delete({ userId, token: oldToken });
    await this.refreshTokenRepository.save({ userId, token: newToken });
  }

  async invalidateUserTokens(userId: number): Promise<void> {
    await this.refreshTokenRepository.delete({ userId });
  }
}
