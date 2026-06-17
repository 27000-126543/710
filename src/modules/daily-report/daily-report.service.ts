import { Injectable, NotFoundException, Logger, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, Brackets } from 'typeorm';
import { DailyReport } from './entities/daily-report.entity';
import { Warning } from '../warning/entities/warning.entity';
import { WorkOrder } from '../work-order/entities/work-order.entity';
import { Topic } from '../topic/entities/topic.entity';
import { DataSource } from '../data-source/entities/data-source.entity';
import { QueryDailyReportDto } from './dto/query-daily-report.dto';
import { GenerateReportDto } from './dto/generate-report.dto';
import {
  PaginatedResult,
  createPaginatedResult,
} from '../../common/dto/pagination.dto';
import * as ExcelJS from 'exceljs';
import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { HotWordService } from '../hot-word/hot-word.service';
import { TrendService } from '../trend/trend.service';

const RISK_LEVEL_MAP: Record<number, string> = {
  1: '蓝色(一般)',
  2: '黄色(较重)',
  3: '橙色(严重)',
  4: '红色(特别严重)',
};

@Injectable()
export class DailyReportService {
  private readonly logger = new Logger(DailyReportService.name);

  constructor(
    @InjectRepository(DailyReport)
    private readonly dailyReportRepository: Repository<DailyReport>,
    @InjectRepository(Warning)
    private readonly warningRepository: Repository<Warning>,
    @InjectRepository(WorkOrder)
    private readonly workOrderRepository: Repository<WorkOrder>,
    @InjectRepository(Topic)
    private readonly topicRepository: Repository<Topic>,
    @InjectRepository(DataSource)
    private readonly dataSourceRepository: Repository<DataSource>,
    private readonly hotWordService: HotWordService,
    private readonly trendService: TrendService,
  ) {}

  generateReportNo(reportDate: string, regionCode?: string): string {
    const dateStr = reportDate.replace(/-/g, '');
    const region = regionCode || 'ALL';
    const suffix = uuidv4().substring(0, 8).toUpperCase();
    return `DR-${dateStr}-${region}-${suffix}`;
  }

  private parseDateRange(reportDate: string): { start: Date; end: Date } {
    const start = new Date(`${reportDate}T00:00:00`);
    const end = new Date(`${reportDate}T23:59:59`);
    return { start, end };
  }

  private async getDateRegionScope(
    reportDate: string,
    regionCode?: string,
  ): Promise<{
    start: Date;
    end: Date;
    regionFilter: { regionCode?: string };
  }> {
    const { start, end } = this.parseDateRange(reportDate);
    const regionFilter: { regionCode?: string } = {};
    if (regionCode) {
      regionFilter.regionCode = regionCode;
    }
    return { start, end, regionFilter };
  }

