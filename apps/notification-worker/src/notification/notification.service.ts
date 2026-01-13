import { Injectable, Logger } from '@nestjs/common';
import { NotificationMessage } from '@app/shared';

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  async sendEmailNotification(data: NotificationMessage): Promise<void> {
    // Simulate random delay of 1-2 seconds
    const delay = Math.floor(Math.random() * 1000) + 1000;
    await this.sleep(delay);

    // Log the email sent notification
    this.logger.log(`✉️  Email sent: [${data.submissionId}]`);
    this.logger.log(`   User: ${data.userId}, Form: ${data.formId}`);
    this.logger.log(`   Simulated delay: ${delay}ms`);
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

