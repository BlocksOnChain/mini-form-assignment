import { Controller, Post, Body, HttpCode, HttpStatus, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { SubmissionService } from './submission.service';
import { SubmitFormDto } from '@app/shared';

@ApiTags('submissions')
@Controller()
export class SubmissionController {
  private readonly logger = new Logger(SubmissionController.name);

  constructor(private readonly submissionService: SubmissionService) {}

  @Post('submit')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({ 
    summary: 'Submit a form response',
    description: 'Queues a form submission for asynchronous processing. Returns immediately with a submission ID.',
  })
  @ApiBody({ type: SubmitFormDto })
  @ApiResponse({ 
    status: 202, 
    description: 'Form submission accepted and queued for processing',
    schema: {
      example: {
        status: 'accepted',
        message: 'Form submission received and queued for processing',
        submissionId: '550e8400-e29b-41d4-a716-446655440000',
        timestamp: '2026-01-11T10:30:00.000Z',
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Invalid request body' })
  async submitForm(@Body() submitFormDto: SubmitFormDto) {
    this.logger.log(`Received form submission from user: ${submitFormDto.userId}`);
    
    const result = await this.submissionService.queueSubmission(submitFormDto);
    
    this.logger.log(`Form submission queued with ID: ${result.submissionId}`);
    
    return {
      status: 'accepted',
      message: 'Form submission received and queued for processing',
      submissionId: result.submissionId,
      timestamp: new Date().toISOString(),
    };
  }
}
