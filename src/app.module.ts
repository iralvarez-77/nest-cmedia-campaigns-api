import { Module } from '@nestjs/common';
import { CampaignsModule } from './campaigns/campaigns.module';
import { DynamodbModule } from './dynamodb/dynamodb.module';

@Module({
  imports: [DynamodbModule, CampaignsModule],
})
export class AppModule {}
