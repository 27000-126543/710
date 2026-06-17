import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TrendService } from './trend.service';
import { TrendController } from './trend.controller';
import { OpinionTrend } from './entities/opinion-trend.entity';

@Module({
  imports: [TypeOrmModule.forFeature([OpinionTrend])],
  controllers: [TrendController],
  providers: [TrendService],
  exports: [TrendService],
})
export class TrendModule {}
