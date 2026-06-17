import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsInt,
  Min,
  Max,
  IsOptional,
  MaxLength,
  IsArray,
} from 'class-validator';

export class CreateDisposalPlanDto {
  @ApiProperty({ description: '预案标题' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;

  @ApiPropertyOptional({ description: '分类' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  category?: string;

  @ApiPropertyOptional({ description: '风险等级' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  riskLevel?: string;

  @ApiPropertyOptional({ description: '区域编码' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  regionCode?: string;

  @ApiPropertyOptional({ description: '处置内容' })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiPropertyOptional({ description: '处置步骤(JSON)' })
  @IsOptional()
  steps?: Record<string, any>;

  @ApiPropertyOptional({ description: '责任部门ID' })
  @IsOptional()
  @IsInt()
  responsibleDepartmentId?: number;

  @ApiPropertyOptional({ description: '关键词(逗号分隔)' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  keywords?: string;

  @ApiPropertyOptional({ description: '是否启用: 0-否 1-是', default: 1 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1)
  enabled?: number;

  @ApiPropertyOptional({ description: '排序', default: 0 })
  @IsOptional()
  @IsInt()
  sort?: number;

  @ApiPropertyOptional({ description: '创建人' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  createdBy?: string;
}
