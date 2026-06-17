import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  Index,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { NotificationTypeEnum, PriorityEnum } from '../../../common/enums';

@Entity('notifications')
export class Notification {
  @ApiProperty({ description: '主键ID' })
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @ApiProperty({
    description: '通知类型: 1-预警 2-工单 3-日报 4-系统 5-升级',
    enum: NotificationTypeEnum,
  })
  @Index('idx_type')
  @Column({ type: 'tinyint', unsigned: true, nullable: false })
  type: number;

  @ApiProperty({ description: '通知标题' })
  @Column({ type: 'varchar', length: 500, nullable: false })
  title: string;

  @ApiProperty({ description: '通知内容' })
  @Column({ type: 'text', nullable: false })
  content: string;

  @ApiProperty({ description: '业务类型', required: false })
  @Index('idx_biz_type')
  @Column({ type: 'varchar', length: 100, nullable: true, name: 'biz_type' })
  bizType: string;

  @ApiProperty({ description: '业务ID', required: false })
  @Index('idx_biz_id')
  @Column({ type: 'bigint', unsigned: true, nullable: true, name: 'biz_id' })
  bizId: number;

  @ApiProperty({ description: '接收部门ID', required: false })
  @Index('idx_to_department_id')
  @Column({ type: 'bigint', unsigned: true, nullable: true, name: 'to_department_id' })
  toDepartmentId: number;

  @ApiProperty({ description: '接收用户ID', required: false })
  @Index('idx_to_user_id')
  @Column({ type: 'bigint', unsigned: true, nullable: true, name: 'to_user_id' })
  toUserId: number;

  @ApiProperty({
    description: '优先级: 1-低 2-中 3-高 4-紧急',
    enum: PriorityEnum,
  })
  @Index('idx_priority')
  @Column({ type: 'tinyint', unsigned: true, nullable: false, default: 2 })
  priority: number;

  @ApiProperty({ description: '是否已读: 0-否 1-是', default: 0 })
  @Index('idx_is_read')
  @Column({ type: 'tinyint', unsigned: true, nullable: false, default: 0, name: 'is_read' })
  isRead: number;

  @ApiProperty({ description: '阅读时间', required: false })
  @Column({ type: 'datetime', nullable: true, name: 'read_time' })
  readTime: Date;

  @ApiProperty({ description: '是否已推送: 0-否 1-是', default: 0 })
  @Index('idx_is_pushed')
  @Column({ type: 'tinyint', unsigned: true, nullable: false, default: 0, name: 'is_pushed' })
  isPushed: number;

  @ApiProperty({ description: '推送时间', required: false })
  @Column({ type: 'datetime', nullable: true, name: 'push_time' })
  pushTime: Date;

  @ApiProperty({ description: '扩展信息(JSON)', required: false, type: 'object' })
  @Column({ type: 'json', nullable: true })
  extra: Record<string, any>;

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn({ type: 'datetime', name: 'created_at' })
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  @UpdateDateColumn({ type: 'datetime', name: 'updated_at' })
  updatedAt: Date;

  @ApiProperty({ description: '删除时间', required: false })
  @DeleteDateColumn({ type: 'datetime', name: 'deleted_at' })
  deletedAt: Date;
}
