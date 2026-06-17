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

@Entity('disposal_plans')
export class DisposalPlan {
  @ApiProperty({ description: '主键ID' })
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @ApiProperty({ description: '预案标题' })
  @Column({ type: 'varchar', length: 200, nullable: false, name: 'title' })
  title: string;

  @ApiProperty({ description: '分类' })
  @Index('idx_category')
  @Column({ type: 'varchar', length: 50, nullable: true, name: 'category' })
  category: string;

  @ApiProperty({ description: '风险等级' })
  @Index('idx_risk_level')
  @Column({ type: 'varchar', length: 20, nullable: true, name: 'risk_level' })
  riskLevel: string;

  @ApiProperty({ description: '区域编码' })
  @Index('idx_region_code')
  @Column({ type: 'varchar', length: 20, nullable: true, name: 'region_code' })
  regionCode: string;

  @ApiProperty({ description: '处置内容' })
  @Column({ type: 'text', nullable: true, name: 'content' })
  content: string;

  @ApiProperty({ description: '处置步骤(JSON)', type: 'object', required: false })
  @Column({ type: 'json', nullable: true, name: 'steps' })
  steps: Record<string, any>;

  @ApiProperty({ description: '责任部门ID', required: false })
  @Column({ type: 'bigint', unsigned: true, nullable: true, name: 'responsible_department_id' })
  responsibleDepartmentId: number;

  @ApiProperty({ description: '关键词(逗号分隔)', required: false })
  @Column({ type: 'varchar', length: 500, nullable: true, name: 'keywords' })
  keywords: string;

  @ApiProperty({ description: '是否启用: 0-否 1-是', default: 1 })
  @Index('idx_enabled')
  @Column({ type: 'tinyint', unsigned: true, nullable: false, default: 1, name: 'enabled' })
  enabled: number;

  @ApiProperty({ description: '排序', default: 0 })
  @Column({ type: 'int', nullable: false, default: 0, name: 'sort' })
  sort: number;

  @ApiProperty({ description: '创建人', required: false })
  @Column({ type: 'varchar', length: 100, nullable: true, name: 'created_by' })
  createdBy: string;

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
