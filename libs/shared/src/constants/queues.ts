export const QUEUES = {
  SUBMISSION: 'SubmissionQueue',
  NOTIFICATION: 'NotificationQueue',
  ANALYTICS: 'AnalyticsQueue',
} as const;

export const RMQ_URL = process.env.RMQ_URL || 'amqp://admin:admin@localhost:5672';
export const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://admin:admin@localhost:27017/formdb?authSource=admin';

