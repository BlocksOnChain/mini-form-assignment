import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type SubmissionDocument = Submission & Document;

@Schema({ timestamps: true })
export class Answer {
  @Prop({ required: true })
  questionId: string;

  @Prop({ type: Object, required: true })
  value: string | number | boolean | string[];
}

@Schema({ timestamps: true })
export class Submission {
  @Prop({ required: true, unique: true, index: true })
  submissionId: string;

  @Prop({ required: true, index: true })
  userId: string;

  @Prop({ required: true, index: true })
  formId: string;

  @Prop({ type: [Answer], required: true })
  answers: Answer[];

  @Prop()
  metadata?: string;

  @Prop({ required: true })
  submittedAt: Date;

  @Prop({ default: 'pending', enum: ['pending', 'processed', 'failed'] })
  status: string;
}

export const SubmissionSchema = SchemaFactory.createForClass(Submission);