  private async collectWarningStats(
    start: Date,
    end: Date,
    regionCode?: string,
  ): Promise<{
    total: number;
    levelDistribution: Record<string, number>;
    categoryDistribution: Record<string, number>;
  }> {
    const baseQb = this.warningRepository
      .createQueryBuilder('w')
      .where('w.warningTime >= :start', { start })
      .andWhere('w.warningTime <= :end', { end });

    if (regionCode) {
      baseQb.andWhere('w.regionCode = :regionCode', { regionCode });
    }

    const params = { start, end, regionCode };
    const total = await baseQb.getCount();

    const levelRows = await this.warningRepository
      .createQueryBuilder('w')
      .select('w.riskLevel', 'level')
      .addSelect('COUNT(*)', 'count')
      .where('w.warningTime >= :start', { start })
      .andWhere('w.warningTime <= :end', { end })
      .andWhere(new Brackets((qb) => {
        if (regionCode) qb.andWhere('w.regionCode = :regionCode', { regionCode });
      }))
      .groupBy('w.riskLevel')
      .setParameters(params)
      .getRawMany();

    const levelDistribution: Record<string, number> = {};
    levelRows.forEach((r) => {
      const label = RISK_LEVEL_MAP[Number(r.level)] || `等级${r.level}`;
      levelDistribution[label] = Number(r.count);
    });

    const warningTopicRows: { topicId: number | null }[] = await baseQb
      .select('w.topicId', 'topicId')
      .getRawMany();

    const rawTopicIds = warningTopicRows
      .map((r) => (r.topicId !== null && r.topicId !== undefined ? Number(r.topicId) : null))
      .filter((v): v is number => v !== null && !Number.isNaN(v) && v > 0);

    const categoryDistribution: Record<string, number> = {};

    if (rawTopicIds.length > 0) {
      const uniqueIds = Array.from(new Set(rawTopicIds));
      const topicCatMap: Record<number, string> = {};
      const topicRows = await this.topicRepository
        .createQueryBuilder('t')
        .select('t.id', 'id')
        .addSelect('t.category', 'category')
        .where('t.id IN (:...ids)', { ids: uniqueIds })
        .getRawMany();
      topicRows.forEach((r) => {
        topicCatMap[Number(r.id)] = (r.category && String(r.category).trim()) || '未分类';
      });

      for (const tid of rawTopicIds) {
        const cat = topicCatMap[tid] || '未分类';
        categoryDistribution[cat] = (categoryDistribution[cat] || 0) + 1;
      }
    }

    const unassignedCount = warningTopicRows.length - rawTopicIds.length;
    if (unassignedCount > 0) {
      categoryDistribution['未分类(无话题)'] =
        (categoryDistribution['未分类(无话题)'] || 0) + unassignedCount;
    }

    return { total, levelDistribution, categoryDistribution };
  }

  private async collectWorkOrderStats(
    start: Date,
    end: Date,
    regionCode?: string,
  ): Promise<{
    total: number;
    timelyDisposed: number;
    timelyRate: string;
  }> {
    const qb = this.workOrderRepository
      .createQueryBuilder('wo')
      .where('wo.createdAt >= :start', { start })
      .andWhere('wo.createdAt <= :end', { end });

    if (regionCode) {
      qb.andWhere('wo.regionCode = :regionCode', { regionCode });
    }

    const total = await qb.getCount();

    const timelyQb = this.workOrderRepository
      .createQueryBuilder('wo')
      .where('wo.createdAt >= :start', { start })
      .andWhere('wo.createdAt <= :end', { end })
      .andWhere('wo.status = 3')
      .andWhere('wo.isOverdue = 0');

    if (regionCode) {
      timelyQb.andWhere('wo.regionCode = :regionCode', { regionCode });
    }

    const timelyDisposed = await timelyQb.getCount();
    const timelyRate = total > 0 ? ((timelyDisposed / total) * 100).toFixed(2) : '0.00';

    return { total, timelyDisposed, timelyRate };
  }

  private async collectHotTopics(
    start: Date,
    end: Date,
    regionCode?: string,
  ): Promise<any[]> {
    const qb = this.topicRepository
      .createQueryBuilder('t')
      .orderBy('t.hotScore', 'DESC')
      .limit(10);

    if (regionCode) {
      qb.andWhere('t.regionCode = :regionCode', { regionCode });
    }

    qb.andWhere(
      new Brackets((qb) => {
        qb.where('t.lastAppearAt >= :start', { start }).orWhere(
          't.createdAt >= :start',
        );
      }),
    ).andWhere(
      new Brackets((qb) => {
        qb.where('t.lastAppearAt <= :end', { end }).orWhere(
          't.createdAt <= :end',
        );
      }),
    );

    const topics = await qb.getMany();
    return topics.map((t) => ({
      id: t.id,
      title: t.title,
      category: t.category,
      hotScore: t.hotScore,
      hotLevel: t.hotLevel,
      relatedCount: t.relatedCount,
      isStubborn: t.isStubborn,
    }));
  }

  private async collectStubbornCount(
    start: Date,
    end: Date,
    regionCode?: string,
  ): Promise<number> {
    const qb = this.topicRepository
      .createQueryBuilder('t')
      .where('t.isStubborn = 1');

    if (regionCode) {
      qb.andWhere('t.regionCode = :regionCode', { regionCode });
    }

    qb.andWhere(
      new Brackets((qb) => {
        qb.where('t.lastAppearAt >= :start', { start }).orWhere(
          't.updatedAt >= :start',
        );
      }),
    ).andWhere(
      new Brackets((qb) => {
        qb.where('t.lastAppearAt <= :end', { end }).orWhere(
          't.updatedAt <= :end',
        );
      }),
    );

    return qb.getCount();
  }

