import { IsNotEmpty, IsString, IsOptional, IsInt, Min, IsIn } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateRoleDto {
  @ApiProperty({ description: '角色名称', example: '系统管理员' })
  @IsNotEmpty({ message: '角色名称不能为空' })
  @IsString({ message: '角色名称必须是字符串' })
  name: string;

  @ApiProperty({ description: '角色编码', example: 'ADMIN' })
  @IsNotEmpty({ message: '角色编码不能为空' })
  @IsString({ message: '角色编码必须是字符串' })
  code: string;

  @ApiPropertyOptional({ description: '角色描述' })
  @IsOptional()
  @IsString({ message: '角色描述必须是字符串' })
  description?: string;

  @ApiPropertyOptional({ description: '排序', default: 0 })
  @IsOptional()
  @IsInt({ message: '排序必须是整数' })
  @Min(0, { message: '排序不能小于0' })
  sort?: number;

  @ApiPropertyOptional({ description: '状态: 0-禁用 1-启用', default: 1, enum: [0, 1] })
  @IsOptional()
  @IsIn([0, 1], { message: '状态只能是0或1' })
  status?: number;
}
