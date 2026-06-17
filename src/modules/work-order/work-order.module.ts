import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkOrderService } from './work-order.service';
import { WorkOrderController } from './work-order.controller';
import { WorkOrder } from './entities/work-order.entity';
import { WorkOrderLog } from './entities/work-order-log.entity';

@Module({
  imports: [TypeOrmModule.forFeature([WorkOrder, WorkOrderLog])],
  controllers: [WorkOrderController],
  providers: [WorkOrderService],
  exports: [WorkOrderService],
})
export class WorkOrderModule {}
