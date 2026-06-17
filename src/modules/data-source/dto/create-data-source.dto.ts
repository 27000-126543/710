import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsInt,
  Min,
  Max,
  IsOptional,
  IsUrl,
  MaxLength,
  IsJSON,
} from 'class-validator';

export class CreateDataSourceDto {
  @ApiProperty({ description: '数据源名称' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiProperty({ description: '数据源编码' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  code: string;

  @ApiProperty({
    description: '类型: 1-新闻 2-微博 3-微信 4-论坛 5-短视频 6-博客 7-其他',
    minimum: 1,
    maximum: 7,
  })
  @IsInt()
  @Min(1)
  @Max(7)
  type: number;

  @ApiPropertyOptional({ description: '采集地址' })
  @IsOptional()
  @IsUrl()
  @MaxLength(500)
  url?: string;

  @ApiPropertyOptional({ description: '采集配置(JSON)' })
  @IsOptional()
  config?: Record<string, any>;

  @ApiPropertyOptional({ description: '采集频率Cron表达式' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  cronExpression?: string;

  @ApiPropertyOptional({ description: '是否启用: 0-否 1-是', default: 1 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1)
  enabled?: number;

  @ApiPropertyOptional({ description: '描述' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;
}
