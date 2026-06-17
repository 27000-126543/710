import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../../../common/dto/pagination.dto';
import { IsOptional, IsInt, Min, Max, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class QueryWarningDto extends PaginationDto {
  @ApiPropertyOptional({ description: '话题ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  topicId?: number;

  @ApiPropertyOptional({ description: '区域代码' })
  @IsOptional()
  @IsString()
  regionCode?: string;

  @ApiPropertyOptional({
    description: '风险等级: 1-蓝色 2-黄色 3-橙色 4-红色',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(4)
  riskLevel?: number;

  @ApiPropertyOptional({
    description: '状态: 1-待指派 2-待接单 3-处置中 4-已处置 5-已升级 6-已关闭',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(6)
  status?: number;

  @ApiPropertyOptional({
    description: '情感倾向: -1-负面 0-中性 1-正面',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(-1)
  @Max(1)
  sentiment?: number;

  @ApiPropertyOptional({ description: '开始时间' })
  @IsOptional()
  @Type(() => Date)
  startTime?: Date;

  @ApiPropertyOptional({ description: '结束时间' })
  @IsOptional()
  @Type(() => Date)
  endTime?: Date;
}
