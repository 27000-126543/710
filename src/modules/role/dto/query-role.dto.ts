import { IsOptional, IsString, IsIn, Type, IsInt, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class QueryRoleDto {
  @ApiPropertyOptional({ description: '角色名称' })
  @IsOptional()
  @IsString({ message: '角色名称必须是字符串' })
  name?: string;

  @ApiPropertyOptional({ description: '角色编码' })
  @IsOptional()
  @IsString({ message: '角色编码必须是字符串' })
  code?: string;

  @ApiPropertyOptional({ description: '状态: 0-禁用 1-启用', enum: [0, 1] })
  @IsOptional()
  @Type(() => Number)
  @IsIn([0, 1], { message: '状态只能是0或1' })
  status?: number;

  @ApiPropertyOptional({ description: '页码', default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: '页码必须是整数' })
  @Min(1, { message: '页码最小为1' })
  page?: number = 1;

  @ApiPropertyOptional({ description: '每页数量', default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: '每页数量必须是整数' })
  @Min(1, { message: '每页数量最小为1' })
  pageSize?: number = 10;
}
