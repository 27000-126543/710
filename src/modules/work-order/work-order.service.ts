import { Injectable, NotFoundException, Logger, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Brackets } from 'typeorm';
import { WorkOrder } from './entities/work-order.entity';
import { WorkOrderLog } from './entities/work-order-log.entity';
import { CreateWorkOrderDto } from './dto/create-work-order.dto';
import { UpdateWorkOrderDto } from './dto/update-work-order.dto';
import { QueryWorkOrderDto } from './dto/query-work-order.dto';
import { AcceptWorkOrderDto } from './dto/accept-work-order.dto';
import { FeedbackWorkOrderDto } from './dto/feedback-work-order.dto';
import { TransferWorkOrderDto } from './dto/transfer-work-order.dto';
import { CompleteWorkOrderDto } from './dto/complete-work-order.dto';
import { EvaluateWorkOrderDto } from './dto/evaluate-work-order.dto';
import {
  PaginatedResult,
  createPaginatedResult,
} from '../../common/dto/pagination.dto';
import {
  WorkOrderStatusEnum,
  WorkOrderActionEnum,
  DisposeResultEnum,
} from '../../common/enums';

@Injectable()
export class WorkOrderService {
  private readonly logger = new Logger(WorkOrderService.name);

  constructor(
    @InjectRepository(WorkOrder)
    private readonly workOrderRepository: Repository<WorkOrder>,
    @InjectRepository(WorkOrderLog)
    private readonly workOrderLogRepository: Repository<WorkOrderLog>,
  ) {}

  generateOrderNo(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `WO${year}${month}${day}${hours}${minutes}${seconds}${random}`;
  }

  async createLog(
    workOrderId: number,
    actionType: number,
    actionName: string,
    params: {
      fromDepartmentId?: number;
      fromUserId?: number;
      toDepartmentId?: number;
      toUserId?: number;
      content?: string;
      attachments?: Record<string, any>;
      ipAddress?: string;
    } = {},
  ): Promise<WorkOrderLog> {
    const log = this.workOrderLogRepository.create({
      workOrderId,
      actionType,
      actionName,
      fromDepartmentId: params.fromDepartmentId ?? null,
      fromUserId: params.fromUserId ?? null,
      toDepartmentId: params.toDepartmentId ?? null,
      toUserId: params.toUserId ?? null,
      content: params.content ?? null,
      attachments: params.attachments ?? null,
      ipAddress: params.ipAddress ?? null,
      actionTime: new Date(),
    });

    return this.workOrderLogRepository.save(log);
  }

  calculateDeadline(riskLevel: number): Date {
    const now = new Date();
    const hoursByRisk: Record<number, number> = {
      1: 72,
      2: 48,
      3: 24,
      4: 4,
    };
    const hours = hoursByRisk[riskLevel] || 72;
    return new Date(now.getTime() + hours * 60 * 60 * 1000);
  }

  async create(createWorkOrderDto: CreateWorkOrderDto): Promise<WorkOrder> {
    const workOrder = this.workOrderRepository.create({
      ...createWorkOrderDto,
      orderNo: createWorkOrderDto.orderNo || this.generateOrderNo(),
      deadlineTime: createWorkOrderDto.deadlineTime || this.calculateDeadline(createWorkOrderDto.riskLevel || 1),
      dispatchTime: new Date(),
      status: WorkOrderStatusEnum.PENDING_ACCEPT,
    });

    const savedOrder = await this.workOrderRepository.save(workOrder);

    await this.createLog(
      savedOrder.id,
      WorkOrderActionEnum.ASSIGN,
      '派单',
      {
        fromDepartmentId: savedOrder.fromDepartmentId,
        fromUserId: savedOrder.fromUserId,
        toDepartmentId: savedOrder.toDepartmentId,
        toUserId: savedOrder.toUserId,
        content: '工单已派发',
      },
    );

    return savedOrder;
  }

