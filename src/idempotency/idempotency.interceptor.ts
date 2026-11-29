import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import { DeleteCommand, DynamoDBDocumentClient, GetCommand, PutCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { BadRequestException, CallHandler, ConflictException, ExecutionContext, Inject, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, of, throwError,} from 'rxjs';
import { tap, catchError } from 'rxjs/operators';

@Injectable()
export class IdempotencyInterceptor implements NestInterceptor {
  private readonly tableName = process.env.IDEMPOTENCY_TABLE_NAME || 'IdempotencyKeys';

  constructor(
    @Inject('DYNAMO_CLIENT') private readonly dynamo: DynamoDBDocumentClient,
  ) {}

  async intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest();
    const idempotencyKey = request.headers['idempotency-key'];

    // 1. Exigir el header
    if (!idempotencyKey) {
      throw new BadRequestException('El header Idempotency-Key es obligatorio');
    }

    // Calculamos expiración en 24 horas (DynamoDB TTL usa segundos en formato Unix Epoch)
    const ttl = Math.floor(Date.now() / 1000) + 86400;

    try {
      // 2. Intentar crear el registro con bloqueo atómico (solo si NO existe)
      await this.dynamo.send(
        new PutCommand({
          TableName: this.tableName,
          Item: {
            idempotencyKey,
            status: 'IN_PROGRESS',
            expiresAt: ttl,
          },
          ConditionExpression: 'attribute_not_exists(idempotencyKey)',
        }),
      );
    } catch (error) {
      console.log('👀 👉🏽 ~  error:', error)
      // 3. Si falla porque la llave YA EXISTE en DynamoDB
      if (error instanceof ConditionalCheckFailedException) {
        const { Item } = await this.dynamo.send(
          new GetCommand({
            TableName: this.tableName,
            Key: { idempotencyKey },
          }),
        );

        if (Item?.status === 'IN_PROGRESS') {
          throw new ConflictException('Esta petición ya se está procesando');
        }

        if (Item?.status === 'COMPLETED') {
          console.log('👀 👉🏽 ~  completed', "aquiii")
          
          // Devolvemos la respuesta guardada sin ejecutar el controlador
          return of(Item.response);
        }
      }
      throw error; // Cualquier otro error de AWS se propaga
    }

    // 4. Si es nueva, ejecutamos el controlador y actualizamos el registro
    return next.handle().pipe(
      tap(async (response) => {
        await this.dynamo.send(
          new UpdateCommand({
            TableName: this.tableName,
            Key: { idempotencyKey },
            UpdateExpression: 'SET #status = :status, #response = :response',
            ExpressionAttributeNames: {
              '#status': 'status',
              '#response': 'response',
            },
            ExpressionAttributeValues: {
              ':status': 'COMPLETED',
              ':response': response,
            },
          }),
        );
      }),
      catchError(async (err) => {
        // Si el pago falla, borramos la llave para permitir que el cliente reintente
        await this.dynamo.send(
          new DeleteCommand({
            TableName: this.tableName,
            Key: { idempotencyKey },
          }),
        );
        return throwError(() => err);
      }),
    );
  }
}

