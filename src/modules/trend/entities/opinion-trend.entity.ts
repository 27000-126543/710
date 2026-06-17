import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('opinion_trends')
@Index('uk_stat_hour_region_category', ['statHour', 'regionCode', 'category'], { unique: true })
export class OpinionTrend {
  @ApiProperty({ description: '主键ID' })
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @ApiProperty({ description: '统计小时(整点)' })
  @Index('idx_stat_hour')
  @Column({ type: 'datetime', nullable: false, name: 'stat_hour' })
  statHour: Date;

  @ApiProperty({ description: '区域编码' })
  @Index('idx_region_code')
  @Column({ type: 'varchar', length: 20, nullable: true, name: 'region_code' })
  regionCode: string;

  @ApiProperty({ description: '分类' })
  @Index('idx_category')
  @Column({ type: 'varchar', length: 50, nullable: true, name: 'category' })
  category: string;

  @ApiProperty({ description: '舆情总数' })
  @Column({ type: 'int', unsigned: true, nullable: false, default: 0, name: 'total_count' })
  totalCount: number;

  @ApiProperty({ description: '正面舆情数' })
  @Column({ type: 'int', unsigned: true, nullable: false, default: 0, name: 'positive_count' })
  positiveCount: number;

  @ApiProperty({ description: '中性舆情数' })
  @Column({ type: 'int', unsigned: true, nullable: false, default: 0, name: 'neutral_count' })
  neutralCount: number;

  @ApiProperty({ description: '负面舆情数' })
  @Column({ type: 'int', unsigned: true, nullable: false, default: 0, name: 'negative_count' })
  negativeCount: number;

  @ApiProperty({ description: '预警数' })
  @Column({ type: 'int', unsigned: true, nullable: false, default: 0, name: 'warning_count' })
  warningCount: number;

  @ApiProperty({ description: '平均热度分数' })
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: false, default: 0, name: 'avg_hot_score' })
  avgHotScore: string;

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn({ type: 'datetime', name: 'created_at' })
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  @UpdateDateColumn({ type: 'datetime', name: 'updated_at' })
  updatedAt: Date;
}
