import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsInt,
  Min,
  Max,
  IsOptional,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateWorkOrderDto {
  @ApiPropertyOptional({ description: '工单编号' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  orderNo?: string;

  @ApiPropertyOptional({ description: '关联预警ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  warningId?: number;

  @ApiPropertyOptional({ description: '话题ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  topicId?: number;

  @ApiProperty({ description: '工单标题' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  title: string;

  @ApiPropertyOptional({ description: '工单描述' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: '风险等级: 1-蓝色 2-黄色 3-橙色 4-红色',
    minimum: 1,
    maximum: 4,
    default: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(4)
  riskLevel?: number;

  @ApiPropertyOptional({ description: '区域代码' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  regionCode?: string;

  @ApiPropertyOptional({ description: '区域名称' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  regionName?: string;

  @ApiPropertyOptional({ description: '来源部门ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  fromDepartmentId?: number;

  @ApiPropertyOptional({ description: '来源用户ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  fromUserId?: number;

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

  @ApiPropertyOptional({ description: '派发时间' })
  @IsOptional()
  @Type(() => Date)
  dispatchTime?: Date;

  @ApiPropertyOptional({ description: '截止时间' })
  @IsOptional()
  @Type(() => Date)
  deadlineTime?: Date;

  @ApiProperty({
    description: '状态: 1-待接单 2-处置中 3-已完成 4-已转办 5-已升级 6-已退回',
    minimum: 1,
    maximum: 6,
    default: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(6)
  status?: number;

  @ApiProperty({
    description: '优先级: 1-低 2-中 3-高 4-紧急',
    minimum: 1,
    maximum: 4,
    default: 2,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(4)
  priority?: number;

  @ApiPropertyOptional({ description: '附件(JSON)' })
  @IsOptional()
  attachments?: Record<string, any>;
}
