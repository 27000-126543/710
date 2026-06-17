import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('hot_words')
@Index('uk_word_stat_region', ['wordHash', 'statDate', 'regionCode'], { unique: true })
export class HotWord {
  @ApiProperty({ description: '主键ID' })
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @ApiProperty({ description: '热词' })
  @Column({ type: 'varchar', length: 200, nullable: false, name: 'word' })
  word: string;

  @ApiProperty({ description: '热词哈希(32位)' })
  @Index('idx_word_hash')
  @Column({ type: 'char', length: 32, nullable: false, name: 'word_hash' })
  wordHash: string;

  @ApiProperty({ description: '出现频次' })
  @Index('idx_count')
  @Column({ type: 'int', unsigned: true, nullable: false, default: 0, name: 'count' })
  count: number;

  @ApiProperty({ description: '分类' })
  @Index('idx_category')
  @Column({ type: 'varchar', length: 50, nullable: true, name: 'category' })
  category: string;

  @ApiProperty({ description: '区域编码' })
  @Index('idx_region_code')
  @Column({ type: 'varchar', length: 20, nullable: true, name: 'region_code' })
  regionCode: string;

  @ApiProperty({ description: '统计日期' })
  @Index('idx_stat_date')
  @Column({ type: 'date', nullable: false, name: 'stat_date' })
  statDate: string;

  @ApiProperty({ description: '情感倾向: positive/neutral/negative', required: false })
  @Column({ type: 'varchar', length: 20, nullable: true, name: 'sentiment' })
  sentiment: string;

  @ApiProperty({ description: '趋势: -1-下降 0-平稳 1-上升', enum: [-1, 0, 1] })
  @Column({ type: 'tinyint', nullable: false, default: 0, name: 'trend' })
  trend: number;

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn({ type: 'datetime', name: 'created_at' })
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  @UpdateDateColumn({ type: 'datetime', name: 'updated_at' })
  updatedAt: Date;
}
