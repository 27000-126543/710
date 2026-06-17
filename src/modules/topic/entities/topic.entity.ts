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
import { HotLevelEnum } from '../../../common/enums';

@Entity('topics')
export class Topic {
  @ApiProperty({ description: '主键ID' })
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @ApiProperty({ description: '话题标题' })
  @Index('idx_title')
  @Column({ type: 'varchar', length: 500, nullable: false })
  title: string;

  @ApiProperty({ description: '关键词(JSON数组)', required: false, type: 'object' })
  @Column({ type: 'json', nullable: true })
  keywords: string[];

  @ApiProperty({ description: '分类', required: false })
  @Index('idx_category')
  @Column({ type: 'varchar', length: 100, nullable: true })
  category: string;

  @ApiProperty({ description: '区域编码', required: false })
  @Index('idx_region_code')
  @Column({ type: 'varchar', length: 50, nullable: true, name: 'region_code' })
  regionCode: string;

  @ApiProperty({ description: '区域名称', required: false })
  @Column({ type: 'varchar', length: 200, nullable: true, name: 'region_name' })
  regionName: string;

  @ApiProperty({ description: '热度分值', default: 0 })
  @Index('idx_hot_score')
  @Column({ type: 'int', unsigned: true, nullable: false, default: 0, name: 'hot_score' })
  hotScore: number;

  @ApiProperty({
    description: '热度等级: 1-低 2-中 3-高 4-极高',
    enum: HotLevelEnum,
  })
  @Index('idx_hot_level')
  @Column({ type: 'tinyint', unsigned: true, nullable: false, default: 1, name: 'hot_level' })
  hotLevel: number;

  @ApiProperty({ description: '关联舆情数量', default: 0 })
  @Column({ type: 'int', unsigned: true, nullable: false, default: 0, name: 'related_count' })
  relatedCount: number;

  @ApiProperty({ description: '首次出现时间', required: false })
  @Index('idx_first_appear_at')
  @Column({ type: 'datetime', nullable: true, name: 'first_appear_at' })
  firstAppearAt: Date;

  @ApiProperty({ description: '最后出现时间', required: false })
  @Index('idx_last_appear_at')
  @Column({ type: 'datetime', nullable: true, name: 'last_appear_at' })
  lastAppearAt: Date;

  @ApiProperty({ description: '摘要', required: false })
  @Column({ type: 'text', nullable: true })
  summary: string;

  @ApiProperty({ description: '是否顽固问题: 0-否 1-是', default: 0 })
  @Index('idx_is_stubborn')
  @Column({ type: 'tinyint', unsigned: true, nullable: false, default: 0, name: 'is_stubborn' })
  isStubborn: number;

  @ApiProperty({ description: '顽固重复次数', default: 0 })
  @Column({ type: 'int', unsigned: true, nullable: false, default: 0, name: 'stubborn_count' })
  stubbornCount: number;

  @ApiProperty({ description: '深度分析(JSON)', required: false, type: 'object' })
  @Column({ type: 'json', nullable: true, name: 'deep_analysis' })
  deepAnalysis: Record<string, any>;

  @ApiProperty({ description: '状态: 0-禁用 1-启用', default: 1 })
  @Index('idx_status')
  @Column({ type: 'tinyint', unsigned: true, nullable: false, default: 1 })
  status: number;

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
