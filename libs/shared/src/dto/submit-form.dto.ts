import { IsString, IsArray, IsNotEmpty, ValidateNested, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AnswerDto {
  @ApiProperty({ example: 'q1', description: 'The question ID being answered' })
  @IsString()
  @IsNotEmpty()
  questionId: string;

  @ApiProperty({ 
    example: 'Very Satisfied',
    description: 'The answer value (can be string, number, boolean, or array of strings)',
    oneOf: [
      { type: 'string' },
      { type: 'number' },
      { type: 'boolean' },
      { type: 'array', items: { type: 'string' } },
    ],
  })
  @IsNotEmpty()
  value: string | number | boolean | string[];
}

export class SubmitFormDto {
  @ApiProperty({ example: 'user-123', description: 'The ID of the user submitting the form' })
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({ example: 'form-456', description: 'The ID of the form being submitted' })
  @IsString()
  @IsNotEmpty()
  formId: string;

  @ApiProperty({ 
    type: [AnswerDto],
    description: 'Array of answers for the form questions',
    example: [
      { questionId: 'q1', value: 'Very Satisfied' },
      { questionId: 'q2', value: 9 },
    ],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AnswerDto)
  answers: AnswerDto[];

  @ApiPropertyOptional({ example: 'submitted via mobile app', description: 'Optional metadata' })
  @IsOptional()
  @IsString()
  metadata?: string;
}
