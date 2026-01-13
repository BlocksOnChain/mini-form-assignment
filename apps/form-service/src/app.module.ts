import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { FormController } from './form/form.controller';
import { FormService } from './form/form.service';
import { Form, FormSchema, MONGODB_URI } from '@app/shared';

@Module({
  imports: [
    MongooseModule.forRoot(MONGODB_URI),
    MongooseModule.forFeature([
      { name: Form.name, schema: FormSchema },
    ]),
  ],
  controllers: [FormController],
  providers: [FormService],
})
export class AppModule {}

