import { IsOptional, IsString, MinLength, IsEmail, IsInt, IsIn, IsPhoneNumber } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateUserDto {
  @ApiPropertyOptional({ description: '密码' })
  @IsOptional()
  @IsString({ message: '密码必须是字符串' })
  @MinLength(6, { message: '密码长度不能少于6位' })
  password?: string;

  @ApiPropertyOptional({ description: '真实姓名' })
  @IsOptional()
  @IsString({ message: '真实姓名必须是字符串' })
  realName?: string;

  @ApiPropertyOptional({ description: '手机号' })
  @IsOptional()
  @IsPhoneNumber('CN', { message: '手机号格式不正确' })
  phone?: string;

  @ApiPropertyOptional({ description: '邮箱' })
  @IsOptional()
  @IsEmail({}, { message: '邮箱格式不正确' })
  email?: string;

  @ApiPropertyOptional({ description: '头像URL' })
  @IsOptional()
  @IsString({ message: '头像必须是字符串' })
  avatar?: string;

  @ApiPropertyOptional({ description: '所属部门ID' })
  @IsOptional()
  @IsInt({ message: '部门ID必须是整数' })
  departmentId?: number;

  @ApiPropertyOptional({ description: '角色ID' })
  @IsOptional()
  @IsInt({ message: '角色ID必须是整数' })
  roleId?: number;

  @ApiPropertyOptional({ description: '状态: 0-禁用 1-启用', enum: [0, 1] })
  @IsOptional()
  @IsIn([0, 1], { message: '状态只能是0或1' })
  status?: number;
}
