import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { SubmissionProcessorController } from './processor/processor.controller';
import { SubmissionProcessorService } from './processor/processor.service';
import { Submission, SubmissionSchema, QUEUES, RMQ_URL, MONGODB_URI } from '@app/shared';

@Module({
  imports: [
    MongooseModule.forRoot(MONGODB_URI),
    MongooseModule.forFeature([
      { name: Submission.name, schema: SubmissionSchema },
    ]),
    ClientsModule.register([
      {
        name: 'NOTIFICATION_SERVICE',
        transport: Transport.RMQ,
        options: {
          urls: [RMQ_URL],
          queue: QUEUES.NOTIFICATION,
          queueOptions: {
            durable: true,
          },
        },
      },
      {
        name: 'ANALYTICS_SERVICE',
        transport: Transport.RMQ,
        options: {
          urls: [RMQ_URL],
          queue: QUEUES.ANALYTICS,
          queueOptions: {
            durable: true,
          },
        },
      },
    ]),
  ],
  controllers: [SubmissionProcessorController],
  providers: [SubmissionProcessorService],
})
export class AppModule {}

