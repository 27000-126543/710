import { PartialType, ApiPropertyOptional } from '@nestjs/swagger';
import { CreateWarningDto } from './create-warning.dto';
import { IsOptional, IsInt, Min, Max, IsString, MaxLength } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateWarningDto extends PartialType(CreateWarningDto) {
  @ApiPropertyOptional({ description: '预警标题' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  title?: string;

  @ApiPropertyOptional({
    description: '状态: 1-待指派 2-待接单 3-处置中 4-已处置 5-已升级 6-已关闭',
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
    description: '风险等级: 1-蓝色 2-黄色 3-橙色 4-红色',
    minimum: 1,
    maximum: 4,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(4)
  riskLevel?: number;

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
}
