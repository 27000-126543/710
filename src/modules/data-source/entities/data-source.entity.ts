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

@Entity('data_sources')
export class DataSource {
  @ApiProperty({ description: '主键ID' })
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @ApiProperty({ description: '数据源名称' })
  @Column({ type: 'varchar', length: 100, nullable: false })
  name: string;

  @ApiProperty({ description: '数据源编码' })
  @Index('uk_code', { unique: true })
  @Column({ type: 'varchar', length: 50, nullable: false })
  code: string;

  @ApiProperty({
    description: '类型: 1-新闻 2-微博 3-微信 4-论坛 5-短视频 6-博客 7-其他',
    enum: [1, 2, 3, 4, 5, 6, 7],
  })
  @Index('idx_type')
  @Column({ type: 'tinyint', unsigned: true, nullable: false })
  type: number;

  @ApiProperty({ description: '采集地址', required: false })
  @Column({ type: 'varchar', length: 500, nullable: true })
  url: string;

  @ApiProperty({ description: '采集配置(JSON)', required: false, type: 'object' })
  @Column({ type: 'json', nullable: true })
  config: Record<string, any>;

  @ApiProperty({ description: '采集频率Cron表达式', required: false })
  @Column({ type: 'varchar', length: 50, nullable: true })
  cronExpression: string;

  @ApiProperty({ description: '是否启用: 0-否 1-是', default: 1 })
  @Index('idx_enabled')
  @Column({ type: 'tinyint', unsigned: true, nullable: false, default: 1 })
  enabled: number;

  @ApiProperty({ description: '最后采集时间', required: false })
  @Column({ type: 'datetime', nullable: true, name: 'last_collect_at' })
  lastCollectAt: Date;

  @ApiProperty({ description: '今日采集条数', default: 0 })
  @Column({
    type: 'int',
    unsigned: true,
    nullable: false,
    default: 0,
    name: 'collect_count_today',
  })
  collectCountToday: number;

  @ApiProperty({ description: '描述', required: false })
  @Column({ type: 'varchar', length: 500, nullable: true })
  description: string;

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
