import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../../../common/dto/pagination.dto';
import { IsOptional, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class QueryNotificationDto extends PaginationDto {
  @ApiPropertyOptional({ description: '接收用户ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  toUserId?: number;

  @ApiPropertyOptional({
    description: '通知类型: 1-预警 2-工单 3-日报 4-系统 5-升级',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  type?: number;

  @ApiPropertyOptional({ description: '是否已读: 0-否 1-是' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(1)
  isRead?: number;

  @ApiPropertyOptional({ description: '接收部门ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  toDepartmentId?: number;
}
