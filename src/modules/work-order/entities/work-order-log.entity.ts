import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('work_order_logs')
export class WorkOrderLog {
  @ApiProperty({ description: '主键ID' })
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @ApiProperty({ description: '工单ID' })
  @Index('idx_work_order_id')
  @Column({ type: 'bigint', unsigned: true, name: 'work_order_id', nullable: false })
  workOrderId: number;

  @ApiProperty({
    description: '操作类型: 1-派单 2-接单 3-反馈 4-转办 5-升级 6-退回 7-完成 8-评价',
    enum: [1, 2, 3, 4, 5, 6, 7, 8],
  })
  @Index('idx_action_type')
  @Column({ type: 'tinyint', unsigned: true, name: 'action_type', nullable: false })
  actionType: number;

  @ApiProperty({ description: '操作名称' })
  @Column({ type: 'varchar', length: 50, name: 'action_name', nullable: false })
  actionName: string;

  @ApiProperty({ description: '来源部门ID', required: false })
  @Column({ type: 'bigint', unsigned: true, name: 'from_department_id', nullable: true })
  fromDepartmentId: number;

  @ApiProperty({ description: '来源用户ID', required: false })
  @Column({ type: 'bigint', unsigned: true, name: 'from_user_id', nullable: true })
  fromUserId: number;

  @ApiProperty({ description: '目标部门ID', required: false })
  @Column({ type: 'bigint', unsigned: true, name: 'to_department_id', nullable: true })
  toDepartmentId: number;

  @ApiProperty({ description: '目标用户ID', required: false })
  @Column({ type: 'bigint', unsigned: true, name: 'to_user_id', nullable: true })
  toUserId: number;

  @ApiProperty({ description: '操作内容', required: false })
  @Column({ type: 'text', nullable: true })
  content: string;

  @ApiProperty({ description: '附件(JSON)', required: false, type: 'object' })
  @Column({ type: 'json', nullable: true })
  attachments: Record<string, any>;

  @ApiProperty({ description: '操作时间' })
  @Index('idx_action_time')
  @Column({ type: 'datetime', name: 'action_time', nullable: false })
  actionTime: Date;

  @ApiProperty({ description: 'IP地址', required: false })
  @Column({ type: 'varchar', length: 50, name: 'ip_address', nullable: true })
  ipAddress: string;

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn({ type: 'datetime', name: 'created_at' })
  createdAt: Date;
}
