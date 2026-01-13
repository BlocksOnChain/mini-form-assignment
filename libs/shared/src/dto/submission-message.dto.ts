import { AnswerDto } from './submit-form.dto';

export interface SubmissionMessage {
  submissionId: string;
  userId: string;
  formId: string;
  answers: AnswerDto[];
  metadata?: string;
  submittedAt: Date;
}

export interface NotificationMessage {
  submissionId: string;
  userId: string;
  formId: string;
}

export interface AnalyticsMessage {
  submissionId: string;
  formId: string;
  answerCount: number;
}

