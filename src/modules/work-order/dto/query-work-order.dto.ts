import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../../../common/dto/pagination.dto';
import { IsOptional, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class QueryWorkOrderDto extends PaginationDto {
  @ApiPropertyOptional({ description: '关联预警ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  warningId?: number;

  @ApiPropertyOptional({ description: '指派部门ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  toDepartmentId?: number;

  @ApiPropertyOptional({ description: '指派用户ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  toUserId?: number;

  @ApiPropertyOptional({
    description: '状态: 1-待接单 2-处置中 3-已完成 4-已转办 5-已升级 6-已退回',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(6)
  status?: number;

  @ApiPropertyOptional({
    description: '优先级: 1-低 2-中 3-高 4-紧急',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(4)
  priority?: number;

  @ApiPropertyOptional({
    description: '风险等级: 1-蓝色 2-黄色 3-橙色 4-红色',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(4)
  riskLevel?: number;

  @ApiPropertyOptional({ description: '是否逾期: 0-否 1-是' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(1)
  isOverdue?: number;

  @ApiPropertyOptional({ description: '开始时间' })
  @IsOptional()
  @Type(() => Date)
  startTime?: Date;

  @ApiPropertyOptional({ description: '结束时间' })
  @IsOptional()
  @Type(() => Date)
  endTime?: Date;
}
