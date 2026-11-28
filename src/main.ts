import { NestFactory } from '@nestjs/core';
import { CampaignsModule } from './campaigns/campaigns.module';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(CampaignsModule);
  app.setGlobalPrefix('api');
  // Versionado: /v1/campaigns
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });
  // Validación automática de DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,            // Ignora y limpia propiedades que no estén en el DTO
      forbidNonWhitelisted: true, // Devuelve error 400 si envían campos no permitidos
      transform: true,            // Convierte el JSON entrante en una instancia de CreateCampaignDto
    }),
  );
   // Documentación Swagger (Contrato OpenAPI)
  const config = new DocumentBuilder()
    .setTitle('Cencosud Media - Campaigns API')
    .setDescription('API para gestión de campañas publicitarias con idempotencia')
    .setVersion('1.0')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
