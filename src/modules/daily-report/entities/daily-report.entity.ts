import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('daily_reports')
@Index('uk_report_date_region', ['reportDate', 'regionCode'], { unique: true })
export class DailyReport {
  @ApiProperty({ description: '主键ID' })
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @ApiProperty({ description: '日报编号' })
  @Index('uk_report_no', { unique: true })
  @Column({ type: 'varchar', length: 50, nullable: false, name: 'report_no' })
  reportNo: string;

  @ApiProperty({ description: '报告日期' })
  @Index('idx_report_date')
  @Column({ type: 'date', nullable: false, name: 'report_date' })
  reportDate: string;

  @ApiProperty({ description: '区域编码' })
  @Index('idx_region_code')
  @Column({ type: 'varchar', length: 20, nullable: true, name: 'region_code' })
  regionCode: string;

  @ApiProperty({ description: '区域名称' })
  @Column({ type: 'varchar', length: 100, nullable: true, name: 'region_name' })
  regionName: string;

  @ApiProperty({ description: '舆情采集总数' })
  @Column({ type: 'int', unsigned: true, nullable: false, default: 0, name: 'total_collect_count' })
  totalCollectCount: number;

  @ApiProperty({ description: '预警总数' })
  @Column({ type: 'int', unsigned: true, nullable: false, default: 0, name: 'total_warning_count' })
  totalWarningCount: number;

  @ApiProperty({ description: '预警等级分布(JSON)', type: 'object', required: false })
  @Column({ type: 'json', nullable: true, name: 'warning_level_distribution' })
  warningLevelDistribution: Record<string, any>;

  @ApiProperty({ description: '预警分类分布(JSON)', type: 'object', required: false })
  @Column({ type: 'json', nullable: true, name: 'warning_category_distribution' })
  warningCategoryDistribution: Record<string, any>;

  @ApiProperty({ description: '工单总数' })
  @Column({ type: 'int', unsigned: true, nullable: false, default: 0, name: 'total_work_order_count' })
  totalWorkOrderCount: number;

  @ApiProperty({ description: '及时处置数' })
  @Column({ type: 'int', unsigned: true, nullable: false, default: 0, name: 'timely_disposed_count' })
  timelyDisposedCount: number;

  @ApiProperty({ description: '及时率(%)' })
  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: false, default: 0, name: 'timely_rate' })
  timelyRate: string;

  @ApiProperty({ description: '热点话题(JSON)', type: 'object', required: false })
  @Column({ type: 'json', nullable: true, name: 'hot_topics' })
  hotTopics: Record<string, any>;

  @ApiProperty({ description: '热词榜(JSON)', type: 'object', required: false })
  @Column({ type: 'json', nullable: true, name: 'hot_words' })
  hotWords: Record<string, any>;

  @ApiProperty({ description: '趋势数据(JSON)', type: 'object', required: false })
  @Column({ type: 'json', nullable: true, name: 'trend_data' })
  trendData: Record<string, any>;

  @ApiProperty({ description: '顽固问题数' })
  @Column({ type: 'int', unsigned: true, nullable: false, default: 0, name: 'stubborn_problem_count' })
  stubbornProblemCount: number;

  @ApiProperty({ description: '摘要', required: false })
  @Column({ type: 'text', nullable: true, name: 'summary' })
  summary: string;

  @ApiProperty({ description: '生成人' })
  @Column({ type: 'varchar', length: 100, nullable: true, name: 'generated_by' })
  generatedBy: string;

  @ApiProperty({ description: '生成时间' })
  @Column({ type: 'datetime', nullable: true, name: 'generated_at' })
  generatedAt: Date;

  @ApiProperty({ description: '状态: 0-草稿 1-已发布', default: 0 })
  @Index('idx_status')
  @Column({ type: 'tinyint', unsigned: true, nullable: false, default: 0, name: 'status' })
  status: number;

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn({ type: 'datetime', name: 'created_at' })
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  @UpdateDateColumn({ type: 'datetime', name: 'updated_at' })
  updatedAt: Date;
}
