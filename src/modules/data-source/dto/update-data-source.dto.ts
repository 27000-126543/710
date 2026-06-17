import { PartialType, ApiPropertyOptional } from '@nestjs/swagger';
import { CreateDataSourceDto } from './create-data-source.dto';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateDataSourceDto extends PartialType(CreateDataSourceDto) {
  @ApiPropertyOptional({ description: '数据源名称' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional({ description: '数据源编码' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  code?: string;
}
