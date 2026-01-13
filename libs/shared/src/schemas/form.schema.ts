import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type FormDocument = Form & Document;

@Schema({ timestamps: true })
export class Question {
  @Prop({ required: true })
  questionId: string;

  @Prop({ required: true })
  text: string;

  @Prop({ required: true, enum: ['text', 'number', 'boolean', 'single-choice', 'multi-choice'] })
  type: string;

  @Prop({ type: [String], default: [] })
  options: string[];

  @Prop({ default: false })
  required: boolean;
}

@Schema({ timestamps: true })
export class Form {
  @Prop({ required: true, unique: true, index: true })
  formId: string;

  @Prop({ required: true })
  title: string;

  @Prop()
  description?: string;

  @Prop({ required: true, index: true })
  createdBy: string;

  @Prop({ type: [Question], required: true })
  questions: Question[];

  @Prop({ default: true })
  isActive: boolean;
}

export const FormSchema = SchemaFactory.createForClass(Form);

