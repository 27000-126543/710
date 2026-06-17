import { PartialType, ApiPropertyOptional } from '@nestjs/swagger';
import { CreateDisposalPlanDto } from './create-disposal-plan.dto';
import { IsOptional, IsString, MaxLength, IsInt, Min, Max } from 'class-validator';

export class UpdateDisposalPlanDto extends PartialType(CreateDisposalPlanDto) {
  @ApiPropertyOptional({ description: '预案标题' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  title?: string;

  @ApiPropertyOptional({ description: '是否启用: 0-否 1-是' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1)
  enabled?: number;
}
