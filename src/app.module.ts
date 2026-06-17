import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { MongooseModule } from '@nestjs/mongoose';
import typeormConfig from './config/typeorm.config';
import mongodbConfig from './config/mongodb.config';

import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { RoleModule } from './modules/role/role.module';
import { DepartmentModule } from './modules/department/department.module';
import { DataSourceModule } from './modules/data-source/data-source.module';
import { TopicModule } from './modules/topic/topic.module';
import { OpinionModule } from './modules/opinion/opinion.module';
import { SemanticModule } from './modules/semantic/semantic.module';
import { WarningModule } from './modules/warning/warning.module';
import { WorkOrderModule } from './modules/work-order/work-order.module';
import { NotificationModule } from './modules/notification/notification.module';
import { HotWordModule } from './modules/hot-word/hot-word.module';
import { TrendModule } from './modules/trend/trend.module';
import { DailyReportModule } from './modules/daily-report/daily-report.module';
import { DisposalPlanModule } from './modules/disposal-plan/disposal-plan.module';
import { WebsocketModule } from './websocket/websocket.module';
import { SchedulerModule } from './scheduler/scheduler.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [typeormConfig, mongodbConfig],
    }),
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT, 10) || 3306,
      username: process.env.DB_USERNAME || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_DATABASE || 'public_opinion_monitor',
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: process.env.NODE_ENV !== 'production',
      logging: process.env.NODE_ENV === 'development',
      timezone: '+08:00',
      charset: 'utf8mb4_unicode_ci',
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        uri:
          configService.get<string>('mongodb.uri') ||
          'mongodb://localhost:27017/public_opinion',
      }),
      inject: [ConfigService],
    }),
    ScheduleModule.forRoot(),

    AuthModule,
    UserModule,
    RoleModule,
    DepartmentModule,
    DataSourceModule,
    TopicModule,
    OpinionModule,
    SemanticModule,
    WarningModule,
    WorkOrderModule,
    NotificationModule,
    HotWordModule,
    TrendModule,
    DailyReportModule,
    DisposalPlanModule,
    WebsocketModule,
    SchedulerModule,
  ],
})
export class AppModule {}