  async findAll(
    queryDto: QueryWorkOrderDto,
  ): Promise<PaginatedResult<WorkOrder>> {
    const {
      page,
      pageSize,
      warningId,
      toDepartmentId,
      toUserId,
      status,
      priority,
      riskLevel,
      isOverdue,
      startTime,
      endTime,
      keyword,
    } = queryDto;
    const skip = queryDto.skip;
    const take = queryDto.take;

    const queryBuilder = this.workOrderRepository
      .createQueryBuilder('workOrder')
      .skip(skip)
      .take(take)
      .orderBy('workOrder.id', 'DESC');

    if (warningId !== undefined) {
      queryBuilder.andWhere('workOrder.warningId = :warningId', { warningId });
    }

    if (toDepartmentId !== undefined) {
      queryBuilder.andWhere('workOrder.toDepartmentId = :toDepartmentId', { toDepartmentId });
    }

    if (toUserId !== undefined) {
      queryBuilder.andWhere('workOrder.toUserId = :toUserId', { toUserId });
    }

    if (status !== undefined) {
      queryBuilder.andWhere('workOrder.status = :status', { status });
    }

    if (priority !== undefined) {
      queryBuilder.andWhere('workOrder.priority = :priority', { priority });
    }

    if (riskLevel !== undefined) {
      queryBuilder.andWhere('workOrder.riskLevel = :riskLevel', { riskLevel });
    }

    if (isOverdue !== undefined) {
      queryBuilder.andWhere('workOrder.isOverdue = :isOverdue', { isOverdue });
    }

    if (startTime) {
      queryBuilder.andWhere('workOrder.createdAt >= :startTime', { startTime });
    }

    if (endTime) {
      queryBuilder.andWhere('workOrder.createdAt <= :endTime', { endTime });
    }

    if (keyword) {
      queryBuilder.andWhere(
        new Brackets((qb) => {
          qb.where('workOrder.title LIKE :keyword', { keyword: `%${keyword}%` })
            .orWhere('workOrder.description LIKE :keyword', { keyword: `%${keyword}%` });
        }),
      );
    }

    const [list, total] = await queryBuilder.getManyAndCount();

    return createPaginatedResult(list, total, page ?? 1, pageSize ?? 10);
  }

  async findOne(id: number): Promise<WorkOrder & { logs?: WorkOrderLog[] }> {
    const workOrder = await this.workOrderRepository.findOne({
      where: { id },
    });
    if (!workOrder) {
      throw new NotFoundException(`工单 ID:${id} 不存在`);
    }

    const logs = await this.workOrderLogRepository.find({
      where: { workOrderId: id },
      order: { actionTime: 'ASC' },
    });

    return { ...workOrder, logs };
  }

  async getLogsByOrderId(orderId: number): Promise<WorkOrderLog[]> {
    const workOrder = await this.workOrderRepository.findOne({
      where: { id: orderId },
    });
    if (!workOrder) {
      throw new NotFoundException(`工单 ID:${orderId} 不存在`);
    }

    return this.workOrderLogRepository.find({
      where: { workOrderId: orderId },
      order: { actionTime: 'ASC' },
    });
  }

  async update(
    id: number,
    updateWorkOrderDto: UpdateWorkOrderDto,
  ): Promise<WorkOrder> {
    const workOrder = await this.findOne(id);
    Object.assign(workOrder, updateWorkOrderDto);
    return this.workOrderRepository.save(workOrder);
  }

  async remove(id: number): Promise<void> {
    const workOrder = await this.findOne(id);
    await this.workOrderRepository.softRemove(workOrder);
  }

  async acceptOrder(id: number, userId: number, dto?: AcceptWorkOrderDto): Promise<WorkOrder> {
    const workOrder = await this.findOne(id);

    if (workOrder.status !== WorkOrderStatusEnum.PENDING_ACCEPT) {
      throw new BadRequestException('该工单状态不允许接单');
    }

    workOrder.status = WorkOrderStatusEnum.PROCESSING;
    workOrder.toUserId = userId;
    workOrder.acceptTime = new Date();
    workOrder.startDisposeTime = new Date();

    const savedOrder = await this.workOrderRepository.save(workOrder);

    await this.createLog(
      savedOrder.id,
      WorkOrderActionEnum.ACCEPT,
      '接单',
      {
        fromDepartmentId: savedOrder.toDepartmentId,
        fromUserId: userId,
        toDepartmentId: savedOrder.toDepartmentId,
        toUserId: userId,
        content: dto?.content || '已接单',
      },
    );

    return savedOrder;
  }

  async feedback(id: number, dto: FeedbackWorkOrderDto, userId?: number): Promise<WorkOrder> {
    const workOrder = await this.findOne(id);

    if (workOrder.status !== WorkOrderStatusEnum.PROCESSING) {
      throw new BadRequestException('该工单状态不允许反馈');
    }

    workOrder.feedbackCount = (workOrder.feedbackCount || 0) + 1;
    workOrder.lastFeedbackAt = new Date();

    if (dto.disposeResult !== undefined) {
      workOrder.disposeResult = dto.disposeResult;
    }

    const savedOrder = await this.workOrderRepository.save(workOrder);

    await this.createLog(
      savedOrder.id,
      WorkOrderActionEnum.FEEDBACK,
      '处置反馈',
      {
        fromDepartmentId: savedOrder.toDepartmentId,
        fromUserId: userId ?? savedOrder.toUserId,
        toDepartmentId: savedOrder.fromDepartmentId,
        toUserId: savedOrder.fromUserId,
        content: dto.content,
        attachments: dto.attachments,
      },
    );

    return savedOrder;
  }

