import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

export class AutoGenerateWarningDto {
  @ApiProperty({ description: '舆情ID' })
  @Type(() => Number)
  @IsInt()
  @IsNotEmpty()
  opinionId: number;

  @ApiPropertyOptional({ description: '是否手动覆盖自动计算结果: 0-否 1-是' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  manualOverride?: number;
}
