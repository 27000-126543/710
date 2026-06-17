import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsInt,
  Min,
  Max,
  IsOptional,
  MaxLength,
  IsDecimal,
  IsUrl,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateWarningDto {
  @ApiProperty({ description: '预警编号' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  warningNo: string;

  @ApiPropertyOptional({ description: '话题ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  topicId?: number;

  @ApiPropertyOptional({ description: '舆情ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  opinionId?: number;

  @ApiProperty({ description: '预警标题' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  title: string;

  @ApiPropertyOptional({ description: '内容摘要' })
  @IsOptional()
  @IsString()
  contentSummary?: string;

  @ApiProperty({
    description: '来源类型: 1-新闻 2-微博 3-微信 4-论坛 5-短视频 6-博客 7-其他',
    minimum: 1,
    maximum: 7,
  })
  @IsInt()
  @Min(1)
  @Max(7)
  sourceType: number;

  @ApiPropertyOptional({ description: '来源名称' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  sourceName?: string;

  @ApiPropertyOptional({ description: '来源URL' })
  @IsOptional()
  @IsUrl()
  @MaxLength(500)
  sourceUrl?: string;

  @ApiPropertyOptional({ description: '区域代码' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  regionCode?: string;

  @ApiPropertyOptional({ description: '区域名称' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  regionName?: string;

  @ApiProperty({
    description: '情感倾向: -1-负面 0-中性 1-正面',
    minimum: -1,
    maximum: 1,
  })
  @IsInt()
  @Min(-1)
  @Max(1)
  sentiment: number;

  @ApiPropertyOptional({ description: '情感分值' })
  @IsOptional()
  sentimentScore?: number;

  @ApiPropertyOptional({ description: '热度分数', default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  hotScore?: number;

  @ApiPropertyOptional({ description: '紧急度分数', default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  urgencyScore?: number;

  @ApiProperty({
    description: '风险等级: 1-蓝色 2-黄色 3-橙色 4-红色',
    minimum: 1,
    maximum: 4,
  })
  @IsInt()
  @Min(1)
  @Max(4)
  riskLevel: number;

  @ApiPropertyOptional({ description: '发布时间' })
  @IsOptional()
  @Type(() => Date)
  publishTime?: Date;

  @ApiProperty({ description: '预警生成时间' })
  @Type(() => Date)
  warningTime: Date;

  @ApiPropertyOptional({ description: '指派部门ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  assignedDepartmentId?: number;

  @ApiPropertyOptional({ description: '指派用户ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  assignedUserId?: number;

  @ApiProperty({
    description: '状态: 1-待指派 2-待接单 3-处置中 4-已处置 5-已升级 6-已关闭',
    minimum: 1,
    maximum: 6,
    default: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(6)
  status?: number;

  @ApiPropertyOptional({ description: '是否已升级: 0-否 1-是', default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(1)
  escalated?: number;

  @ApiPropertyOptional({ description: '升级时间' })
  @IsOptional()
  @Type(() => Date)
  escalateTime?: Date;

  @ApiPropertyOptional({ description: '自动升级时间' })
  @IsOptional()
  @Type(() => Date)
  autoEscalateAt?: Date;
}
