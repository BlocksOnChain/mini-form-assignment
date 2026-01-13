import { Controller, Logger } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import { AnalyticsService } from './analytics.service';
import { AnalyticsMessage } from '@app/shared';

@Controller()
export class AnalyticsController {
  private readonly logger = new Logger(AnalyticsController.name);

  constructor(private readonly analyticsService: AnalyticsService) {}

  @EventPattern('analytics.track')
  async handleAnalytics(
    @Payload() data: AnalyticsMessage,
    @Ctx() context: RmqContext,
  ) {
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();

    this.logger.log(`Received analytics event for submission: ${data.submissionId}`);

    try {
      await this.analyticsService.trackSubmission(data);
      channel.ack(originalMsg);
    } catch (error) {
      this.logger.error(`Failed to track analytics for: ${data.submissionId}`, error.stack);
      channel.nack(originalMsg, false, true);
    }
  }
}

