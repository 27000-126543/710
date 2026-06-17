import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { WarningService } from './warning.service';
import { CreateWarningDto } from './dto/create-warning.dto';
import { UpdateWarningDto } from './dto/update-warning.dto';
import { QueryWarningDto } from './dto/query-warning.dto';
import { AutoGenerateWarningDto } from './dto/auto-generate-warning.dto';
import { Warning } from './entities/warning.entity';
import { PaginatedResult } from '../../common/dto/pagination.dto';

@ApiTags('预警管理')
@Controller('warnings')
export class WarningController {
  constructor(private readonly warningService: WarningService) {}

  @Post()
  @ApiOperation({ summary: '创建预警' })
  @ApiResponse({
    status: 201,
    description: '创建成功',
    type: Warning,
  })
  create(@Body() createWarningDto: CreateWarningDto): Promise<Warning> {
    return this.warningService.create(createWarningDto);
  }

  @Post('generate')
  @ApiOperation({ summary: '根据舆情自动生成预警' })
  @ApiResponse({
    status: 201,
    description: '生成成功',
    type: Warning,
  })
  generate(@Body() dto: AutoGenerateWarningDto): Promise<Warning> {
    return this.warningService.generateWarning(dto);
  }

  @Get()
  @ApiOperation({ summary: '分页查询预警列表' })
  @ApiResponse({
    status: 200,
    description: '查询成功',
  })
  findAll(
    @Query() queryDto: QueryWarningDto,
  ): Promise<PaginatedResult<Warning>> {
    return this.warningService.findAll(queryDto);
  }

  @Get('statistics/region')
  @ApiOperation({ summary: '按区域统计预警数' })
  @ApiResponse({
    status: 200,
    description: '统计成功',
  })
  statisticsByRegion(
    @Query('startTime') startTime?: string,
    @Query('endTime') endTime?: string,
  ): Promise<Array<{ regionCode: string; regionName: string; count: number }>> {
    return this.warningService.statisticsByRegion(
      startTime ? new Date(startTime) : undefined,
      endTime ? new Date(endTime) : undefined,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: '获取预警详情' })
  @ApiParam({ name: 'id', description: '预警ID' })
  @ApiResponse({
    status: 200,
    description: '查询成功',
    type: Warning,
  })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Warning> {
    return this.warningService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新预警' })
  @ApiParam({ name: 'id', description: '预警ID' })
  @ApiResponse({
    status: 200,
    description: '更新成功',
    type: Warning,
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateWarningDto: UpdateWarningDto,
  ): Promise<Warning> {
    return this.warningService.update(id, updateWarningDto);
  }

  @Patch(':id/escalate')
  @ApiOperation({ summary: '升级预警' })
  @ApiParam({ name: 'id', description: '预警ID' })
  @ApiResponse({
    status: 200,
    description: '升级成功',
    type: Warning,
  })
  escalate(@Param('id', ParseIntPipe) id: number): Promise<Warning> {
    return this.warningService.escalateWarning(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '删除预警(软删除)' })
  @ApiParam({ name: 'id', description: '预警ID' })
  @ApiResponse({
    status: 204,
    description: '删除成功',
  })
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.warningService.remove(id);
  }
}
