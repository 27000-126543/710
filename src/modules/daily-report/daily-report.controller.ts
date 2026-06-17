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
  Res,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { DailyReportService } from './daily-report.service';
import { QueryDailyReportDto } from './dto/query-daily-report.dto';
import { GenerateReportDto } from './dto/generate-report.dto';
import { DailyReport } from './entities/daily-report.entity';
import { PaginatedResult } from '../../common/dto/pagination.dto';
import { Response } from 'express';

@ApiTags('日报管理')
@Controller('daily-reports')
export class DailyReportController {
  constructor(private readonly dailyReportService: DailyReportService) {}

  @Post('generate')
  @ApiOperation({ summary: '生成日报（按日期+区域聚合真实数据，已存在则更新覆盖）' })
  @ApiResponse({
    status: 201,
    description: '生成成功，返回包含真实统计数据的日报',
    type: DailyReport,
  })
  generate(@Body() generateReportDto: GenerateReportDto): Promise<DailyReport> {
    return this.dailyReportService.generateDailyReport(generateReportDto);
  }

  @Get()
  @ApiOperation({ summary: '分页查询日报列表' })
  findAll(
    @Query() queryDto: QueryDailyReportDto,
  ): Promise<PaginatedResult<DailyReport>> {
    return this.dailyReportService.findAll(queryDto);
  }

  @Get('export')
  @ApiOperation({ summary: '按时间范围导出日报Excel（浏览器直接下载）' })
  @ApiQuery({ name: 'startDate', required: true, description: '开始日期 YYYY-MM-DD' })
  @ApiQuery({ name: 'endDate', required: true, description: '结束日期 YYYY-MM-DD' })
  @ApiQuery({ name: 'regionCode', required: false, description: '区域编码' })
  async exportByDateRange(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Query('regionCode') regionCode?: string,
    @Res() res?: Response,
  ): Promise<void> {
    await this.dailyReportService.exportByDateRange(startDate, endDate, regionCode, res);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取日报详情（含各项真实统计数据）' })
  @ApiParam({ name: 'id', description: '日报ID' })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<DailyReport> {
    return this.dailyReportService.findOne(id);
  }

  @Get(':id/export')
  @ApiOperation({ summary: '导出单份日报为Excel（浏览器直接下载）' })
  @ApiParam({ name: 'id', description: '日报ID' })
  async exportToExcel(
    @Param('id', ParseIntPipe) id: number,
    @Res() res: Response,
  ): Promise<void> {
    await this.dailyReportService.exportToExcel(id, res);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '删除日报' })
  @ApiParam({ name: 'id', description: '日报ID' })
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.dailyReportService.remove(id);
  }
}
