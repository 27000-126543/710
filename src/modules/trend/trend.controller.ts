import {
  Controller,
  Get,
  Query,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { TrendService } from './trend.service';
import { QueryTrendDto } from './dto/query-trend.dto';
import { OpinionTrend } from './entities/opinion-trend.entity';
import { PaginatedResult } from '../../common/dto/pagination.dto';

@ApiTags('舆情趋势')
@Controller('trends')
export class TrendController {
  constructor(private readonly trendService: TrendService) {}

  @Get()
  @ApiOperation({ summary: '分页查询趋势记录' })
  @ApiResponse({
    status: 200,
    description: '查询成功',
  })
  findAll(
    @Query() queryDto: QueryTrendDto,
  ): Promise<PaginatedResult<OpinionTrend>> {
    return this.trendService.findAll(queryDto);
  }

  @Get('hourly')
  @ApiOperation({ summary: '小时级趋势数据' })
  @ApiResponse({
    status: 200,
    description: '查询成功',
  })
  getHourlyTrend(
    @Query('startTime') startTime: string,
    @Query('endTime') endTime: string,
    @Query('regionCode') regionCode?: string,
    @Query('category') category?: string,
  ): Promise<OpinionTrend[]> {
    return this.trendService.getTrendData(startTime, endTime, regionCode, category);
  }

  @Get('daily')
  @ApiOperation({ summary: '日级聚合趋势数据' })
  @ApiResponse({
    status: 200,
    description: '查询成功',
  })
  getDailyTrend(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Query('regionCode') regionCode?: string,
  ): Promise<any[]> {
    return this.trendService.aggregateByDay(startDate, endDate, regionCode);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取趋势详情' })
  @ApiParam({ name: 'id', description: '趋势ID' })
  @ApiResponse({
    status: 200,
    description: '查询成功',
    type: OpinionTrend,
  })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<OpinionTrend> {
    return this.trendService.findOne(id);
  }
}
