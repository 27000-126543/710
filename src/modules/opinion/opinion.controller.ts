import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { OpinionService } from './opinion.service';
import { CreateOpinionDto } from './dto/create-opinion.dto';
import { QueryOpinionDto } from './dto/query-opinion.dto';
import { Opinion } from '../../database/mongodb/opinion.schema';
import { PaginatedResult } from '../../common/dto/pagination.dto';

@ApiTags('舆情管理')
@Controller('opinions')
export class OpinionController {
  constructor(private readonly opinionService: OpinionService) {}

  @Post()
  @ApiOperation({ summary: '创建舆情' })
  @ApiResponse({
    status: 201,
    description: '创建成功',
    type: Object,
  })
  create(@Body() createOpinionDto: CreateOpinionDto): Promise<Opinion> {
    return this.opinionService.create(createOpinionDto);
  }

  @Post('batch-create')
  @ApiOperation({ summary: '批量创建舆情' })
  @ApiResponse({
    status: 201,
    description: '批量创建成功',
  })
  batchCreate(@Body() createOpinionDtos: CreateOpinionDto[]): Promise<{ insertedCount: number; items: Opinion[] }> {
    return this.opinionService.batchCreate(createOpinionDtos);
  }

  @Get()
  @ApiOperation({ summary: '分页查询舆情列表' })
  @ApiResponse({
    status: 200,
    description: '查询成功',
  })
  findAll(@Query() queryDto: QueryOpinionDto): Promise<PaginatedResult<Opinion>> {
    return this.opinionService.findAll(queryDto);
  }

  @Get('count')
  @ApiOperation({ summary: '按条件统计舆情数量' })
  @ApiResponse({
    status: 200,
    description: '统计成功',
  })
  countByCondition(@Query() queryDto: QueryOpinionDto): Promise<{ count: number; bySourceType: Record<string, number>; byRegion: Record<string, number> }> {
    return this.opinionService.countByCondition(queryDto);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取舆情详情' })
  @ApiParam({ name: 'id', description: '舆情ID' })
  @ApiResponse({
    status: 200,
    description: '查询成功',
    type: Object,
  })
  findOne(@Param('id') id: string): Promise<Opinion> {
    return this.opinionService.findOne(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '删除舆情' })
  @ApiParam({ name: 'id', description: '舆情ID' })
  @ApiResponse({
    status: 204,
    description: '删除成功',
  })
  remove(@Param('id') id: string): Promise<void> {
    return this.opinionService.remove(id);
  }
}
