import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { Logger } from '@nestjs/common';
import { AppModule } from './app.module';
import { QUEUES, RMQ_URL } from '@app/shared';

async function bootstrap() {
  const logger = new Logger('CoreProcessor');

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
    transport: Transport.RMQ,
    options: {
      urls: [RMQ_URL],
      queue: QUEUES.SUBMISSION,
      queueOptions: {
        durable: true,
      },
      noAck: false,
    },
  });

  await app.listen();
  logger.log('Core Processor is listening to SubmissionQueue');
}

bootstrap();