  async transfer(id: number, dto: TransferWorkOrderDto, userId?: number): Promise<WorkOrder> {
    const workOrder = await this.findOne(id);

    if (
      workOrder.status !== WorkOrderStatusEnum.PENDING_ACCEPT &&
      workOrder.status !== WorkOrderStatusEnum.PROCESSING
    ) {
      throw new BadRequestException('该工单状态不允许转办');
    }

    const oldDepartmentId = workOrder.toDepartmentId;
    const oldUserId = workOrder.toUserId;

    workOrder.toDepartmentId = dto.toDepartmentId;
    workOrder.toUserId = dto.toUserId ?? null;
    workOrder.status = WorkOrderStatusEnum.TRANSFERRED;

    const savedOrder = await this.workOrderRepository.save(workOrder);

    await this.createLog(
      savedOrder.id,
      WorkOrderActionEnum.TRANSFER,
      '转办',
      {
        fromDepartmentId: oldDepartmentId,
        fromUserId: userId ?? oldUserId,
        toDepartmentId: dto.toDepartmentId,
        toUserId: dto.toUserId,
        content: dto.reason || '工单已转办',
      },
    );

    return savedOrder;
  }

  async upgrade(id: number, reason?: string, userId?: number): Promise<WorkOrder> {
    const workOrder = await this.findOne(id);

    if (
      workOrder.status !== WorkOrderStatusEnum.PENDING_ACCEPT &&
      workOrder.status !== WorkOrderStatusEnum.PROCESSING
    ) {
      throw new BadRequestException('该工单状态不允许升级');
    }

    if (workOrder.isEscalated === 1) {
      throw new BadRequestException('该工单已升级');
    }

    workOrder.isEscalated = 1;
    workOrder.escalateLevel = (workOrder.escalateLevel || 0) + 1;
    workOrder.status = WorkOrderStatusEnum.UPGRADED;

    const savedOrder = await this.workOrderRepository.save(workOrder);

    await this.createLog(
      savedOrder.id,
      WorkOrderActionEnum.UPGRADE,
      '升级',
      {
        fromDepartmentId: savedOrder.toDepartmentId,
        fromUserId: userId ?? savedOrder.toUserId,
        content: reason || '工单已升级至上级部门',
      },
    );

    this.logger.log(`工单已升级: ${savedOrder.orderNo}`);

    return savedOrder;
  }

  async complete(id: number, dto: CompleteWorkOrderDto, userId?: number): Promise<WorkOrder> {
    const workOrder = await this.findOne(id);

    if (workOrder.status !== WorkOrderStatusEnum.PROCESSING) {
      throw new BadRequestException('该工单状态不允许完成');
    }

    workOrder.status = WorkOrderStatusEnum.COMPLETED;
    workOrder.disposeResult = dto.disposeResult;
    workOrder.disposeContent = dto.disposeContent;
    workOrder.finishTime = new Date();

    const savedOrder = await this.workOrderRepository.save(workOrder);

    await this.createLog(
      savedOrder.id,
      WorkOrderActionEnum.COMPLETE,
      '完成',
      {
        fromDepartmentId: savedOrder.toDepartmentId,
        fromUserId: userId ?? savedOrder.toUserId,
        toDepartmentId: savedOrder.fromDepartmentId,
        toUserId: savedOrder.fromUserId,
        content: `处置完成，结果: ${dto.disposeResult}，内容: ${dto.disposeContent}`,
        attachments: dto.attachments,
      },
    );

    await this.autoEvaluate(savedOrder);

    return savedOrder;
  }

