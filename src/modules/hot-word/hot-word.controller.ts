import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Query,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { HotWordService } from './hot-word.service';
import { CreateHotWordDto } from './dto/create-hot-word.dto';
import { QueryHotWordDto } from './dto/query-hot-word.dto';
import { HotWord } from './entities/hot-word.entity';
import { PaginatedResult } from '../../common/dto/pagination.dto';

@ApiTags('热词管理')
@Controller('hot-words')
export class HotWordController {
  constructor(private readonly hotWordService: HotWordService) {}

  @Post()
  @ApiOperation({ summary: '创建热词' })
  @ApiResponse({
    status: 201,
    description: '创建成功',
    type: HotWord,
  })
  create(@Body() createHotWordDto: CreateHotWordDto): Promise<HotWord> {
    return this.hotWordService.create(createHotWordDto);
  }

  @Post('batch-upsert')
  @ApiOperation({ summary: '批量新增或更新热词' })
  @ApiResponse({
    status: 201,
    description: '操作成功',
  })
  batchUpsert(@Body() items: CreateHotWordDto[]): Promise<HotWord[]> {
    return this.hotWordService.batchUpsert(items);
  }

  @Get()
  @ApiOperation({ summary: '分页查询热词列表' })
  @ApiResponse({
    status: 200,
    description: '查询成功',
  })
  findAll(
    @Query() queryDto: QueryHotWordDto,
  ): Promise<PaginatedResult<HotWord>> {
    return this.hotWordService.findAll(queryDto);
  }

  @Get('ranking')
  @ApiOperation({ summary: '热词榜单' })
  @ApiResponse({
    status: 200,
    description: '查询成功',
  })
  getRanking(
    @Query('statDate') statDate: string,
    @Query('regionCode') regionCode?: string,
    @Query('topN', ParseIntPipe) topN: number = 50,
  ): Promise<HotWord[]> {
    return this.hotWordService.findHotWords(statDate, regionCode, topN);
  }

  @Get('trend')
  @ApiOperation({ summary: '趋势对比(计算前一天趋势)' })
  @ApiResponse({
    status: 200,
    description: '计算成功',
  })
  calcTrend(
    @Query('statDate') statDate: string,
    @Query('regionCode') regionCode?: string,
  ): Promise<void> {
    return this.hotWordService.calcTrend(statDate, regionCode);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取热词详情' })
  @ApiParam({ name: 'id', description: '热词ID' })
  @ApiResponse({
    status: 200,
    description: '查询成功',
    type: HotWord,
  })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<HotWord> {
    return this.hotWordService.findOne(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '删除热词' })
  @ApiParam({ name: 'id', description: '热词ID' })
  @ApiResponse({
    status: 204,
    description: '删除成功',
  })
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.hotWordService.remove(id);
  }
}
