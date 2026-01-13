import { Controller, Logger } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import { SubmissionProcessorService } from './processor.service';
import { SubmissionMessage } from '@app/shared';

@Controller()
export class SubmissionProcessorController {
  private readonly logger = new Logger(SubmissionProcessorController.name);

  constructor(private readonly processorService: SubmissionProcessorService) {}

  @EventPattern('submission.created')
  async handleSubmission(
    @Payload() data: SubmissionMessage,
    @Ctx() context: RmqContext,
  ) {
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();

    this.logger.log(`Received submission: ${data.submissionId}`);

    try {
      await this.processorService.processSubmission(data);
      
      // Acknowledge the message after successful processing
      channel.ack(originalMsg);
      this.logger.log(`Successfully processed submission: ${data.submissionId}`);
    } catch (error) {
      this.logger.error(`Failed to process submission: ${data.submissionId}`, error.stack);
      
      // Negative acknowledge - requeue the message for retry
      channel.nack(originalMsg, false, true);
    }
  }
}

