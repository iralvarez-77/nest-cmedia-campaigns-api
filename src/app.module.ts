import { Module } from '@nestjs/common';
import { CampaignsModule } from './campaigns/campaigns.module';
import { DynamodbModule } from './dynamodb/dynamodb.module';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    DynamodbModule, 
    CampaignsModule,
    ConfigModule.forRoot()
  ],
})
export class AppModule {}
