import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { Logger } from '@nestjs/common';
import { AppModule } from './app.module';
import { QUEUES, RMQ_URL } from '@app/shared';

async function bootstrap() {
  const logger = new Logger('NotificationWorker');

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
    transport: Transport.RMQ,
    options: {
      urls: [RMQ_URL],
      queue: QUEUES.NOTIFICATION,
      queueOptions: {
        durable: true,
      },
      noAck: false,
    },
  });

  await app.listen();
  logger.log('Notification Worker is listening to NotificationQueue');
}

bootstrap();

