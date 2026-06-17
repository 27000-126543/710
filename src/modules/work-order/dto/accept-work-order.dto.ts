import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class AcceptWorkOrderDto {
  @ApiPropertyOptional({ description: '接单备注' })
  @IsOptional()
  @IsString()
  content?: string;
}
