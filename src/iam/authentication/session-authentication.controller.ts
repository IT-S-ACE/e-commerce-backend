import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Auth } from './decorators/Auth.decorator';
import { AuthType } from './enum/Auth-type.enum';
import { SessionAuthenticationService } from './session-authentication.service';
import { SignInDto } from './dto/sign-in.dto/sign-in.dto';
import { promisify } from 'util';
import type { Request } from 'express';
import { SessionGuard } from './guards/session/session.guard';
import { ActiveUser } from '../decorators/active-user-decorator';
import type { ActiveUserData } from '../interface/active-user-data.interface';

@Auth(AuthType.None)
@Controller('session-authentication')
export class SessionAuthenticationController {
  constructor(private readonly sessionService: SessionAuthenticationService) {}

  @HttpCode(HttpStatus.OK)
  @Post('sign-in')
  async signIn(@Req() request: Request, @Body() signInDto: SignInDto) {
    const user = this.sessionService.signIn(signInDto);
    await promisify(request.logIn).call(request, user); // this line is new
  }

  @UseGuards(SessionGuard)
  @Get()
  async sayHello(@ActiveUser() user: ActiveUserData) {
    return `Hello, ${user.email}!`;
  }
}
