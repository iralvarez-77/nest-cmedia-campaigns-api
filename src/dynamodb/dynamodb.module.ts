import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { Global, Module } from '@nestjs/common';

@Global()
@Module({
  providers: [
    {
      provide: 'DYNAMO_CLIENT',
      useFactory: () => {
        const client = new DynamoDBClient({
          region: 'us-east-1', // Cambia a tu región o usa variables de entorno
          // Si usas DynamoDB Local en Docker, descomenta la siguiente línea:
          endpoint: 'http://localhost:8000',
        });
        return DynamoDBDocumentClient.from(client);
      },
    },
  ],
  exports: ['DYNAMO_CLIENT'],
})
export class DynamodbModule {}
