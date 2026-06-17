import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../../../common/dto/pagination.dto';
import { IsOptional, IsInt, Min, Max, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class QueryDataSourceDto extends PaginationDto {
  @ApiPropertyOptional({ description: '数据源名称(模糊搜索)' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    description: '类型: 1-新闻 2-微博 3-微信 4-论坛 5-短视频 6-博客 7-其他',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(7)
  type?: number;

  @ApiPropertyOptional({ description: '是否启用: 0-否 1-是' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(1)
  enabled?: number;
}
