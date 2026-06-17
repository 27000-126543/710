import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from './entities/notification.entity';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { QueryNotificationDto } from './dto/query-notification.dto';
import {
  PaginatedResult,
  createPaginatedResult,
} from '../../common/dto/pagination.dto';

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepository: Repository<Notification>,
  ) {}

  async create(createNotificationDto: CreateNotificationDto): Promise<Notification> {
    const notification = this.notificationRepository.create(createNotificationDto);
    return this.notificationRepository.save(notification);
  }

  async findAll(queryDto: QueryNotificationDto): Promise<PaginatedResult<Notification>> {
    const { page, pageSize, toUserId, type, isRead, toDepartmentId, keyword } = queryDto;
    const skip = queryDto.skip;
    const take = queryDto.take;

    const queryBuilder = this.notificationRepository
      .createQueryBuilder('notification')
      .skip(skip)
      .take(take)
      .orderBy('notification.createdAt', 'DESC');

    if (toUserId !== undefined) {
      queryBuilder.andWhere('notification.toUserId = :toUserId', { toUserId });
    }

    if (toDepartmentId !== undefined) {
      queryBuilder.andWhere('notification.toDepartmentId = :toDepartmentId', { toDepartmentId });
    }

    if (type !== undefined) {
      queryBuilder.andWhere('notification.type = :type', { type });
    }

    if (isRead !== undefined) {
      queryBuilder.andWhere('notification.isRead = :isRead', { isRead });
    }

    if (keyword) {
      queryBuilder.andWhere(
        '(notification.title LIKE :keyword OR notification.content LIKE :keyword)',
        { keyword: `%${keyword}%` },
      );
    }

    const [list, total] = await queryBuilder.getManyAndCount();

    return createPaginatedResult(list, total, page, pageSize);
  }

  async findOne(id: number): Promise<Notification> {
    const notification = await this.notificationRepository.findOne({
      where: { id },
    });
    if (!notification) {
      throw new NotFoundException(`通知 ID:${id} 不存在`);
    }
    return notification;
  }

  async markAsRead(id: number): Promise<Notification> {
    const notification = await this.findOne(id);
    if (notification.isRead === 0) {
      notification.isRead = 1;
      notification.readTime = new Date();
      await this.notificationRepository.save(notification);
    }
    return notification;
  }

  async markAllAsRead(userId: number): Promise<{ updated: number }> {
    const result = await this.notificationRepository
      .createQueryBuilder()
      .update(Notification)
      .set({ isRead: 1, readTime: new Date() })
      .where('toUserId = :userId AND isRead = 0', { userId })
      .execute();

    return { updated: result.affected || 0 };
  }

  async getUnreadCount(userId: number): Promise<{ count: number }> {
    const count = await this.notificationRepository
      .createQueryBuilder('notification')
      .where('notification.toUserId = :userId', { userId })
      .andWhere('notification.isRead = 0')
      .getCount();

    return { count };
  }

  async pushToUser(userId: number, createNotificationDto: CreateNotificationDto): Promise<Notification> {
    const notification = this.notificationRepository.create({
      ...createNotificationDto,
      toUserId: userId,
      isPushed: 1,
      pushTime: new Date(),
    });
    const saved = await this.notificationRepository.save(notification);
    this.logger.log(`已向用户 ${userId} 推送通知: ${saved.id}`);
    return saved;
  }
}
