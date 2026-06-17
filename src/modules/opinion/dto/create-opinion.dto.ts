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
  IsDateString,
  IsUrl,
} from 'class-validator';
import { SourceTypeEnum } from '../../../common/enums';

export class CreateOpinionDto {
  @ApiProperty({ description: '舆情标题' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  title: string;

  @ApiProperty({ description: '舆情内容' })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiProperty({
    description: '来源类型: 1-新闻 2-微博 3-微信 4-论坛 5-短视频 6-博客 7-其他',
    enum: SourceTypeEnum,
  })
  @IsInt()
  @Min(1)
  @Max(7)
  sourceType: number;

  @ApiProperty({ description: '来源名称' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  sourceName: string;

  @ApiProperty({ description: '来源URL' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  sourceUrl: string;

  @ApiPropertyOptional({ description: '作者' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  author?: string;

  @ApiProperty({ description: '发布时间' })
  @IsDateString()
  publishTime: string;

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

  @ApiPropertyOptional({ description: '图片URL数组', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @ApiPropertyOptional({ description: '原始数据(JSON)' })
  @IsOptional()
  rawData?: Record<string, unknown>;
}
