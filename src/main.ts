import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule } from '@nestjs/swagger';
import type { OpenAPIObject } from '@nestjs/swagger';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { load } from 'js-yaml';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Strip properties not in DTO
      transform: true, // Auto-transform payloads to DTO types
      forbidNonWhitelisted: true, // Reject unknown properties
    }),
  );

  const openApiFilePath = join(process.cwd(), 'docs', 'openapi-examples.yaml');
  const openApiYaml = readFileSync(openApiFilePath, 'utf8');
  const openApiDocument = load(openApiYaml) as OpenAPIObject;

  SwaggerModule.setup('api-docs', app, openApiDocument, {
    customSiteTitle: 'Ecommerce API Docs',
    swaggerOptions: {
      persistAuthorization: true,
      displayRequestDuration: true,
    },
  });

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
