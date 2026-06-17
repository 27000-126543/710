import { IsOptional, IsString, IsInt, Min, IsIn } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class QueryUserDto {
  @ApiPropertyOptional({ description: '用户名' })
  @IsOptional()
  @IsString({ message: '用户名必须是字符串' })
  username?: string;

  @ApiPropertyOptional({ description: '真实姓名' })
  @IsOptional()
  @IsString({ message: '真实姓名必须是字符串' })
  realName?: string;

  @ApiPropertyOptional({ description: '手机号' })
  @IsOptional()
  @IsString({ message: '手机号必须是字符串' })
  phone?: string;

  @ApiPropertyOptional({ description: '所属部门ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: '部门ID必须是整数' })
  departmentId?: number;

  @ApiPropertyOptional({ description: '角色ID' })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: '角色ID必须是整数' })
  roleId?: number;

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
