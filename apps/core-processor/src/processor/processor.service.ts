import { Injectable, Inject, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ClientProxy } from '@nestjs/microservices';
import { Model } from 'mongoose';
import {
  Submission,
  SubmissionDocument,
  SubmissionMessage,
  NotificationMessage,
  AnalyticsMessage,
} from '@app/shared';

@Injectable()
export class SubmissionProcessorService {
  private readonly logger = new Logger(SubmissionProcessorService.name);

  constructor(
    @InjectModel(Submission.name)
    private readonly submissionModel: Model<SubmissionDocument>,
    @Inject('NOTIFICATION_SERVICE')
    private readonly notificationClient: ClientProxy,
    @Inject('ANALYTICS_SERVICE')
    private readonly analyticsClient: ClientProxy,
  ) {}

  async processSubmission(message: SubmissionMessage): Promise<void> {
    this.logger.log(`Processing submission: ${message.submissionId}`);

    const submission = await this.saveSubmission(message);
    this.logger.log(`Saved submission to database: ${submission.submissionId}`);

    await this.triggerSideEffects(message);
    this.logger.log(`Triggered side-effect workers for: ${message.submissionId}`);

    await this.submissionModel.updateOne(
      { submissionId: message.submissionId },
      { status: 'processed' },
    );
  }

  private async saveSubmission(message: SubmissionMessage): Promise<SubmissionDocument> {
    const submission = new this.submissionModel({
      submissionId: message.submissionId,
      userId: message.userId,
      formId: message.formId,
      answers: message.answers,
      metadata: message.metadata,
      submittedAt: message.submittedAt,
      status: 'pending',
    });

    return submission.save();
  }

  private async triggerSideEffects(message: SubmissionMessage): Promise<void> {
    const notificationMessage: NotificationMessage = {
      submissionId: message.submissionId,
      userId: message.userId,
      formId: message.formId,
    };
    this.notificationClient.emit('notification.send', notificationMessage);
    this.logger.log(`Emitted notification event for: ${message.submissionId}`);

    const analyticsMessage: AnalyticsMessage = {
      submissionId: message.submissionId,
      formId: message.formId,
      answerCount: message.answers.length,
    };
    this.analyticsClient.emit('analytics.track', analyticsMessage);
    this.logger.log(`Emitted analytics event for: ${message.submissionId}`);
  }
}