  private async collectTotalCollectCount(): Promise<number> {
    const result = await this.dataSourceRepository
      .createQueryBuilder('ds')
      .select('COALESCE(SUM(ds.collectCountToday), 0)', 'total')
      .getRawOne();
    return Number(result?.total || 0);
  }

  async generateDailyReport(generateReportDto: GenerateReportDto): Promise<DailyReport> {
    const { reportDate, regionCode } = generateReportDto;

    if (!reportDate) {
      throw new BadRequestException('报告日期必填');
    }

    const { start, end } = this.parseDateRange(reportDate);

    const [
      warningStats,
      workOrderStats,
      hotTopics,
      stubbornCount,
      totalCollectCount,
      hotWords,
      trendData,
    ] = await Promise.all([
      this.collectWarningStats(start, end, regionCode),
      this.collectWorkOrderStats(start, end, regionCode),
      this.collectHotTopics(start, end, regionCode),
      this.collectStubbornCount(start, end, regionCode),
      this.collectTotalCollectCount(),
      this.hotWordService.findHotWords(reportDate, regionCode, 20),
      this.trendService.aggregateByDay(reportDate, reportDate, regionCode),
    ]);

    const existing = await this.dailyReportRepository.findOne({
      where: { reportDate, regionCode: regionCode || null },
    });

    const summaryLines: string[] = [];
    summaryLines.push(`【${reportDate}${regionCode ? ` - ${regionCode}` : ' - 全市'}】`);
    summaryLines.push(`采集舆情 ${totalCollectCount} 条，`);
    summaryLines.push(`产生预警 ${warningStats.total} 条，`);
    summaryLines.push(`工单 ${workOrderStats.total} 单，`);
    summaryLines.push(`及时处置率 ${workOrderStats.timelyRate}%。`);
    if (stubbornCount > 0) {
      summaryLines.push(`顽固问题 ${stubbornCount} 个，建议重点关注。`);
    }

    const reportData: Partial<DailyReport> = {
      reportNo: existing?.reportNo || this.generateReportNo(reportDate, regionCode),
      reportDate,
      regionCode: regionCode || null,
      regionName: regionCode ? `区域${regionCode}` : '全市',
      totalCollectCount,
      totalWarningCount: warningStats.total,
      warningLevelDistribution: warningStats.levelDistribution,
      warningCategoryDistribution: warningStats.categoryDistribution,
      totalWorkOrderCount: workOrderStats.total,
      timelyDisposedCount: workOrderStats.timelyDisposed,
      timelyRate: workOrderStats.timelyRate,
      hotTopics: { list: hotTopics },
      hotWords: { list: hotWords },
      trendData: { daily: trendData },
      stubbornProblemCount: stubbornCount,
      summary: summaryLines.join(''),
      generatedBy: 'system',
      generatedAt: new Date(),
      status: 1,
    };

    if (existing) {
      Object.assign(existing, reportData);
      const saved = await this.dailyReportRepository.save(existing);
      this.logger.log(`日报已更新: ${saved.reportNo}`);
      return saved;
    }

    const report = this.dailyReportRepository.create(reportData);
    const saved = await this.dailyReportRepository.save(report);
    this.logger.log(`日报已生成: ${saved.reportNo}`);
    return saved;
  }

  async findAll(queryDto: QueryDailyReportDto): Promise<PaginatedResult<DailyReport>> {
    const { page, pageSize, startDate, endDate, regionCode, status } = queryDto;
    const skip = queryDto.skip;
    const take = queryDto.take;

    const queryBuilder = this.dailyReportRepository
      .createQueryBuilder('report')
      .skip(skip)
      .take(take)
      .orderBy('report.reportDate', 'DESC');

    if (startDate) {
      queryBuilder.andWhere('report.reportDate >= :startDate', { startDate });
    }

    if (endDate) {
      queryBuilder.andWhere('report.reportDate <= :endDate', { endDate });
    }

    if (regionCode) {
      queryBuilder.andWhere('report.regionCode = :regionCode', { regionCode });
    }

    if (status !== undefined) {
      queryBuilder.andWhere('report.status = :status', { status });
    }

    const [list, total] = await queryBuilder.getManyAndCount();
    return createPaginatedResult(list, total, page, pageSize);
  }

