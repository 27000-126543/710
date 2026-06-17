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
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiExtraModels, ApiOkResponse, getSchemaPath } from '@nestjs/swagger';
import { DataSourceService, CollectResult } from './data-source.service';
import { CreateDataSourceDto } from './dto/create-data-source.dto';
import { UpdateDataSourceDto } from './dto/update-data-source.dto';
import { QueryDataSourceDto } from './dto/query-data-source.dto';
import { DataSource } from './entities/data-source.entity';
import { PaginatedResult } from '../../common/dto/pagination.dto';

@ApiTags('数据源管理')
@Controller('data-sources')
export class DataSourceController {
  constructor(private readonly dataSourceService: DataSourceService) {}

  @Post()
  @ApiOperation({ summary: '创建数据源' })
  @ApiResponse({
    status: 201,
    description: '创建成功',
    type: DataSource,
  })
  create(@Body() createDataSourceDto: CreateDataSourceDto): Promise<DataSource> {
    return this.dataSourceService.create(createDataSourceDto);
  }

  @Get()
  @ApiOperation({ summary: '分页查询数据源列表' })
  @ApiResponse({
    status: 200,
    description: '查询成功',
  })
  findAll(
    @Query() queryDto: QueryDataSourceDto,
  ): Promise<PaginatedResult<DataSource>> {
    return this.dataSourceService.findAll(queryDto);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取数据源详情' })
  @ApiParam({ name: 'id', description: '数据源ID' })
  @ApiResponse({
    status: 200,
    description: '查询成功',
    type: DataSource,
  })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<DataSource> {
    return this.dataSourceService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新数据源' })
  @ApiParam({ name: 'id', description: '数据源ID' })
  @ApiResponse({
    status: 200,
    description: '更新成功',
    type: DataSource,
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDataSourceDto: UpdateDataSourceDto,
  ): Promise<DataSource> {
    return this.dataSourceService.update(id, updateDataSourceDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '删除数据源(软删除)' })
  @ApiParam({ name: 'id', description: '数据源ID' })
  @ApiResponse({
    status: 204,
    description: '删除成功',
  })
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.dataSourceService.remove(id);
  }

  @Patch(':id/enable')
  @ApiOperation({ summary: '启用数据源' })
  @ApiParam({ name: 'id', description: '数据源ID' })
  @ApiResponse({
    status: 200,
    description: '启用成功',
    type: DataSource,
  })
  enable(@Param('id', ParseIntPipe) id: number): Promise<DataSource> {
    return this.dataSourceService.enable(id);
  }

  @Patch(':id/disable')
  @ApiOperation({ summary: '禁用数据源' })
  @ApiParam({ name: 'id', description: '数据源ID' })
  @ApiResponse({
    status: 200,
    description: '禁用成功',
    type: DataSource,
  })
  disable(@Param('id', ParseIntPipe) id: number): Promise<DataSource> {
    return this.dataSourceService.disable(id);
  }

  @Post(':id/collect')
  @ApiOperation({ summary: '手动触发采集（真实GET抓取目标URL正文，写入MongoDB；失败分类返回，成功才更新统计）' })
  @ApiParam({ name: 'id', description: '数据源ID' })
  @ApiOkResponse({
    description:
      '采集结果。success=false 时 failureKind ∈ {unreachable 地址不可达, http_status_error HTTP异常, empty_content 内容为空/非文本, write_failed 写入失败, config_invalid 配置无效}',
    schema: {
      allOf: [
        {
          properties: {
            success: { type: 'boolean', description: '是否成功（成功才会写入舆情并更新统计）' },
            message: { type: 'string', description: '结果描述' },
            failureKind: {
              type: 'string',
              enum: ['unreachable', 'http_status_error', 'empty_content', 'write_failed', 'config_invalid'],
              description:
                '失败分类: unreachable=地址不可达(网络/DNS/SSL/超时), http_status_error=HTTP 4xx/5xx, empty_content=响应为空或非文本或提取失败, write_failed=MongoDB写入失败, config_invalid=配置校验失败',
            },
            insertedCount: {
              type: 'number',
              description: '成功写入MongoDB的舆情数量（仅成功时返回）',
            },
            failedReasons: {
              type: 'array',
              items: { type: 'string' },
              description: '失败原因明细列表（失败时返回）',
            },
            sampleTitles: {
              type: 'array',
              items: { type: 'string' },
              description: '采集到的舆情标题示例（成功时返回）',
            },
          },
        },
      ],
    },
  })
  triggerCollect(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CollectResult> {
    return this.dataSourceService.triggerCollect(id);
  }
}
