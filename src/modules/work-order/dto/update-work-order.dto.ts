import { PartialType, ApiPropertyOptional } from '@nestjs/swagger';
import { CreateWorkOrderDto } from './create-work-order.dto';
import { IsOptional, IsInt, Min, Max, IsString, MaxLength } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateWorkOrderDto extends PartialType(CreateWorkOrderDto) {
  @ApiPropertyOptional({ description: '工单标题' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  title?: string;

  @ApiPropertyOptional({
    description: '状态: 1-待接单 2-处置中 3-已完成 4-已转办 5-已升级 6-已退回',
    minimum: 1,
    maximum: 6,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(6)
  status?: number;

  @ApiPropertyOptional({
    description: '优先级: 1-低 2-中 3-高 4-紧急',
    minimum: 1,
    maximum: 4,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(4)
  priority?: number;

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
}
