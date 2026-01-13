import { IsString, IsArray, IsNotEmpty, ValidateNested, IsOptional, IsBoolean, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum QuestionType {
  TEXT = 'text',
  NUMBER = 'number',
  BOOLEAN = 'boolean',
  SINGLE_CHOICE = 'single-choice',
  MULTI_CHOICE = 'multi-choice',
}

export class CreateQuestionDto {
  @ApiProperty({ example: 'q1', description: 'Unique identifier for the question' })
  @IsString()
  @IsNotEmpty()
  questionId: string;

  @ApiProperty({ example: 'How satisfied are you with our service?', description: 'The question text' })
  @IsString()
  @IsNotEmpty()
  text: string;

  @ApiProperty({ 
    enum: QuestionType,
    example: QuestionType.SINGLE_CHOICE,
    description: 'Type of question',
  })
  @IsEnum(QuestionType)
  type: QuestionType;

  @ApiPropertyOptional({ 
    type: [String],
    example: ['Very Satisfied', 'Satisfied', 'Neutral', 'Dissatisfied'],
    description: 'Options for single-choice or multi-choice questions',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  options?: string[];

  @ApiPropertyOptional({ example: true, description: 'Whether the question is required' })
  @IsOptional()
  @IsBoolean()
  required?: boolean;
}

export class CreateFormDto {
  @ApiProperty({ example: 'Customer Satisfaction Survey', description: 'Title of the form' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({ example: 'Please share your feedback', description: 'Form description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 'admin-001', description: 'ID of the user creating the form' })
  @IsString()
  @IsNotEmpty()
  createdBy: string;

  @ApiProperty({ 
    type: [CreateQuestionDto],
    description: 'Array of questions in the form',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateQuestionDto)
  questions: CreateQuestionDto[];
}
