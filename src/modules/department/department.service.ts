import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, In } from 'typeorm';
import { Department } from './entities/department.entity';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';
import { QueryDepartmentDto } from './dto/query-department.dto';

@Injectable()
export class DepartmentService {
  constructor(
    @InjectRepository(Department)
    private readonly departmentRepository: Repository<Department>,
  ) {}

  async create(createDepartmentDto: CreateDepartmentDto): Promise<Department> {
    const existingDept = await this.departmentRepository.findOne({
      where: { code: createDepartmentDto.code },
      withDeleted: true,
    });
    if (existingDept) {
      throw new BadRequestException('部门编码已存在');
    }

    if (createDepartmentDto.parentId) {
      const parent = await this.departmentRepository.findOne({
        where: { id: createDepartmentDto.parentId },
      });
      if (!parent) {
        throw new BadRequestException('上级部门不存在');
      }
    }

    const department = this.departmentRepository.create(createDepartmentDto);
    return this.departmentRepository.save(department);
  }

  async findAll(query: QueryDepartmentDto) {
    const { page = 1, pageSize = 10, name, code, level, status } = query;
    const skip = (page - 1) * pageSize;

    const where: any = {};
    if (name) {
      where.name = Like(`%${name}%`);
    }
    if (code) {
      where.code = Like(`%${code}%`);
    }
    if (level !== undefined) {
      where.level = level;
    }
    if (status !== undefined) {
      where.status = status;
    }

    const [list, total] = await this.departmentRepository.findAndCount({
      where,
      order: { sort: 'ASC', createdAt: 'DESC' },
      skip,
      take: pageSize,
    });

    return {
      list,
      total,
      page,
      pageSize,
    };
  }

  async findTree(status?: number): Promise<Department[]> {
    const where: any = {};
    if (status !== undefined) {
      where.status = status;
    }

    const allDepts = await this.departmentRepository.find({
      where,
      order: { sort: 'ASC', createdAt: 'DESC' },
    });

    return this.buildTree(allDepts);
  }

  private buildTree(departments: Department[]): Department[] {
    const deptMap = new Map<number, Department>();
    const roots: Department[] = [];

    for (const dept of departments) {
      deptMap.set(dept.id, { ...dept, children: [] });
    }

    for (const dept of departments) {
      const node = deptMap.get(dept.id)!;
      if (dept.parentId && deptMap.has(dept.parentId)) {
        const parent = deptMap.get(dept.parentId)!;
        if (!parent.children) {
          parent.children = [];
        }
        parent.children.push(node);
      } else {
        roots.push(node);
      }
    }

    return roots;
  }

  async findAllSimple() {
    return this.departmentRepository.find({
      where: { status: 1 },
      order: { sort: 'ASC' },
    });
  }

  async getDescendantIds(id: number): Promise<number[]> {
    const allDepts = await this.departmentRepository.find({
      select: ['id', 'parentId'],
    });
    const ids: number[] = [];
    const findChildren = (parentId: number) => {
      for (const dept of allDepts) {
        if (dept.parentId === parentId) {
          ids.push(dept.id);
          findChildren(dept.id);
        }
      }
    };
    ids.push(id);
    findChildren(id);
    return ids;
  }

  async findOne(id: number): Promise<Department> {
    const department = await this.departmentRepository.findOne({
      where: { id },
      relations: ['parent'],
    });
    if (!department) {
      throw new NotFoundException('部门不存在');
    }
    return department;
  }

  async update(id: number, updateDepartmentDto: UpdateDepartmentDto): Promise<Department> {
    const department = await this.findOne(id);

    if (updateDepartmentDto.code && updateDepartmentDto.code !== department.code) {
      const existingDept = await this.departmentRepository.findOne({
        where: { code: updateDepartmentDto.code },
        withDeleted: true,
      });
      if (existingDept) {
        throw new BadRequestException('部门编码已存在');
      }
    }

    if (updateDepartmentDto.parentId !== undefined) {
      if (updateDepartmentDto.parentId === id) {
        throw new BadRequestException('上级部门不能是自己');
      }
      if (updateDepartmentDto.parentId) {
        const descendantIds = await this.getDescendantIds(id);
        if (descendantIds.includes(updateDepartmentDto.parentId)) {
          throw new BadRequestException('上级部门不能是自己的下级部门');
        }
        const parent = await this.departmentRepository.findOne({
          where: { id: updateDepartmentDto.parentId },
        });
        if (!parent) {
          throw new BadRequestException('上级部门不存在');
        }
      }
    }

    await this.departmentRepository.update(id, updateDepartmentDto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const department = await this.findOne(id);
    const childrenCount = await this.departmentRepository.count({
      where: { parentId: id },
    });
    if (childrenCount > 0) {
      throw new BadRequestException('该部门下存在子部门，无法删除');
    }
    await this.departmentRepository.softDelete(id);
  }
}
