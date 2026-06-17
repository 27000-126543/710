import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Department } from '../../department/entities/department.entity';
import { Role } from '../../role/entities/role.entity';

@Entity('users')
export class User {
  @ApiProperty({ description: '用户ID' })
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @ApiProperty({ description: '用户名' })
  @Column({ type: 'varchar', length: 50, unique: true })
  username: string;

  @Column({ type: 'varchar', length: 255 })
  password: string;

  @ApiProperty({ description: '真实姓名' })
  @Column({ type: 'varchar', length: 50, name: 'real_name' })
  realName: string;

  @ApiProperty({ description: '手机号', required: false })
  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string;

  @ApiProperty({ description: '邮箱', required: false })
  @Column({ type: 'varchar', length: 100, nullable: true })
  email: string;

  @ApiProperty({ description: '头像', required: false })
  @Column({ type: 'varchar', length: 500, nullable: true })
  avatar: string;

  @ApiProperty({ description: '所属部门ID', required: false })
  @Column({ type: 'bigint', unsigned: true, name: 'department_id', nullable: true })
  departmentId: number;

  @ApiProperty({ description: '角色ID', required: false })
  @Column({ type: 'bigint', unsigned: true, name: 'role_id', nullable: true })
  roleId: number;

  @ApiProperty({ description: '状态: 0-禁用 1-启用', default: 1 })
  @Column({ type: 'tinyint', unsigned: true, default: 1 })
  status: number;

  @ApiProperty({ description: '最后登录时间', required: false })
  @Column({ type: 'datetime', name: 'last_login_at', nullable: true })
  lastLoginAt: Date;

  @ApiProperty({ description: '最后登录IP', required: false })
  @Column({ type: 'varchar', length: 50, name: 'last_login_ip', nullable: true })
  lastLoginIp: string;

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn({ type: 'datetime', name: 'created_at' })
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  @UpdateDateColumn({ type: 'datetime', name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ type: 'datetime', name: 'deleted_at', nullable: true })
  deletedAt: Date;

  @ManyToOne(() => Department)
  @JoinColumn({ name: 'department_id' })
  department: Department;

  @ManyToOne(() => Role)
  @JoinColumn({ name: 'role_id' })
  role: Role;
}
