import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../../../common/dto/pagination.dto';
import { IsOptional, IsInt, Min, Max, IsString, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';

export class QueryOpinionDto extends PaginationDto {
  @ApiPropertyOptional({
    description: '来源类型: 1-新闻 2-微博 3-微信 4-论坛 5-短视频 6-博客 7-其他',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(7)
  sourceType?: number;

  @ApiPropertyOptional({ description: '区域编码' })
  @IsOptional()
  @IsString()
  regionCode?: string;

  @ApiPropertyOptional({ description: '关联话题ID' })
  @IsOptional()
  @IsString()
  topicId?: string;

  @ApiPropertyOptional({ description: '关键词(文本搜索)' })
  @IsOptional()
  @IsString()
  keyword?: string;

  @ApiPropertyOptional({ description: '开始时间(ISO格式)' })
  @IsOptional()
  @IsDateString()
  startTime?: string;

  @ApiPropertyOptional({ description: '结束时间(ISO格式)' })
  @IsOptional()
  @IsDateString()
  endTime?: string;
}
