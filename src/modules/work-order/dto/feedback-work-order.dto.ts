import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class FeedbackWorkOrderDto {
  @ApiProperty({ description: '反馈内容' })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiPropertyOptional({
    description: '处置结果: 1-已解决 2-部分解决 3-未解决 4-不实信息',
    minimum: 1,
    maximum: 4,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(4)
  disposeResult?: number;

  @ApiPropertyOptional({ description: '附件(JSON)' })
  @IsOptional()
  attachments?: Record<string, any>;
}
