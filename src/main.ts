import { NestFactory } from '@nestjs/core';
import { CampaignsModule } from './campaigns/campaigns.module';
import { ValidationPipe, VersioningType } from '@nestjs/common';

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
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
