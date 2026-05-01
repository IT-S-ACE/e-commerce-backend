import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';

/**
 * User controller - handles user-related endpoints.
 *
 * Separation of concerns:
 * - Register moved to AuthController (auth flow)
 * - This controller handles user CRUD (when we add protected routes)
 * - Keeping minimal for now; extend with GET/PUT/DELETE when needed
 */
@ApiTags('user')
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  /**
   * Note: Registration is in AuthController (POST /auth/sign-up).
   * This endpoint kept for backwards compatibility - consider removing
   * and using /auth/sign-up exclusively.
   */
  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({ status: 201, description: 'User successfully registered' })
  @ApiResponse({ status: 409, description: 'Email already exists' })
  async register(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }
}
