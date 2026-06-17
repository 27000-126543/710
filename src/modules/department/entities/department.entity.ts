import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('departments')
export class Department {
  @ApiProperty({ description: '部门ID' })
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @ApiProperty({ description: '部门名称' })
  @Column({ type: 'varchar', length: 100 })
  name: string;

  @ApiProperty({ description: '部门编码' })
  @Column({ type: 'varchar', length: 50, unique: true })
  code: string;

  @ApiProperty({ description: '上级部门ID', required: false })
  @Column({ type: 'bigint', unsigned: true, name: 'parent_id', nullable: true })
  parentId: number;

  @ApiProperty({ description: '所属行政区划代码', required: false })
  @Column({ type: 'varchar', length: 20, name: 'region_code', nullable: true })
  regionCode: string;

  @ApiProperty({ description: '所属行政区划名称', required: false })
  @Column({ type: 'varchar', length: 100, name: 'region_name', nullable: true })
  regionName: string;

  @ApiProperty({ description: '部门层级: 1-市级 2-区级 3-街道级', default: 1 })
  @Column({ type: 'tinyint', unsigned: true, default: 1 })
  level: number;

  @ApiProperty({ description: '排序', default: 0 })
  @Column({ type: 'int', unsigned: true, default: 0 })
  sort: number;

  @ApiProperty({ description: '状态: 0-禁用 1-启用', default: 1 })
  @Column({ type: 'tinyint', unsigned: true, default: 1 })
  status: number;

  @ApiProperty({ description: '联系人', required: false })
  @Column({ type: 'varchar', length: 50, name: 'contact_name', nullable: true })
  contactName: string;

  @ApiProperty({ description: '联系电话', required: false })
  @Column({ type: 'varchar', length: 20, name: 'contact_phone', nullable: true })
  contactPhone: string;

  @ApiProperty({ description: '职责描述', required: false })
  @Column({ type: 'varchar', length: 500, nullable: true })
  description: string;

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn({ type: 'datetime', name: 'created_at' })
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  @UpdateDateColumn({ type: 'datetime', name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ type: 'datetime', name: 'deleted_at', nullable: true })
  deletedAt: Date;

  @ManyToOne(() => Department, (department) => department.children, { nullable: true })
  @JoinColumn({ name: 'parent_id' })
  parent: Department;

  @OneToMany(() => Department, (department) => department.parent)
  children: Department[];
}
