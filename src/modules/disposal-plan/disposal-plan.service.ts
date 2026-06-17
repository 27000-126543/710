import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, Brackets } from 'typeorm';
import { DisposalPlan } from './entities/disposal-plan.entity';
import { CreateDisposalPlanDto } from './dto/create-disposal-plan.dto';
import { UpdateDisposalPlanDto } from './dto/update-disposal-plan.dto';
import { QueryDisposalPlanDto } from './dto/query-disposal-plan.dto';
import {
  PaginatedResult,
  createPaginatedResult,
} from '../../common/dto/pagination.dto';

@Injectable()
export class DisposalPlanService {
  private readonly logger = new Logger(DisposalPlanService.name);

  constructor(
    @InjectRepository(DisposalPlan)
    private readonly disposalPlanRepository: Repository<DisposalPlan>,
  ) {}

  async create(createDisposalPlanDto: CreateDisposalPlanDto): Promise<DisposalPlan> {
    const plan = this.disposalPlanRepository.create(createDisposalPlanDto);
    return this.disposalPlanRepository.save(plan);
  }

  async findAll(queryDto: QueryDisposalPlanDto): Promise<PaginatedResult<DisposalPlan>> {
    const { page, pageSize, title, category, riskLevel, regionCode, enabled, keyword } = queryDto;
    const skip = queryDto.skip;
    const take = queryDto.take;

    const queryBuilder = this.disposalPlanRepository
      .createQueryBuilder('plan')
      .skip(skip)
      .take(take)
      .orderBy('plan.sort', 'ASC')
      .addOrderBy('plan.id', 'DESC');

    if (title) {
      queryBuilder.andWhere('plan.title LIKE :title', { title: `%${title}%` });
    }

    if (category) {
      queryBuilder.andWhere('plan.category = :category', { category });
    }

    if (riskLevel) {
      queryBuilder.andWhere('plan.riskLevel = :riskLevel', { riskLevel });
    }

    if (regionCode) {
      queryBuilder.andWhere('plan.regionCode = :regionCode', { regionCode });
    }

    if (enabled !== undefined) {
      queryBuilder.andWhere('plan.enabled = :enabled', { enabled });
    }

    if (keyword) {
      queryBuilder.andWhere('plan.keywords LIKE :keyword', { keyword: `%${keyword}%` });
    }

    const [list, total] = await queryBuilder.getManyAndCount();

    return createPaginatedResult(list, total, page, pageSize);
  }

  async findOne(id: number): Promise<DisposalPlan> {
    const plan = await this.disposalPlanRepository.findOne({ where: { id } });
    if (!plan) {
      throw new NotFoundException(`处置预案 ID:${id} 不存在`);
    }
    return plan;
  }

  async update(
    id: number,
    updateDisposalPlanDto: UpdateDisposalPlanDto,
  ): Promise<DisposalPlan> {
    const plan = await this.findOne(id);
    Object.assign(plan, updateDisposalPlanDto);
    return this.disposalPlanRepository.save(plan);
  }

  async remove(id: number): Promise<void> {
    const plan = await this.findOne(id);
    await this.disposalPlanRepository.softRemove(plan);
  }

  async matchPlans(
    keywords: string[],
    category?: string,
    riskLevel?: string,
    regionCode?: string,
  ): Promise<DisposalPlan[]> {
    const queryBuilder = this.disposalPlanRepository
      .createQueryBuilder('plan')
      .where('plan.enabled = 1');

    if (keywords && keywords.length > 0) {
      queryBuilder.andWhere(
        new Brackets((qb) => {
          keywords.forEach((kw, idx) => {
            qb.orWhere(`plan.keywords LIKE :kw_${idx}`, { [`kw_${idx}`]: `%${kw}%` });
          });
        }),
      );
    }

    if (category) {
      queryBuilder.andWhere('plan.category = :category', { category });
    }

    if (riskLevel) {
      queryBuilder.andWhere('plan.riskLevel = :riskLevel', { riskLevel });
    }

    if (regionCode) {
      queryBuilder.andWhere('(plan.regionCode IS NULL OR plan.regionCode = :regionCode)', {
        regionCode,
      });
    }

    queryBuilder.orderBy('plan.sort', 'ASC').addOrderBy('plan.id', 'DESC').take(20);

    return queryBuilder.getMany();
  }
}