  async findOne(id: number): Promise<DailyReport> {
    const report = await this.dailyReportRepository.findOne({ where: { id } });
    if (!report) {
      throw new NotFoundException(`日报 ID:${id} 不存在`);
    }
    return report;
  }

  async remove(id: number): Promise<void> {
    const report = await this.findOne(id);
    await this.dailyReportRepository.remove(report);
  }

  private buildOverviewSheet(
    workbook: ExcelJS.Workbook,
    report: DailyReport,
  ): void {
    const overviewSheet = workbook.addWorksheet('概览');
    overviewSheet.columns = [
      { header: '指标', key: 'metric', width: 30 },
      { header: '数值', key: 'value', width: 40 },
    ];
    overviewSheet.getRow(1).font = { bold: true, size: 12 };
    overviewSheet.addRows([
      { metric: '日报编号', value: report.reportNo },
      { metric: '报告日期', value: report.reportDate },
      { metric: '区域', value: report.regionName || '全市' },
      { metric: '舆情采集总数', value: report.totalCollectCount },
      { metric: '预警总数', value: report.totalWarningCount },
      { metric: '工单总数', value: report.totalWorkOrderCount },
      { metric: '及时处置数', value: report.timelyDisposedCount },
      { metric: '及时率(%)', value: report.timelyRate },
      { metric: '顽固问题数', value: report.stubbornProblemCount },
      { metric: '生成时间', value: report.generatedAt ? new Date(report.generatedAt).toLocaleString() : '' },
      { metric: '摘要', value: report.summary || '' },
    ]);
  }

  private buildWarningSheet(
    workbook: ExcelJS.Workbook,
    report: DailyReport,
  ): void {
    const warningSheet = workbook.addWorksheet('预警分布');
    warningSheet.columns = [
      { header: '风险等级', key: 'level', width: 20 },
      { header: '数量', key: 'count', width: 20 },
      { header: '占比(%)', key: 'ratio', width: 15 },
    ];
    warningSheet.getRow(1).font = { bold: true, size: 12 };
    const levelDist = report.warningLevelDistribution || {};
    const total = Object.values(levelDist).reduce((a, b) => Number(a) + Number(b), 0) as number;
    Object.entries(levelDist).forEach(([level, count]) => {
      const ratio = total > 0 ? ((Number(count) / total) * 100).toFixed(2) : '0.00';
      warningSheet.addRow({ level, count: Number(count), ratio });
    });
    warningSheet.addRow({ level: '合计', count: report.totalWarningCount, ratio: '100.00' });

    const categorySheet = workbook.addWorksheet('预警分类');
    categorySheet.columns = [
      { header: '话题分类', key: 'category', width: 25 },
      { header: '数量', key: 'count', width: 20 },
    ];
    categorySheet.getRow(1).font = { bold: true, size: 12 };
    const catDist = report.warningCategoryDistribution || {};
    Object.entries(catDist).forEach(([category, count]) => {
      categorySheet.addRow({ category, count: Number(count) });
    });
  }

  private buildWorkOrderSheet(
    workbook: ExcelJS.Workbook,
    report: DailyReport,
  ): void {
    const workorderSheet = workbook.addWorksheet('工单统计');
    workorderSheet.columns = [
      { header: '指标', key: 'metric', width: 30 },
      { header: '数值', key: 'value', width: 30 },
    ];
    workorderSheet.getRow(1).font = { bold: true, size: 12 };
    workorderSheet.addRows([
      { metric: '工单总数', value: report.totalWorkOrderCount },
      { metric: '及时处置数', value: report.timelyDisposedCount },
      { metric: '及时率(%)', value: report.timelyRate },
      { metric: '超时处置数', value: Math.max(0, report.totalWorkOrderCount - report.timelyDisposedCount) },
    ]);
  }

