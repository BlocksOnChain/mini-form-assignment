import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { MongooseModule } from '@nestjs/mongoose';
import { SubmissionController } from './submission/submission.controller';
import { SubmissionService } from './submission/submission.service';
import { FormController } from './form/form.controller';
import { FormService } from './form/form.service';
import { QUEUES, RMQ_URL, MONGODB_URI, Form, FormSchema } from '@app/shared';

@Module({
  imports: [
    MongooseModule.forRoot(MONGODB_URI),
    MongooseModule.forFeature([
      { name: Form.name, schema: FormSchema },
    ]),
    ClientsModule.register([
      {
        name: 'SUBMISSION_SERVICE',
        transport: Transport.RMQ,
        options: {
          urls: [RMQ_URL],
          queue: QUEUES.SUBMISSION,
          queueOptions: {
            durable: true,
          },
        },
      },
    ]),
  ],
  controllers: [SubmissionController, FormController],
  providers: [SubmissionService, FormService],
})
export class AppModule {}
