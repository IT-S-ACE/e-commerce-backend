import { Body, Controller, Post } from '@nestjs/common';
import { GoogleAuthenticationService } from './google-authentication.service';
import { GoogleTokenDto } from '../dto/google-token.dto';
import { Auth } from '../decorators/Auth.decorator';
import { AuthType } from '../enum/Auth-type.enum';

@Auth(AuthType.None)
@Controller('authentication/google')
export class GoogleAuthenticationController {
  constructor(
    private readonly googleAuthSerivce: GoogleAuthenticationService,
  ) {}

  @Post()
  authenticate(@Body tokenDto: GoogleTokenDto) {
    return this.googleAuthSerivce.authenticate(tokenDto.token);
  }
}
