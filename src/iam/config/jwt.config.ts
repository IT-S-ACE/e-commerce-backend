import { registerAs } from '@nestjs/config';

export default registerAs('jwt', () => {
  //ask (what is the use of these )
  return {
    secret: process.env.JWT_SECRET ?? 'dev-jwt-secret-change-in-production',
    audience: process.env.JWT_TOKEN_AUDIENCE ?? 'ecommerce-app',
    issuer: process.env.JWT_TOKEN_ISSUER ?? 'ecommerce-api',
    accessTokenTtl: parseInt(process.env.JWT_ACCESS_TOKEN_TTL ?? '3600', 10),
    refreshTokenTtl: parseInt(process.env.JWT_REFRESH_TOKEN_TTL ?? '86400', 10),
  };
});