  private buildHotTopicSheet(
    workbook: ExcelJS.Workbook,
    report: DailyReport,
  ): void {
    const sheet = workbook.addWorksheet('热门话题');
    sheet.columns = [
      { header: '排名', key: 'rank', width: 8 },
      { header: '话题标题', key: 'title', width: 50 },
      { header: '分类', key: 'category', width: 15 },
      { header: '热度值', key: 'hotScore', width: 12 },
      { header: '关联数', key: 'relatedCount', width: 12 },
      { header: '是否顽固', key: 'isStubborn', width: 12 },
    ];
    sheet.getRow(1).font = { bold: true, size: 12 };
    const topics = (report.hotTopics?.list as any[]) || [];
    topics.forEach((t, idx) => {
      sheet.addRow({
        rank: idx + 1,
        title: t.title,
        category: t.category || '未分类',
        hotScore: t.hotScore,
        relatedCount: t.relatedCount,
        isStubborn: t.isStubborn ? '是' : '否',
      });
    });
  }

  private buildHotWordSheet(
    workbook: ExcelJS.Workbook,
    report: DailyReport,
  ): void {
    const sheet = workbook.addWorksheet('热词榜');
    sheet.columns = [
      { header: '排名', key: 'rank', width: 8 },
      { header: '热词', key: 'word', width: 30 },
      { header: '频次', key: 'count', width: 12 },
      { header: '情感', key: 'sentiment', width: 10 },
      { header: '趋势', key: 'trend', width: 10 },
    ];
    sheet.getRow(1).font = { bold: true, size: 12 };
    const hotWords = (report.hotWords?.list as any[]) || [];
    hotWords.forEach((hw, idx) => {
      const sentimentLabel = hw.sentiment === 1 ? '正面' : hw.sentiment === -1 ? '负面' : '中性';
      const trendLabel = hw.trend === 1 ? '上升' : hw.trend === -1 ? '下降' : '平稳';
      sheet.addRow({
        rank: idx + 1,
        word: hw.word,
        count: hw.count,
        sentiment: sentimentLabel,
        trend: trendLabel,
      });
    });
  }

  private buildTrendSheet(
    workbook: ExcelJS.Workbook,
    report: DailyReport,
  ): void {
    const sheet = workbook.addWorksheet('趋势数据');
    sheet.columns = [
      { header: '日期', key: 'statDate', width: 15 },
      { header: '舆情总数', key: 'totalCount', width: 15 },
      { header: '正面', key: 'positiveCount', width: 15 },
      { header: '中性', key: 'neutralCount', width: 15 },
      { header: '负面', key: 'negativeCount', width: 15 },
      { header: '预警数', key: 'warningCount', width: 15 },
      { header: '平均热度', key: 'avgHotScore', width: 15 },
    ];
    sheet.getRow(1).font = { bold: true, size: 12 };
    const trendList = (report.trendData?.daily as any[]) || [];
    trendList.forEach((t) => {
      sheet.addRow({
        statDate: t.statDate,
        totalCount: t.totalCount || 0,
        positiveCount: t.positiveCount || 0,
        neutralCount: t.neutralCount || 0,
        negativeCount: t.negativeCount || 0,
        warningCount: t.warningCount || 0,
        avgHotScore: t.avgHotScore || 0,
      });
    });
  }

