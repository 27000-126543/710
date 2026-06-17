import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DisposalPlanService } from './disposal-plan.service';
import { DisposalPlanController } from './disposal-plan.controller';
import { DisposalPlan } from './entities/disposal-plan.entity';

@Module({
  imports: [TypeOrmModule.forFeature([DisposalPlan])],
  controllers: [DisposalPlanController],
  providers: [DisposalPlanService],
  exports: [DisposalPlanService],
})
export class DisposalPlanModule {}
