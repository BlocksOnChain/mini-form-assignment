import { Injectable, Logger } from '@nestjs/common';
import { AnalyticsMessage } from '@app/shared';

interface FormAnalytics {
  totalSubmissions: number;
  totalAnswers: number;
  lastUpdated: Date;
}

@Injectable()
export class AnalyticsService {
  private readonly logger = new Logger(AnalyticsService.name);

  private formAnalytics: Map<string, FormAnalytics> = new Map();

  async trackSubmission(data: AnalyticsMessage): Promise<void> {
    const { formId, answerCount, submissionId } = data;

    const existing = this.formAnalytics.get(formId) || {
      totalSubmissions: 0,
      totalAnswers: 0,
      lastUpdated: new Date(),
    };

    const updated: FormAnalytics = {
      totalSubmissions: existing.totalSubmissions + 1,
      totalAnswers: existing.totalAnswers + answerCount,
      lastUpdated: new Date(),
    };

    this.formAnalytics.set(formId, updated);

    this.logger.log(`📊 Analytics updated for form: ${formId}`);
    this.logger.log(`   Submission: ${submissionId}`);
    this.logger.log(`   Total submissions: ${updated.totalSubmissions}`);
    this.logger.log(`   Total answers: ${updated.totalAnswers}`);
  }

  getFormAnalytics(formId: string): FormAnalytics | undefined {
    return this.formAnalytics.get(formId);
  }

  getAllAnalytics(): Record<string, FormAnalytics> {
    return Object.fromEntries(this.formAnalytics);
  }
}

