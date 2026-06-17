import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';

export class AnalyzeOptionsDto {
  @ApiPropertyOptional({ description: '是否提取关键词', default: true })
  @IsOptional()
  @IsBoolean()
  needKeywords?: boolean = true;

  @ApiPropertyOptional({ description: '是否提取实体', default: true })
  @IsOptional()
  @IsBoolean()
  needEntities?: boolean = true;

  @ApiPropertyOptional({ description: '是否生成摘要', default: true })
  @IsOptional()
  @IsBoolean()
  needSummary?: boolean = true;

  @ApiPropertyOptional({ description: '是否进行情感分析', default: true })
  @IsOptional()
  @IsBoolean()
  needSentiment?: boolean = true;
}

export class AnalyzeTextDto {
  @ApiProperty({ description: '待分析文本' })
  @IsString()
  @IsNotEmpty()
  text: string;

  @ApiPropertyOptional({ description: '分析选项', type: AnalyzeOptionsDto })
  @IsOptional()
  options?: AnalyzeOptionsDto;
}
