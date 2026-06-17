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

export class CreateNotificationDto {
  @ApiProperty({
    description: '通知类型: 1-预警 2-工单 3-日报 4-系统 5-升级',
    minimum: 1,
    maximum: 5,
  })
  @IsInt()
  @Min(1)
  @Max(5)
  type: number;

  @ApiProperty({ description: '通知标题' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  title: string;

  @ApiProperty({ description: '通知内容' })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiPropertyOptional({ description: '业务类型' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  bizType?: string;

  @ApiPropertyOptional({ description: '业务ID' })
  @IsOptional()
  @IsInt()
  @Min(1)
  bizId?: number;

  @ApiPropertyOptional({ description: '接收部门ID' })
  @IsOptional()
  @IsInt()
  @Min(1)
  toDepartmentId?: number;

  @ApiPropertyOptional({ description: '接收用户ID' })
  @IsOptional()
  @IsInt()
  @Min(1)
  toUserId?: number;

  @ApiPropertyOptional({
    description: '优先级: 1-低 2-中 3-高 4-紧急',
    minimum: 1,
    maximum: 4,
    default: 2,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(4)
  priority?: number;

  @ApiPropertyOptional({ description: '是否已读: 0-否 1-是', default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1)
  isRead?: number;

  @ApiPropertyOptional({ description: '是否已推送: 0-否 1-是', default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1)
  isPushed?: number;

  @ApiPropertyOptional({ description: '扩展信息(JSON)' })
  @IsOptional()
  extra?: Record<string, any>;
}
