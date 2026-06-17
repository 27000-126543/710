import { IsNotEmpty, IsString, IsOptional, IsInt, Min, IsIn, IsPhoneNumber } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateDepartmentDto {
  @ApiProperty({ description: '部门名称', example: '市舆情监测中心' })
  @IsNotEmpty({ message: '部门名称不能为空' })
  @IsString({ message: '部门名称必须是字符串' })
  name: string;

  @ApiProperty({ description: '部门编码', example: 'CITY_CENTER' })
  @IsNotEmpty({ message: '部门编码不能为空' })
  @IsString({ message: '部门编码必须是字符串' })
  code: string;

  @ApiPropertyOptional({ description: '上级部门ID' })
  @IsOptional()
  @IsInt({ message: '上级部门ID必须是整数' })
  parentId?: number;

  @ApiPropertyOptional({ description: '所属行政区划代码', example: '110000' })
  @IsOptional()
  @IsString({ message: '行政区划代码必须是字符串' })
  regionCode?: string;

  @ApiPropertyOptional({ description: '所属行政区划名称', example: '北京市' })
  @IsOptional()
  @IsString({ message: '行政区划名称必须是字符串' })
  regionName?: string;

  @ApiPropertyOptional({ description: '部门层级: 1-市级 2-区级 3-街道级', default: 1, enum: [1, 2, 3] })
  @IsOptional()
  @IsIn([1, 2, 3], { message: '部门层级只能是1、2或3' })
  level?: number;

  @ApiPropertyOptional({ description: '排序', default: 0 })
  @IsOptional()
  @IsInt({ message: '排序必须是整数' })
  @Min(0, { message: '排序不能小于0' })
  sort?: number;

  @ApiPropertyOptional({ description: '状态: 0-禁用 1-启用', default: 1, enum: [0, 1] })
  @IsOptional()
  @IsIn([0, 1], { message: '状态只能是0或1' })
  status?: number;

  @ApiPropertyOptional({ description: '联系人' })
  @IsOptional()
  @IsString({ message: '联系人必须是字符串' })
  contactName?: string;

  @ApiPropertyOptional({ description: '联系电话' })
  @IsOptional()
  @IsPhoneNumber('CN', { message: '联系电话格式不正确' })
  contactPhone?: string;

  @ApiPropertyOptional({ description: '职责描述' })
  @IsOptional()
  @IsString({ message: '职责描述必须是字符串' })
  description?: string;
}
