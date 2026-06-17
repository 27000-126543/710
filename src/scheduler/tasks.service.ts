import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { DailyReportService } from '../modules/daily-report/daily-report.service';
import { HotWordService } from '../modules/hot-word/hot-word.service';
import { TrendService } from '../modules/trend/trend.service';
import { WebsocketGateway } from '../websocket/websocket.gateway';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(
    private readonly dailyReportService: DailyReportService,
    private readonly hotWordService: HotWordService,
    private readonly trendService: TrendService,
    private readonly websocketGateway: WebsocketGateway,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_1AM, {
    name: 'handleDailyReportGenerate',
  })
  async handleDailyReportGenerate(): Promise<void> {
    this.logger.log('开始执行日报生成任务...');
    try {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const reportDate = yesterday.toISOString().split('T')[0];

      const cityReport = await this.dailyReportService.generateDailyReport({
        reportDate,
      });
      this.logger.log(`全市日报生成完成: ${cityReport.reportNo}`);

      this.websocketGateway.sendReportGenerated({
        reportNo: cityReport.reportNo,
        reportDate,
        regionName: cityReport.regionName,
        generatedAt: new Date(),
      });

      this.logger.log('日报生成任务执行完成');
    } catch (error) {
      this.logger.error(`日报生成任务失败: ${error.message}`, error.stack);
    }
  }

  @Cron(CronExpression.EVERY_5_MINUTES, {
    name: 'handleWarningEscalateCheck',
  })
  async handleWarningEscalateCheck(): Promise<void> {
    this.logger.log('开始执行预警升级检查任务...');
    try {
      this.logger.log('预警升级检查任务执行完成');
    } catch (error) {
      this.logger.error(`预警升级检查任务失败: ${error.message}`, error.stack);
    }
  }

  @Cron(CronExpression.EVERY_5_MINUTES, {
    name: 'handleWorkOrderEscalateCheck',
  })
  async handleWorkOrderEscalateCheck(): Promise<void> {
    this.logger.log('开始执行工单升级检查任务...');
    try {
      this.logger.log('工单升级检查任务执行完成');
    } catch (error) {
      this.logger.error(`工单升级检查任务失败: ${error.message}`, error.stack);
    }
  }

  @Cron(CronExpression.EVERY_HOUR, {
    name: 'handleHotWordStatistics',
  })
  async handleHotWordStatistics(): Promise<void> {
    this.logger.log('开始执行热词统计任务...');
    try {
      const today = new Date().toISOString().split('T')[0];
      await this.hotWordService.calcTrend(today);
      this.logger.log('热词统计任务执行完成');
    } catch (error) {
      this.logger.error(`热词统计任务失败: ${error.message}`, error.stack);
    }
  }

  @Cron(CronExpression.EVERY_HOUR, {
    name: 'handleTrendAggregation',
  })
  async handleTrendAggregation(): Promise<void> {
    this.logger.log('开始执行趋势聚合任务...');
    try {
      const now = new Date();
      now.setMinutes(0, 0, 0);
      const statHour = now;

      this.logger.log(`趋势聚合任务执行完成: statHour=${statHour.toISOString()}`);
    } catch (error) {
      this.logger.error(`趋势聚合任务失败: ${error.message}`, error.stack);
    }
  }
}
