import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { WorkOrderService } from './work-order.service';
import { CreateWorkOrderDto } from './dto/create-work-order.dto';
import { UpdateWorkOrderDto } from './dto/update-work-order.dto';
import { QueryWorkOrderDto } from './dto/query-work-order.dto';
import { AcceptWorkOrderDto } from './dto/accept-work-order.dto';
import { FeedbackWorkOrderDto } from './dto/feedback-work-order.dto';
import { TransferWorkOrderDto } from './dto/transfer-work-order.dto';
import { CompleteWorkOrderDto } from './dto/complete-work-order.dto';
import { EvaluateWorkOrderDto } from './dto/evaluate-work-order.dto';
import { WorkOrder } from './entities/work-order.entity';
import { WorkOrderLog } from './entities/work-order-log.entity';
import { PaginatedResult } from '../../common/dto/pagination.dto';

@ApiTags('工单管理')
@Controller('work-orders')
export class WorkOrderController {
  constructor(private readonly workOrderService: WorkOrderService) {}

  @Post()
  @ApiOperation({ summary: '创建工单' })
  @ApiResponse({
    status: 201,
    description: '创建成功',
    type: WorkOrder,
  })
  create(@Body() createWorkOrderDto: CreateWorkOrderDto): Promise<WorkOrder> {
    return this.workOrderService.create(createWorkOrderDto);
  }

  @Get()
  @ApiOperation({ summary: '分页查询工单列表' })
  @ApiResponse({
    status: 200,
    description: '查询成功',
  })
  findAll(
    @Query() queryDto: QueryWorkOrderDto,
  ): Promise<PaginatedResult<WorkOrder>> {
    return this.workOrderService.findAll(queryDto);
  }

  @Get('statistics/department')
  @ApiOperation({ summary: '按部门统计工单' })
  @ApiResponse({
    status: 200,
    description: '统计成功',
  })
  statisticsByDepartment(
    @Query('startTime') startTime?: string,
    @Query('endTime') endTime?: string,
  ): Promise<Array<{
    departmentId: number;
    total: number;
    completed: number;
    onTimeCompleted: number;
    onTimeRate: number;
  }>> {
    return this.workOrderService.statisticsByDepartment(
      startTime ? new Date(startTime) : undefined,
      endTime ? new Date(endTime) : undefined,
    );
  }

  @Get('logs/:orderId')
  @ApiOperation({ summary: '获取工单操作日志' })
  @ApiParam({ name: 'orderId', description: '工单ID' })
  @ApiResponse({
    status: 200,
    description: '查询成功',
  })
  getLogs(@Param('orderId', ParseIntPipe) orderId: number): Promise<WorkOrderLog[]> {
    return this.workOrderService.getLogsByOrderId(orderId);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取工单详情(含日志)' })
  @ApiParam({ name: 'id', description: '工单ID' })
  @ApiResponse({
    status: 200,
    description: '查询成功',
    type: WorkOrder,
  })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<WorkOrder & { logs?: WorkOrderLog[] }> {
    return this.workOrderService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新工单' })
  @ApiParam({ name: 'id', description: '工单ID' })
  @ApiResponse({
    status: 200,
    description: '更新成功',
    type: WorkOrder,
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateWorkOrderDto: UpdateWorkOrderDto,
  ): Promise<WorkOrder> {
    return this.workOrderService.update(id, updateWorkOrderDto);
  }

  @Patch(':id/accept')
  @ApiOperation({ summary: '接单' })
  @ApiParam({ name: 'id', description: '工单ID' })
  @ApiResponse({
    status: 200,
    description: '接单成功',
    type: WorkOrder,
  })
  accept(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AcceptWorkOrderDto,
    @Query('userId') userId?: string,
  ): Promise<WorkOrder> {
    const uid = userId ? parseInt(userId, 10) : 0;
    return this.workOrderService.acceptOrder(id, uid, dto);
  }

  @Patch(':id/feedback')
  @ApiOperation({ summary: '处置反馈' })
  @ApiParam({ name: 'id', description: '工单ID' })
  @ApiResponse({
    status: 200,
    description: '反馈成功',
    type: WorkOrder,
  })
  feedback(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: FeedbackWorkOrderDto,
    @Query('userId') userId?: string,
  ): Promise<WorkOrder> {
    const uid = userId ? parseInt(userId, 10) : undefined;
    return this.workOrderService.feedback(id, dto, uid);
  }

  @Patch(':id/transfer')
  @ApiOperation({ summary: '转办工单' })
  @ApiParam({ name: 'id', description: '工单ID' })
  @ApiResponse({
    status: 200,
    description: '转办成功',
    type: WorkOrder,
  })
  transfer(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: TransferWorkOrderDto,
    @Query('userId') userId?: string,
  ): Promise<WorkOrder> {
    const uid = userId ? parseInt(userId, 10) : undefined;
    return this.workOrderService.transfer(id, dto, uid);
  }

  @Patch(':id/upgrade')
  @ApiOperation({ summary: '升级工单' })
  @ApiParam({ name: 'id', description: '工单ID' })
  @ApiResponse({
    status: 200,
    description: '升级成功',
    type: WorkOrder,
  })
  upgrade(
    @Param('id', ParseIntPipe) id: number,
    @Body('reason') reason?: string,
    @Query('userId') userId?: string,
  ): Promise<WorkOrder> {
    const uid = userId ? parseInt(userId, 10) : undefined;
    return this.workOrderService.upgrade(id, reason, uid);
  }

  @Patch(':id/complete')
  @ApiOperation({ summary: '完成工单' })
  @ApiParam({ name: 'id', description: '工单ID' })
  @ApiResponse({
    status: 200,
    description: '完成成功',
    type: WorkOrder,
  })
  complete(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CompleteWorkOrderDto,
    @Query('userId') userId?: string,
  ): Promise<WorkOrder> {
    const uid = userId ? parseInt(userId, 10) : undefined;
    return this.workOrderService.complete(id, dto, uid);
  }

  @Patch(':id/evaluate')
  @ApiOperation({ summary: '评价工单' })
  @ApiParam({ name: 'id', description: '工单ID' })
  @ApiResponse({
    status: 200,
    description: '评价成功',
    type: WorkOrder,
  })
  evaluate(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: EvaluateWorkOrderDto,
    @Query('userId') userId?: string,
  ): Promise<WorkOrder> {
    const uid = userId ? parseInt(userId, 10) : undefined;
    return this.workOrderService.evaluate(id, dto, uid);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '删除工单(软删除)' })
  @ApiParam({ name: 'id', description: '工单ID' })
  @ApiResponse({
    status: 204,
    description: '删除成功',
  })
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.workOrderService.remove(id);
  }
}
