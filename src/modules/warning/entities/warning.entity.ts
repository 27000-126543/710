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

@Entity('warnings')
export class Warning {
  @ApiProperty({ description: '主键ID' })
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @ApiProperty({ description: '预警编号' })
  @Index('uk_warning_no', { unique: true })
  @Column({ type: 'varchar', length: 50, name: 'warning_no', nullable: false })
  warningNo: string;

  @ApiProperty({ description: '话题ID', required: false })
  @Index('idx_topic_id')
  @Column({ type: 'bigint', unsigned: true, name: 'topic_id', nullable: true })
  topicId: number;

  @ApiProperty({ description: '舆情ID', required: false })
  @Index('idx_opinion_id')
  @Column({ type: 'bigint', unsigned: true, name: 'opinion_id', nullable: true })
  opinionId: number;

  @ApiProperty({ description: '预警标题' })
  @Column({ type: 'varchar', length: 500, nullable: false })
  title: string;

  @ApiProperty({ description: '内容摘要', required: false })
  @Column({ type: 'text', name: 'content_summary', nullable: true })
  contentSummary: string;

  @ApiProperty({
    description: '来源类型: 1-新闻 2-微博 3-微信 4-论坛 5-短视频 6-博客 7-其他',
    enum: [1, 2, 3, 4, 5, 6, 7],
  })
  @Index('idx_source_type')
  @Column({ type: 'tinyint', unsigned: true, name: 'source_type', nullable: false })
  sourceType: number;

  @ApiProperty({ description: '来源名称', required: false })
  @Column({ type: 'varchar', length: 100, name: 'source_name', nullable: true })
  sourceName: string;

  @ApiProperty({ description: '来源URL', required: false })
  @Column({ type: 'varchar', length: 500, name: 'source_url', nullable: true })
  sourceUrl: string;

  @ApiProperty({ description: '区域代码', required: false })
  @Index('idx_region_code')
  @Column({ type: 'varchar', length: 20, name: 'region_code', nullable: true })
  regionCode: string;

  @ApiProperty({ description: '区域名称', required: false })
  @Column({ type: 'varchar', length: 100, name: 'region_name', nullable: true })
  regionName: string;

  @ApiProperty({
    description: '情感倾向: -1-负面 0-中性 1-正面',
    enum: [-1, 0, 1],
  })
  @Index('idx_sentiment')
  @Column({ type: 'tinyint', nullable: false, default: 0 })
  sentiment: number;

  @ApiProperty({ description: '情感分值', required: false })
  @Column({ type: 'decimal', precision: 5, scale: 2, name: 'sentiment_score', nullable: true })
  sentimentScore: number;

  @ApiProperty({ description: '热度分数', default: 0 })
  @Column({ type: 'int', unsigned: true, name: 'hot_score', nullable: false, default: 0 })
  hotScore: number;

  @ApiProperty({ description: '紧急度分数', default: 0 })
  @Column({ type: 'int', unsigned: true, name: 'urgency_score', nullable: false, default: 0 })
  urgencyScore: number;

  @ApiProperty({
    description: '风险等级: 1-蓝色 2-黄色 3-橙色 4-红色',
    enum: [1, 2, 3, 4],
  })
  @Index('idx_risk_level')
  @Column({ type: 'tinyint', unsigned: true, name: 'risk_level', nullable: false, default: 1 })
  riskLevel: number;

  @ApiProperty({ description: '发布时间', required: false })
  @Index('idx_publish_time')
  @Column({ type: 'datetime', name: 'publish_time', nullable: true })
  publishTime: Date;

  @ApiProperty({ description: '预警生成时间' })
  @Index('idx_warning_time')
  @Column({ type: 'datetime', name: 'warning_time', nullable: false })
  warningTime: Date;

  @ApiProperty({ description: '指派部门ID', required: false })
  @Index('idx_assigned_department_id')
  @Column({ type: 'bigint', unsigned: true, name: 'assigned_department_id', nullable: true })
  assignedDepartmentId: number;

  @ApiProperty({ description: '指派用户ID', required: false })
  @Index('idx_assigned_user_id')
  @Column({ type: 'bigint', unsigned: true, name: 'assigned_user_id', nullable: true })
  assignedUserId: number;

  @ApiProperty({
    description: '状态: 1-待指派 2-待接单 3-处置中 4-已处置 5-已升级 6-已关闭',
    enum: [1, 2, 3, 4, 5, 6],
  })
  @Index('idx_status')
  @Column({ type: 'tinyint', unsigned: true, nullable: false, default: 1 })
  status: number;

  @ApiProperty({ description: '是否已升级: 0-否 1-是', default: 0 })
  @Column({ type: 'tinyint', unsigned: true, nullable: false, default: 0 })
  escalated: number;

  @ApiProperty({ description: '升级时间', required: false })
  @Column({ type: 'datetime', name: 'escalate_time', nullable: true })
  escalateTime: Date;

  @ApiProperty({ description: '自动升级时间', required: false })
  @Index('idx_auto_escalate_at')
  @Column({ type: 'datetime', name: 'auto_escalate_at', nullable: true })
  autoEscalateAt: Date;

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
