import { Controller, Logger } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import { NotificationService } from './notification.service';
import { NotificationMessage } from '@app/shared';

@Controller()
export class NotificationController {
  private readonly logger = new Logger(NotificationController.name);

  constructor(private readonly notificationService: NotificationService) {}

  @EventPattern('notification.send')
  async handleNotification(
    @Payload() data: NotificationMessage,
    @Ctx() context: RmqContext,
  ) {
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();

    this.logger.log(`Received notification request for submission: ${data.submissionId}`);

    try {
      await this.notificationService.sendEmailNotification(data);
      channel.ack(originalMsg);
    } catch (error) {
      this.logger.error(`Failed to send notification for: ${data.submissionId}`, error.stack);
      channel.nack(originalMsg, false, true);
    }
  }
}

