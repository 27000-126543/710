import { PartialType, ApiPropertyOptional } from '@nestjs/swagger';
import { CreateTopicDto } from './create-topic.dto';
import { IsOptional, IsString, MaxLength, IsInt, Min, Max, IsArray, IsDateString } from 'class-validator';

export class UpdateTopicDto extends PartialType(CreateTopicDto) {
  @ApiPropertyOptional({ description: '话题标题' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  title?: string;

  @ApiPropertyOptional({ description: '关键词数组' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  keywords?: string[];

  @ApiPropertyOptional({ description: '分类' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  category?: string;

  @ApiPropertyOptional({ description: '区域编码' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  regionCode?: string;

  @ApiPropertyOptional({ description: '区域名称' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  regionName?: string;

  @ApiPropertyOptional({ description: '热度分值' })
  @IsOptional()
  @IsInt()
  @Min(0)
  hotScore?: number;

  @ApiPropertyOptional({
    description: '热度等级: 1-低 2-中 3-高 4-极高',
    minimum: 1,
    maximum: 4,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(4)
  hotLevel?: number;

  @ApiPropertyOptional({ description: '关联舆情数量' })
  @IsOptional()
  @IsInt()
  @Min(0)
  relatedCount?: number;

  @ApiPropertyOptional({ description: '首次出现时间' })
  @IsOptional()
  @IsDateString()
  firstAppearAt?: string;

  @ApiPropertyOptional({ description: '最后出现时间' })
  @IsOptional()
  @IsDateString()
  lastAppearAt?: string;

  @ApiPropertyOptional({ description: '摘要' })
  @IsOptional()
  @IsString()
  summary?: string;

  @ApiPropertyOptional({ description: '是否顽固问题: 0-否 1-是' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1)
  isStubborn?: number;

  @ApiPropertyOptional({ description: '顽固重复次数' })
  @IsOptional()
  @IsInt()
  @Min(0)
  stubbornCount?: number;

  @ApiPropertyOptional({ description: '深度分析(JSON)' })
  @IsOptional()
  deepAnalysis?: Record<string, any>;

  @ApiPropertyOptional({ description: '状态: 0-禁用 1-启用' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1)
  status?: number;
}
