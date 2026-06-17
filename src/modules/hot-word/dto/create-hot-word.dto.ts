import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsInt,
  Min,
  Max,
  IsOptional,
  MaxLength,
  IsDateString,
  IsIn,
} from 'class-validator';

export class CreateHotWordDto {
  @ApiProperty({ description: '热词' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  word: string;

  @ApiProperty({ description: '热词哈希(32位)' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(32)
  wordHash: string;

  @ApiPropertyOptional({ description: '出现频次', default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  count?: number;

  @ApiPropertyOptional({ description: '分类' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  category?: string;

  @ApiPropertyOptional({ description: '区域编码' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  regionCode?: string;

  @ApiProperty({ description: '统计日期' })
  @IsDateString()
  @IsNotEmpty()
  statDate: string;

  @ApiPropertyOptional({ description: '情感倾向: positive/neutral/negative' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  sentiment?: string;

  @ApiPropertyOptional({ description: '趋势: -1-下降 0-平稳 1-上升', default: 0, enum: [-1, 0, 1] })
  @IsOptional()
  @IsInt()
  @IsIn([-1, 0, 1])
  trend?: number;
}
