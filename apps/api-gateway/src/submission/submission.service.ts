import { Injectable, Inject, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { v4 as uuidv4 } from 'uuid';
import { SubmitFormDto, SubmissionMessage } from '@app/shared';

@Injectable()
export class SubmissionService {
  private readonly logger = new Logger(SubmissionService.name);

  constructor(
    @Inject('SUBMISSION_SERVICE') private readonly submissionClient: ClientProxy,
  ) {}

  async queueSubmission(submitFormDto: SubmitFormDto): Promise<{ submissionId: string }> {
    const submissionId = uuidv4();

    const message: SubmissionMessage = {
      submissionId,
      userId: submitFormDto.userId,
      formId: submitFormDto.formId,
      answers: submitFormDto.answers,
      metadata: submitFormDto.metadata,
      submittedAt: new Date(),
    };

    this.logger.log(`Queuing submission ${submissionId} to SubmissionQueue`);
    
    this.submissionClient.emit('submission.created', message);

    return { submissionId };
  }
}

