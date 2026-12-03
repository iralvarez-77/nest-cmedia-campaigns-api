import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { UpdateCampaignDto } from './dto/update-campaign.dto';
import { DynamoDBDocumentClient, PutCommand, ScanCommand } from '@aws-sdk/lib-dynamodb';
import { randomUUID } from 'crypto';

@Injectable()
export class CampaignsService {
  private readonly logger = new Logger(CampaignsService.name);
  private readonly tableName = process.env.CAMPAIGNS_TABLE_NAME;

  constructor(
    @Inject('DYNAMO_CLIENT') private readonly dynamo: DynamoDBDocumentClient,
  ) {}

  async create(createCampaignDto: CreateCampaignDto) {
    this.logger.log(`Guardando campaña en DynamoDB: ${createCampaignDto.name}`);
    const newCampaign = {
      id: randomUUID(), // Partition Key de la tabla Campaigns
      ...createCampaignDto,
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
    };
    // Guardamos el ítem real en la tabla Campaigns
    await this.dynamo.send(
      new PutCommand({
        TableName: this.tableName,
        Item: newCampaign,
      }),
    );
    
    // El interceptor capturará este objeto y lo guardará en la tabla IdempotencyKeys
    return newCampaign;
  }

  async findAll() {
    const { Items } = await this.dynamo.send(
      new ScanCommand({
        TableName: this.tableName,
      }),
    );

    if (!Items) {
      throw new NotFoundException('No se encontraron campañas en la tabla DynamoDB');
    }

    return Items;
  }

  findOne(id: number) {
    return `This action returns a #${id} campaign`;
  }

  update(id: number, updateCampaignDto: UpdateCampaignDto) {
    return `This action updates a #${id} campaign`;
  }

  remove(id: number) {
    return `This action removes a #${id} campaign`;
  }
}
