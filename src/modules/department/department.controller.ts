import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam, ApiQuery } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { DepartmentService } from './department.service';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';
import { QueryDepartmentDto } from './dto/query-department.dto';

@ApiTags('部门管理')
@Controller('departments')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class DepartmentController {
  constructor(private readonly departmentService: DepartmentService) {}

  @Post()
  @ApiOperation({ summary: '创建部门' })
  create(@Body() createDepartmentDto: CreateDepartmentDto) {
    return this.departmentService.create(createDepartmentDto);
  }

  @Get()
  @ApiOperation({ summary: '获取部门列表（分页）' })
  findAll(@Query() query: QueryDepartmentDto) {
    return this.departmentService.findAll(query);
  }

  @Get('tree')
  @ApiOperation({ summary: '获取部门树形结构' })
  @ApiQuery({ name: 'status', required: false, description: '状态: 0-禁用 1-启用', enum: [0, 1] })
  findTree(@Query('status') status?: string) {
    const statusNum = status !== undefined ? Number(status) : undefined;
    return this.departmentService.findTree(statusNum);
  }

  @Get('all/simple')
  @ApiOperation({ summary: '获取所有启用的部门（简化列表，用于下拉选择）' })
  findAllSimple() {
    return this.departmentService.findAllSimple();
  }

  @Get(':id')
  @ApiOperation({ summary: '获取部门详情' })
  @ApiParam({ name: 'id', description: '部门ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.departmentService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新部门' })
  @ApiParam({ name: 'id', description: '部门ID' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDepartmentDto: UpdateDepartmentDto,
  ) {
    return this.departmentService.update(id, updateDepartmentDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除部门（软删除，如有子部门则不允许删除）' })
  @ApiParam({ name: 'id', description: '部门ID' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.departmentService.remove(id);
  }
}
