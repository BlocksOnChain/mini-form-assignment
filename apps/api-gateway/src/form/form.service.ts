import { Injectable, Logger, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import { Form, FormDocument, CreateFormDto } from '@app/shared';

@Injectable()
export class FormService {
  private readonly logger = new Logger(FormService.name);

  constructor(
    @InjectModel(Form.name)
    private readonly formModel: Model<FormDocument>,
  ) {}

  async createForm(createFormDto: CreateFormDto): Promise<FormDocument> {
    const formId = uuidv4();

    this.logger.log(`Creating form with ID: ${formId}`);

    const form = new this.formModel({
      formId,
      title: createFormDto.title,
      description: createFormDto.description,
      createdBy: createFormDto.createdBy,
      questions: createFormDto.questions.map((q) => ({
        questionId: q.questionId,
        text: q.text,
        type: q.type,
        options: q.options || [],
        required: q.required ?? false,
      })),
      isActive: true,
    });

    try {
      return await form.save();
    } catch (error) {
      if (error.code === 11000) {
        throw new ConflictException('Form with this ID already exists');
      }
      throw error;
    }
  }

  async getFormById(formId: string): Promise<FormDocument | null> {
    return this.formModel.findOne({ formId, isActive: true }).exec();
  }

  async getAllForms(): Promise<FormDocument[]> {
    return this.formModel.find({ isActive: true }).sort({ createdAt: -1 }).exec();
  }

  async deactivateForm(formId: string): Promise<boolean> {
    const result = await this.formModel.updateOne(
      { formId },
      { isActive: false },
    );
    return result.modifiedCount > 0;
  }
}

