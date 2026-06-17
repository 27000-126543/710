import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OpinionTrend } from './entities/opinion-trend.entity';
import { QueryTrendDto } from './dto/query-trend.dto';
import {
  PaginatedResult,
  createPaginatedResult,
} from '../../common/dto/pagination.dto';

@Injectable()
export class TrendService {
  private readonly logger = new Logger(TrendService.name);

  constructor(
    @InjectRepository(OpinionTrend)
    private readonly trendRepository: Repository<OpinionTrend>,
  ) {}

  async upsertHourly(
    statHour: Date,
    regionCode: string,
    category: string,
    data: Partial<OpinionTrend>,
  ): Promise<OpinionTrend> {
    const existing = await this.trendRepository.findOne({
      where: { statHour, regionCode, category },
    });

    if (existing) {
      Object.assign(existing, data);
      return this.trendRepository.save(existing);
    }

    const trend = this.trendRepository.create({
      statHour,
      regionCode,
      category,
      totalCount: 0,
      positiveCount: 0,
      neutralCount: 0,
      negativeCount: 0,
      warningCount: 0,
      avgHotScore: '0',
      ...data,
    });
    return this.trendRepository.save(trend);
  }

  async getTrendData(
    startTime: string,
    endTime: string,
    regionCode?: string,
    category?: string,
  ): Promise<OpinionTrend[]> {
    const queryBuilder = this.trendRepository
      .createQueryBuilder('trend')
      .where('trend.statHour >= :startTime', { startTime })
      .andWhere('trend.statHour <= :endTime', { endTime })
      .orderBy('trend.statHour', 'ASC');

    if (regionCode) {
      queryBuilder.andWhere('trend.regionCode = :regionCode', { regionCode });
    }

    if (category) {
      queryBuilder.andWhere('trend.category = :category', { category });
    }

    return queryBuilder.getMany();
  }

  async aggregateByDay(
    startDate: string,
    endDate: string,
    regionCode?: string,
  ): Promise<any[]> {
    const queryBuilder = this.trendRepository
      .createQueryBuilder('trend')
      .select('DATE(trend.statHour)', 'statDate')
      .addSelect('SUM(trend.totalCount)', 'totalCount')
      .addSelect('SUM(trend.positiveCount)', 'positiveCount')
      .addSelect('SUM(trend.neutralCount)', 'neutralCount')
      .addSelect('SUM(trend.negativeCount)', 'negativeCount')
      .addSelect('SUM(trend.warningCount)', 'warningCount')
      .addSelect('AVG(trend.avgHotScore)', 'avgHotScore')
      .where('DATE(trend.statHour) >= :startDate', { startDate })
      .andWhere('DATE(trend.statHour) <= :endDate', { endDate })
      .groupBy('DATE(trend.statHour)')
      .orderBy('statDate', 'ASC');

    if (regionCode) {
      queryBuilder.andWhere('trend.regionCode = :regionCode', { regionCode });
    }

    return queryBuilder.getRawMany();
  }

  async findAll(queryDto: QueryTrendDto): Promise<PaginatedResult<OpinionTrend>> {
    const { page, pageSize, startTime, endTime, regionCode, category } = queryDto;
    const skip = queryDto.skip;
    const take = queryDto.take;

    const queryBuilder = this.trendRepository
      .createQueryBuilder('trend')
      .skip(skip)
      .take(take)
      .orderBy('trend.statHour', 'DESC');

    if (startTime) {
      queryBuilder.andWhere('trend.statHour >= :startTime', { startTime });
    }

    if (endTime) {
      queryBuilder.andWhere('trend.statHour <= :endTime', { endTime });
    }

    if (regionCode) {
      queryBuilder.andWhere('trend.regionCode = :regionCode', { regionCode });
    }

    if (category) {
      queryBuilder.andWhere('trend.category = :category', { category });
    }

    const [list, total] = await queryBuilder.getManyAndCount();

    return createPaginatedResult(list, total, page, pageSize);
  }

  async findOne(id: number): Promise<OpinionTrend> {
    const trend = await this.trendRepository.findOne({ where: { id } });
    if (!trend) {
      throw new Error(`趋势记录 ID:${id} 不存在`);
    }
    return trend;
  }
}
