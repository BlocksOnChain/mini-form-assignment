import { Controller, Post, Get, Body, Param, HttpCode, HttpStatus, Logger, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import { FormService } from './form.service';
import { CreateFormDto } from '@app/shared';

@ApiTags('forms')
@Controller('forms')
export class FormController {
  private readonly logger = new Logger(FormController.name);

  constructor(private readonly formService: FormService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Create a new form',
    description: 'Creates a new form with the specified questions',
  })
  @ApiBody({ type: CreateFormDto })
  @ApiResponse({ 
    status: 201, 
    description: 'Form created successfully',
    schema: {
      example: {
        status: 'created',
        message: 'Form created successfully',
        data: {
          formId: '550e8400-e29b-41d4-a716-446655440000',
          title: 'Customer Satisfaction Survey',
          questionCount: 3,
          createdAt: '2026-01-11T10:30:00.000Z',
        },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Invalid request body' })
  async createForm(@Body() createFormDto: CreateFormDto) {
    this.logger.log(`Creating new form: ${createFormDto.title}`);
    
    const form = await this.formService.createForm(createFormDto);
    
    this.logger.log(`Form created with ID: ${form.formId}`);
    
    return {
      status: 'created',
      message: 'Form created successfully',
      data: {
        formId: form.formId,
        title: form.title,
        questionCount: form.questions.length,
        createdAt: form.get('createdAt'),
      },
    };
  }

  @Get(':formId')
  @ApiOperation({ 
    summary: 'Get a form by ID',
    description: 'Retrieves a specific form by its ID',
  })
  @ApiParam({ name: 'formId', description: 'The unique form identifier' })
  @ApiResponse({ status: 200, description: 'Form retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Form not found' })
  async getForm(@Param('formId') formId: string) {
    this.logger.log(`Fetching form: ${formId}`);
    
    const form = await this.formService.getFormById(formId);
    
    if (!form) {
      throw new NotFoundException(`Form with ID ${formId} not found`);
    }
    
    return {
      status: 'success',
      data: form,
    };
  }

  @Get()
  @ApiOperation({ 
    summary: 'Get all forms',
    description: 'Retrieves all active forms',
  })
  @ApiResponse({ status: 200, description: 'Forms retrieved successfully' })
  async getAllForms() {
    this.logger.log('Fetching all forms');
    
    const forms = await this.formService.getAllForms();
    
    return {
      status: 'success',
      count: forms.length,
      data: forms,
    };
  }
}

