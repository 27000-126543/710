import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { TasksService } from './tasks.service';
import { DailyReportModule } from '../modules/daily-report/daily-report.module';
import { HotWordModule } from '../modules/hot-word/hot-word.module';
import { TrendModule } from '../modules/trend/trend.module';
import { WebsocketModule } from '../websocket/websocket.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    DailyReportModule,
    HotWordModule,
    TrendModule,
    WebsocketModule,
  ],
  providers: [TasksService],
  exports: [TasksService],
})
export class SchedulerModule {}
