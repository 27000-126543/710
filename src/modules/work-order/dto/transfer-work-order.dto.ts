import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsInt } from 'class-validator';
import { Type } from 'class-transformer';

export class TransferWorkOrderDto {
  @ApiProperty({ description: '转办目标部门ID' })
  @Type(() => Number)
  @IsInt()
  @IsNotEmpty()
  toDepartmentId: number;

  @ApiPropertyOptional({ description: '转办目标用户ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  toUserId?: number;

  @ApiPropertyOptional({ description: '转办原因' })
  @IsOptional()
  @IsString()
  reason?: string;
}