  async evaluate(id: number, dto: EvaluateWorkOrderDto, userId?: number): Promise<WorkOrder> {
    const workOrder = await this.findOne(id);

    if (workOrder.status !== WorkOrderStatusEnum.COMPLETED) {
      throw new BadRequestException('该工单状态不允许评价');
    }

    workOrder.evaluationScore = dto.evaluationScore;
    workOrder.evaluationContent = dto.evaluationContent ?? null;

    const savedOrder = await this.workOrderRepository.save(workOrder);

    await this.createLog(
      savedOrder.id,
      WorkOrderActionEnum.EVALUATE,
      '评价',
      {
        fromDepartmentId: savedOrder.fromDepartmentId,
        fromUserId: userId ?? savedOrder.fromUserId,
        toDepartmentId: savedOrder.toDepartmentId,
        toUserId: savedOrder.toUserId,
        content: `评价分数: ${dto.evaluationScore}${dto.evaluationContent ? `，评价内容: ${dto.evaluationContent}` : ''}`,
      },
    );

    return savedOrder;
  }

  async autoEvaluate(workOrder: WorkOrder): Promise<WorkOrder> {
    if (workOrder.evaluationScore) {
      return workOrder;
    }

    let score = 60;

    if (workOrder.disposeResult === DisposeResultEnum.RESOLVED) {
      score += 20;
    } else if (workOrder.disposeResult === DisposeResultEnum.PARTIALLY_RESOLVED) {
      score += 10;
    } else if (workOrder.disposeResult === DisposeResultEnum.UNTRUE) {
      score += 5;
    }

    if (workOrder.deadlineTime && workOrder.finishTime) {
      if (workOrder.finishTime <= workOrder.deadlineTime) {
        score += 15;
      } else {
        score -= 10;
      }
    }

    const feedbackCount = workOrder.feedbackCount || 0;
    if (feedbackCount >= 3) {
      score += 5;
    }

    score = Math.max(1, Math.min(100, score));

    workOrder.evaluationScore = score;

    return this.workOrderRepository.save(workOrder);
  }

  async checkAndAutoEscalateOrders(): Promise<number> {
    const now = new Date();

    const workOrders = await this.workOrderRepository
      .createQueryBuilder('workOrder')
      .where('workOrder.isEscalated = 0')
      .andWhere('workOrder.status IN (:...statuses)', {
        statuses: [WorkOrderStatusEnum.PENDING_ACCEPT, WorkOrderStatusEnum.PROCESSING],
      })
      .andWhere('workOrder.deadlineTime IS NOT NULL')
      .andWhere('workOrder.deadlineTime <= :now', { now })
      .getMany();

    let count = 0;
    for (const workOrder of workOrders) {
      try {
        await this.upgrade(workOrder.id, '工单超时未处理，自动升级');
        workOrder.isOverdue = 1;
        await this.workOrderRepository.save(workOrder);
        count++;
      } catch (error) {
        this.logger.error(`自动升级工单失败 ID:${workOrder.id}`, error.message);
      }
    }

    if (count > 0) {
      this.logger.log(`自动升级 ${count} 条超时工单`);
    }

    return count;
  }

  async statisticsByDepartment(
    startTime?: Date,
    endTime?: Date,
  ): Promise<Array<{
    departmentId: number;
    total: number;
    completed: number;
    onTimeCompleted: number;
    onTimeRate: number;
  }>> {
    const queryBuilder = this.workOrderRepository
      .createQueryBuilder('workOrder')
      .select('workOrder.toDepartmentId', 'departmentId')
      .addSelect('COUNT(*)', 'total')
      .addSelect(
        'SUM(CASE WHEN workOrder.status = :completedStatus THEN 1 ELSE 0 END)',
        'completed',
      )
      .addSelect(
        'SUM(CASE WHEN workOrder.status = :completedStatus AND workOrder.finishTime <= workOrder.deadlineTime THEN 1 ELSE 0 END)',
        'onTimeCompleted',
      )
      .setParameter('completedStatus', WorkOrderStatusEnum.COMPLETED)
      .where('workOrder.toDepartmentId IS NOT NULL');

    if (startTime) {
      queryBuilder.andWhere('workOrder.createdAt >= :startTime', { startTime });
    }

    if (endTime) {
      queryBuilder.andWhere('workOrder.createdAt <= :endTime', { endTime });
    }

    queryBuilder
      .groupBy('workOrder.toDepartmentId')
      .orderBy('total', 'DESC');

    const rawResults = await queryBuilder.getRawMany();

    return rawResults.map((row) => {
      const total = Number(row.total) || 0;
      const completed = Number(row.completed) || 0;
      const onTimeCompleted = Number(row.onTimeCompleted) || 0;
      return {
        departmentId: Number(row.departmentId),
        total,
        completed,
        onTimeCompleted,
        onTimeRate: completed > 0 ? Math.round((onTimeCompleted / completed) * 100) / 100 : 0,
      };
    });
  }
}
