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

@Entity('work_orders')
export class WorkOrder {
  @ApiProperty({ description: '主键ID' })
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @ApiProperty({ description: '工单编号' })
  @Index('uk_order_no', { unique: true })
  @Column({ type: 'varchar', length: 50, name: 'order_no', nullable: false })
  orderNo: string;

  @ApiProperty({ description: '关联预警ID', required: false })
  @Index('idx_warning_id')
  @Column({ type: 'bigint', unsigned: true, name: 'warning_id', nullable: true })
  warningId: number;

  @ApiProperty({ description: '话题ID', required: false })
  @Index('idx_topic_id')
  @Column({ type: 'bigint', unsigned: true, name: 'topic_id', nullable: true })
  topicId: number;

  @ApiProperty({ description: '工单标题' })
  @Column({ type: 'varchar', length: 500, nullable: false })
  title: string;

  @ApiProperty({ description: '工单描述', required: false })
  @Column({ type: 'text', nullable: true })
  description: string;

  @ApiProperty({
    description: '风险等级: 1-蓝色 2-黄色 3-橙色 4-红色',
    enum: [1, 2, 3, 4],
  })
  @Index('idx_risk_level')
  @Column({ type: 'tinyint', unsigned: true, name: 'risk_level', nullable: false, default: 1 })
  riskLevel: number;

  @ApiProperty({ description: '区域代码', required: false })
  @Index('idx_region_code')
  @Column({ type: 'varchar', length: 20, name: 'region_code', nullable: true })
  regionCode: string;

  @ApiProperty({ description: '区域名称', required: false })
  @Column({ type: 'varchar', length: 100, name: 'region_name', nullable: true })
  regionName: string;

  @ApiProperty({ description: '来源部门ID', required: false })
  @Index('idx_from_department_id')
  @Column({ type: 'bigint', unsigned: true, name: 'from_department_id', nullable: true })
  fromDepartmentId: number;

  @ApiProperty({ description: '来源用户ID', required: false })
  @Column({ type: 'bigint', unsigned: true, name: 'from_user_id', nullable: true })
  fromUserId: number;

  @ApiProperty({ description: '指派部门ID', required: false })
  @Index('idx_to_department_id')
  @Column({ type: 'bigint', unsigned: true, name: 'to_department_id', nullable: true })
  toDepartmentId: number;

  @ApiProperty({ description: '指派用户ID', required: false })
  @Index('idx_to_user_id')
  @Column({ type: 'bigint', unsigned: true, name: 'to_user_id', nullable: true })
  toUserId: number;

  @ApiProperty({ description: '派发时间', required: false })
  @Column({ type: 'datetime', name: 'dispatch_time', nullable: true })
  dispatchTime: Date;

  @ApiProperty({ description: '接单时间', required: false })
  @Column({ type: 'datetime', name: 'accept_time', nullable: true })
  acceptTime: Date;

  @ApiProperty({ description: '开始处置时间', required: false })
  @Column({ type: 'datetime', name: 'start_dispose_time', nullable: true })
  startDisposeTime: Date;

  @ApiProperty({ description: '完成时间', required: false })
  @Column({ type: 'datetime', name: 'finish_time', nullable: true })
  finishTime: Date;

  @ApiProperty({ description: '截止时间', required: false })
  @Index('idx_deadline_time')
  @Column({ type: 'datetime', name: 'deadline_time', nullable: true })
  deadlineTime: Date;

  @ApiProperty({
    description: '状态: 1-待接单 2-处置中 3-已完成 4-已转办 5-已升级 6-已退回',
    enum: [1, 2, 3, 4, 5, 6],
  })
  @Index('idx_status')
  @Column({ type: 'tinyint', unsigned: true, nullable: false, default: 1 })
  status: number;

  @ApiProperty({
    description: '优先级: 1-低 2-中 3-高 4-紧急',
    enum: [1, 2, 3, 4],
  })
  @Index('idx_priority')
  @Column({ type: 'tinyint', unsigned: true, nullable: false, default: 2 })
  priority: number;

  @ApiProperty({
    description: '处置结果: 1-已解决 2-部分解决 3-未解决 4-不实信息',
    enum: [1, 2, 3, 4],
    required: false,
  })
  @Column({ type: 'tinyint', unsigned: true, name: 'dispose_result', nullable: true })
  disposeResult: number;

  @ApiProperty({ description: '处置内容', required: false })
  @Column({ type: 'text', name: 'dispose_content', nullable: true })
  disposeContent: string;

  @ApiProperty({ description: '评价分数(1-100)', required: false })
  @Column({ type: 'tinyint', unsigned: true, name: 'evaluation_score', nullable: true })
  evaluationScore: number;

  @ApiProperty({ description: '评价内容', required: false })
  @Column({ type: 'text', name: 'evaluation_content', nullable: true })
  evaluationContent: string;

  @ApiProperty({ description: '升级层级', default: 0 })
  @Column({ type: 'tinyint', unsigned: true, name: 'escalate_level', nullable: false, default: 0 })
  escalateLevel: number;

  @ApiProperty({ description: '是否已升级: 0-否 1-是', default: 0 })
  @Column({ type: 'tinyint', unsigned: true, name: 'is_escalated', nullable: false, default: 0 })
  isEscalated: number;

  @ApiProperty({ description: '是否逾期: 0-否 1-是', default: 0 })
  @Index('idx_is_overdue')
  @Column({ type: 'tinyint', unsigned: true, name: 'is_overdue', nullable: false, default: 0 })
  isOverdue: number;

  @ApiProperty({ description: '附件(JSON)', required: false, type: 'object' })
  @Column({ type: 'json', nullable: true })
  attachments: Record<string, any>;

  @ApiProperty({ description: '反馈次数', default: 0 })
  @Column({ type: 'int', unsigned: true, name: 'feedback_count', nullable: false, default: 0 })
  feedbackCount: number;

  @ApiProperty({ description: '最后反馈时间', required: false })
  @Column({ type: 'datetime', name: 'last_feedback_at', nullable: true })
  lastFeedbackAt: Date;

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
