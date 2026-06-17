import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class BatchAnalyzeItemDto {
  @ApiProperty({ description: '项ID' })
  @IsString()
  @IsNotEmpty()
  id: string;

  @ApiProperty({ description: '待分析文本' })
  @IsString()
  @IsNotEmpty()
  text: string;
}

export class BatchAnalyzeDto {
  @ApiProperty({ description: '批量分析项列表', type: [BatchAnalyzeItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BatchAnalyzeItemDto)
  items: BatchAnalyzeItemDto[];
}