  private async writeWorkbookToResponse(
    workbook: ExcelJS.Workbook,
    res: Response,
    fileName: string,
  ): Promise<void> {
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${encodeURIComponent(fileName)}"`,
    );
    await workbook.xlsx.write(res);
    res.end();
  }

  async exportToExcel(id: number, res: Response): Promise<void> {
    const report = await this.findOne(id);
    const workbook = new ExcelJS.Workbook();
    workbook.creator = '舆情监测系统';
    workbook.created = new Date();

    this.buildOverviewSheet(workbook, report);
    this.buildWarningSheet(workbook, report);
    this.buildWorkOrderSheet(workbook, report);
    this.buildHotTopicSheet(workbook, report);
    this.buildHotWordSheet(workbook, report);
    this.buildTrendSheet(workbook, report);

    const fileName = `日报_${report.reportDate}_${report.regionName || '全市'}.xlsx`;
    await this.writeWorkbookToResponse(workbook, res, fileName);
  }

  async exportByDateRange(
    startDate: string,
    endDate: string,
    regionCode: string | undefined,
    res: Response,
  ): Promise<void> {
    if (!startDate || !endDate) {
      throw new BadRequestException('startDate 和 endDate 必填');
    }

    const qb = this.dailyReportRepository
      .createQueryBuilder('report')
      .where('report.reportDate >= :startDate', { startDate })
      .andWhere('report.reportDate <= :endDate', { endDate })
      .andWhere('report.status = 1');

    if (regionCode) {
      qb.andWhere(
        new Brackets((b) => {
          b.andWhere('report.regionCode = :regionCode', { regionCode });
        }),
      );
      qb.setParameter('regionCode', regionCode);
    }

    qb.addOrderBy('report.reportDate', 'ASC')
      .addOrderBy('(CASE WHEN report.regionCode IS NULL THEN 0 ELSE 1 END)', 'ASC')
      .addOrderBy('report.regionCode', 'ASC');

    const reports = await qb.getMany();

    const workbook = new ExcelJS.Workbook();
    workbook.creator = '舆情监测系统';
    workbook.created = new Date();

    const summarySheet = workbook.addWorksheet('核心指标汇总');
    summarySheet.columns = [
      { header: '报告日期', key: 'reportDate', width: 15 },
      { header: '区域', key: 'regionName', width: 15 },
      { header: '采集总数', key: 'totalCollectCount', width: 12 },
      { header: '预警总数', key: 'totalWarningCount', width: 12 },
      { header: '工单总数', key: 'totalWorkOrderCount', width: 12 },
      { header: '及时处置数', key: 'timelyDisposedCount', width: 12 },
      { header: '及时率(%)', key: 'timelyRate', width: 12 },
      { header: '顽固问题数', key: 'stubbornProblemCount', width: 14 },
      { header: '摘要', key: 'summary', width: 60 },
    ];
    summarySheet.getRow(1).font = { bold: true, size: 12 };

    reports.forEach((r) => {
      summarySheet.addRow({
        reportDate: r.reportDate,
        regionName: r.regionName || '全市',
        totalCollectCount: r.totalCollectCount ?? 0,
        totalWarningCount: r.totalWarningCount ?? 0,
        totalWorkOrderCount: r.totalWorkOrderCount ?? 0,
        timelyDisposedCount: r.timelyDisposedCount ?? 0,
        timelyRate: r.timelyRate ?? '0.00',
        stubbornProblemCount: r.stubbornProblemCount ?? 0,
        summary: r.summary || '',
      });
    });

    const warnSheet = workbook.addWorksheet('预警等级分布');
    warnSheet.columns = [
      { header: '报告日期', key: 'reportDate', width: 15 },
      { header: '区域', key: 'regionName', width: 15 },
      { header: '蓝色(一般)', key: 'blue', width: 14 },
      { header: '黄色(较重)', key: 'yellow', width: 14 },
      { header: '橙色(严重)', key: 'orange', width: 14 },
      { header: '红色(特别严重)', key: 'red', width: 16 },
      { header: '预警合计', key: 'total', width: 12 },
    ];
    warnSheet.getRow(1).font = { bold: true, size: 12 };
    reports.forEach((r) => {
      const dist = (r.warningLevelDistribution || {}) as Record<string, number>;
      const blue = Number(dist['蓝色(一般)'] || 0);
      const yellow = Number(dist['黄色(较重)'] || 0);
      const orange = Number(dist['橙色(严重)'] || 0);
      const red = Number(dist['红色(特别严重)'] || 0);
      warnSheet.addRow({
        reportDate: r.reportDate,
        regionName: r.regionName || '全市',
        blue,
        yellow,
        orange,
        red,
        total: blue + yellow + orange + red,
      });
    });

    const catSheet = workbook.addWorksheet('预警分类分布');
    const allCategories = new Set<string>();
    reports.forEach((r) => {
      const dist = (r.warningCategoryDistribution || {}) as Record<string, number>;
      Object.keys(dist).forEach((k) => allCategories.add(k));
    });
    const catCols: ExcelJS.Column[] = [
      { header: '报告日期', key: 'reportDate', width: 15 },
      { header: '区域', key: 'regionName', width: 15 },
    ];
    const catList = Array.from(allCategories).sort();
    catList.forEach((c) => {
      catCols.push({ header: c, key: `cat_${c}`, width: 16 });
    });
    catCols.push({ header: '分类合计', key: 'total', width: 12 });
    catSheet.columns = catCols;
    catSheet.getRow(1).font = { bold: true, size: 12 };
    reports.forEach((r) => {
      const dist = (r.warningCategoryDistribution || {}) as Record<string, number>;
      const row: Record<string, any> = {
        reportDate: r.reportDate,
        regionName: r.regionName || '全市',
      };
      let catTotal = 0;
      catList.forEach((c) => {
        const v = Number(dist[c] || 0);
        row[`cat_${c}`] = v;
        catTotal += v;
      });
      row.total = catTotal;
      catSheet.addRow(row);
    });

    const woSheet = workbook.addWorksheet('工单及时率');
    woSheet.columns = [
      { header: '报告日期', key: 'reportDate', width: 15 },
      { header: '区域', key: 'regionName', width: 15 },
      { header: '工单总数', key: 'totalWorkOrderCount', width: 12 },
      { header: '及时处置数', key: 'timelyDisposedCount', width: 12 },
      { header: '超时处置数', key: 'overdueCount', width: 12 },
      { header: '及时率(%)', key: 'timelyRate', width: 12 },
    ];
    woSheet.getRow(1).font = { bold: true, size: 12 };
    reports.forEach((r) => {
      const totalWo = Number(r.totalWorkOrderCount || 0);
      const timely = Number(r.timelyDisposedCount || 0);
      woSheet.addRow({
        reportDate: r.reportDate,
        regionName: r.regionName || '全市',
        totalWorkOrderCount: totalWo,
        timelyDisposedCount: timely,
        overdueCount: Math.max(0, totalWo - timely),
        timelyRate: r.timelyRate ?? '0.00',
      });
    });

    const trendSheet = workbook.addWorksheet('热度趋势');
    trendSheet.columns = [
      { header: '报告日期', key: 'reportDate', width: 15 },
      { header: '区域', key: 'regionName', width: 15 },
      { header: '舆情总数', key: 'totalCount', width: 15 },
      { header: '正面', key: 'positiveCount', width: 15 },
      { header: '中性', key: 'neutralCount', width: 15 },
      { header: '负面', key: 'negativeCount', width: 15 },
      { header: '预警数', key: 'warningCount', width: 15 },
      { header: '平均热度', key: 'avgHotScore', width: 15 },
    ];
    trendSheet.getRow(1).font = { bold: true, size: 12 };
    reports.forEach((r) => {
      const trends = ((r.trendData as any)?.daily as any[]) || [];
      if (trends.length === 0) {
        trendSheet.addRow({
          reportDate: r.reportDate,
          regionName: r.regionName || '全市',
          totalCount: r.totalCollectCount ?? 0,
          positiveCount: 0,
          neutralCount: 0,
          negativeCount: 0,
          warningCount: r.totalWarningCount ?? 0,
          avgHotScore: 0,
        });
      } else {
        trends.forEach((t) => {
          trendSheet.addRow({
            reportDate: r.reportDate,
            regionName: r.regionName || '全市',
            totalCount: t.totalCount ?? 0,
            positiveCount: t.positiveCount ?? 0,
            neutralCount: t.neutralCount ?? 0,
            negativeCount: t.negativeCount ?? 0,
            warningCount: t.warningCount ?? 0,
            avgHotScore: t.avgHotScore ?? 0,
          });
        });
      }
    });

    const fileNameRegion = regionCode ? `_${regionCode}` : '';
    const fileName = `舆情日报汇总${fileNameRegion}_${startDate}_至_${endDate}.xlsx`;
    await this.writeWorkbookToResponse(workbook, res, fileName);
  }
}
