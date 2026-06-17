import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsDateString, IsOptional, IsString } from 'class-validator';

export class GenerateReportDto {
  @ApiProperty({ description: '报告日期' })
  @IsDateString()
  @IsNotEmpty()
  reportDate: string;

  @ApiPropertyOptional({ description: '区域编码(不传则生成全市)' })
  @IsOptional()
  @IsString()
  regionCode?: string;
}
