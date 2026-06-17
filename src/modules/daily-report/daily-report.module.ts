import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DailyReportService } from './daily-report.service';
import { DailyReportController } from './daily-report.controller';
import { DailyReport } from './entities/daily-report.entity';
import { HotWordModule } from '../hot-word/hot-word.module';
import { TrendModule } from '../trend/trend.module';
import { Warning } from '../warning/entities/warning.entity';
import { WorkOrder } from '../work-order/entities/work-order.entity';
import { Topic } from '../topic/entities/topic.entity';
import { DataSource } from '../data-source/entities/data-source.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([DailyReport, Warning, WorkOrder, Topic, DataSource]),
    HotWordModule,
    TrendModule,
  ],
  controllers: [DailyReportController],
  providers: [DailyReportService],
  exports: [DailyReportService],
})
export class DailyReportModule {}
