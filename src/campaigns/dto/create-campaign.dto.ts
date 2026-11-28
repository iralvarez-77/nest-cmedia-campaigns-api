import { IsString, IsNumber, IsPositive, MinLength } from 'class-validator';
//import { ApiProperty } from '@nestjs/swagger';

export class CreateCampaignDto {
  //@ApiProperty({ example: 'seller-987' })
  @IsString()
  @MinLength(3)
  sellerId: string;

  //@ApiProperty({ example: 'Campaña CyberDay Electro' })
  @IsString()
  @MinLength(5)
  name: string;

  //@ApiProperty({ example: 50000 })
  @IsNumber()
  @IsPositive()
  budget: number;
}
