import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MinLength } from 'class-validator';

/**
 * DTO for updating user. Only password and profile are updatable.
 * Email and role changes require separate flows (e.g., email verification).
 */
export class UpdateUserDto {
  @ApiPropertyOptional({ minLength: 6 })
  @IsOptional()
  @IsString()
  @MinLength(6, { message: 'Password must be at least 6 characters' })
  password?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  profile?: string;
}
