import { Injectable, NotFoundException, Logger, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Brackets } from 'typeorm';
import { Warning } from './entities/warning.entity';
import { CreateWarningDto } from './dto/create-warning.dto';
import { UpdateWarningDto } from './dto/update-warning.dto';
import { QueryWarningDto } from './dto/query-warning.dto';
import {
  PaginatedResult,
  createPaginatedResult,
} from '../../common/dto/pagination.dto';
import { WarningStatusEnum, RiskLevelEnum } from '../../common/enums';

@Injectable()
export class WarningService {
  private readonly logger = new Logger(WarningService.name);

  constructor(
    @InjectRepository(Warning)
    private readonly warningRepository: Repository<Warning>,
  ) {}

  generateWarningNo(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `WARN${year}${month}${day}${hours}${minutes}${seconds}${random}`;
  }

  async create(createWarningDto: CreateWarningDto): Promise<Warning> {
    const warning = this.warningRepository.create(createWarningDto);
    return this.warningRepository.save(warning);
  }

  async findAll(
    queryDto: QueryWarningDto,
  ): Promise<PaginatedResult<Warning>> {
    const { page, pageSize, topicId, regionCode, riskLevel, status, sentiment, startTime, endTime, keyword } = queryDto;
    const skip = queryDto.skip;
    const take = queryDto.take;

    const queryBuilder = this.warningRepository
      .createQueryBuilder('warning')
      .skip(skip)
      .take(take)
      .orderBy('warning.id', 'DESC');

    if (topicId !== undefined) {
      queryBuilder.andWhere('warning.topicId = :topicId', { topicId });
    }

    if (regionCode) {
      queryBuilder.andWhere('warning.regionCode = :regionCode', { regionCode });
    }

    if (riskLevel !== undefined) {
      queryBuilder.andWhere('warning.riskLevel = :riskLevel', { riskLevel });
    }

    if (status !== undefined) {
      queryBuilder.andWhere('warning.status = :status', { status });
    }

    if (sentiment !== undefined) {
      queryBuilder.andWhere('warning.sentiment = :sentiment', { sentiment });
    }

    if (startTime) {
      queryBuilder.andWhere('warning.warningTime >= :startTime', { startTime });
    }

    if (endTime) {
      queryBuilder.andWhere('warning.warningTime <= :endTime', { endTime });
    }

    if (keyword) {
      queryBuilder.andWhere(
        new Brackets((qb) => {
          qb.where('warning.title LIKE :keyword', { keyword: `%${keyword}%` })
            .orWhere('warning.contentSummary LIKE :keyword', { keyword: `%${keyword}%` });
        }),
      );
    }

    const [list, total] = await queryBuilder.getManyAndCount();

    return createPaginatedResult(list, total, page ?? 1, pageSize ?? 10);
  }

  async findOne(id: number): Promise<Warning> {
    const warning = await this.warningRepository.findOne({
      where: { id },
    });
    if (!warning) {
      throw new NotFoundException(`预警 ID:${id} 不存在`);
    }
    return warning;
  }

  async update(
    id: number,
    updateWarningDto: UpdateWarningDto,
  ): Promise<Warning> {
    const warning = await this.findOne(id);
    Object.assign(warning, updateWarningDto);
    return this.warningRepository.save(warning);
  }

  async remove(id: number): Promise<void> {
    const warning = await this.findOne(id);
    await this.warningRepository.softRemove(warning);
  }

  calcHotScore(opinionData: any): number {
    const repostCount = opinionData.repostCount || 0;
    const commentCount = opinionData.commentCount || 0;
    const likeCount = opinionData.likeCount || 0;
    const viewCount = opinionData.viewCount || 0;
    const sourceType = opinionData.sourceType || 7;

    const sourceWeights: Record<number, number> = {
      1: 1.0,
      2: 1.5,
      3: 1.3,
      4: 0.9,
      5: 1.4,
      6: 0.8,
      7: 0.7,
    };

    const weight = sourceWeights[sourceType] || 1.0;

    const hotScore = Math.floor(
      (repostCount * 3 + commentCount * 2 + likeCount * 1 + viewCount * 0.1) * weight,
    );

    return Math.min(hotScore, 9999);
  }

  calcUrgencyScore(opinionData: any): number {
    const publishTime = opinionData.publishTime ? new Date(opinionData.publishTime) : new Date();
    const now = new Date();
    const hoursDiff = Math.max(0, (now.getTime() - publishTime.getTime()) / (1000 * 60 * 60));

    let timeScore = 0;
    if (hoursDiff < 1) timeScore = 40;
    else if (hoursDiff < 6) timeScore = 30;
    else if (hoursDiff < 24) timeScore = 20;
    else if (hoursDiff < 72) timeScore = 10;
    else timeScore = 5;

    const sentiment = opinionData.sentiment || 0;
    const sentimentScore = sentiment < 0 ? 30 : sentiment === 0 ? 10 : 0;

    const involvePeople = opinionData.involvePeople || 0;
    let peopleScore = 0;
    if (involvePeople >= 1000) peopleScore = 30;
    else if (involvePeople >= 100) peopleScore = 20;
    else if (involvePeople >= 10) peopleScore = 10;
    else peopleScore = 0;

    const urgencyScore = timeScore + sentimentScore + peopleScore;

    return Math.min(urgencyScore, 100);
  }

  calcRiskLevel(hotScore: number, urgencyScore: number, sentiment: number): number {
    const totalScore = hotScore * 0.5 + urgencyScore * 0.5;

    let baseLevel: number;
    if (totalScore >= 80) baseLevel = RiskLevelEnum.RED;
    else if (totalScore >= 60) baseLevel = RiskLevelEnum.ORANGE;
    else if (totalScore >= 40) baseLevel = RiskLevelEnum.YELLOW;
    else baseLevel = RiskLevelEnum.BLUE;

    if (sentiment < 0 && baseLevel < RiskLevelEnum.RED) {
      baseLevel = Math.min(baseLevel + 1, RiskLevelEnum.RED);
    }

    return baseLevel;
  }

  async autoAssignDepartment(warning: Warning): Promise<Warning> {
    return warning;
  }

  async generateWarning(opinionData: any): Promise<Warning> {
    if (!opinionData) {
      throw new BadRequestException('舆情数据不能为空');
    }

    const hotScore = this.calcHotScore(opinionData);
    const urgencyScore = this.calcUrgencyScore(opinionData);
    const riskLevel = this.calcRiskLevel(hotScore, urgencyScore, opinionData.sentiment || 0);

    const warning = this.warningRepository.create({
      warningNo: this.generateWarningNo(),
      topicId: opinionData.topicId || null,
      opinionId: opinionData.id || opinionData.opinionId || null,
      title: opinionData.title || '未命名预警',
      contentSummary: opinionData.content || opinionData.contentSummary || null,
      sourceType: opinionData.sourceType || 7,
      sourceName: opinionData.sourceName || null,
      sourceUrl: opinionData.sourceUrl || opinionData.url || null,
      regionCode: opinionData.regionCode || null,
      regionName: opinionData.regionName || null,
      sentiment: opinionData.sentiment ?? 0,
      sentimentScore: opinionData.sentimentScore ?? null,
      hotScore,
      urgencyScore,
      riskLevel,
      publishTime: opinionData.publishTime ? new Date(opinionData.publishTime) : null,
      warningTime: new Date(),
      status: WarningStatusEnum.PENDING_ASSIGN,
      escalated: 0,
      autoEscalateAt: new Date(Date.now() + 30 * 60 * 1000),
    });

    const savedWarning = await this.warningRepository.save(warning);
    return this.autoAssignDepartment(savedWarning);
  }

  async escalateWarning(id: number): Promise<Warning> {
    const warning = await this.findOne(id);

    if (warning.escalated === 1) {
      throw new BadRequestException('该预警已升级');
    }

    warning.escalated = 1;
    warning.escalateTime = new Date();
    warning.status = WarningStatusEnum.UPGRADED;

    this.logger.log(`预警已升级: ${warning.warningNo}`);

    return this.warningRepository.save(warning);
  }

  async checkAndAutoEscalate(): Promise<number> {
    const now = new Date();

    const warnings = await this.warningRepository
      .createQueryBuilder('warning')
      .where('warning.escalated = 0')
      .andWhere('warning.status IN (:...statuses)', {
        statuses: [WarningStatusEnum.PENDING_ASSIGN, WarningStatusEnum.PENDING_ACCEPT],
      })
      .andWhere('warning.autoEscalateAt IS NOT NULL')
      .andWhere('warning.autoEscalateAt <= :now', { now })
      .getMany();

    let count = 0;
    for (const warning of warnings) {
      try {
        await this.escalateWarning(warning.id);
        count++;
      } catch (error) {
        this.logger.error(`自动升级预警失败 ID:${warning.id}`, error.message);
      }
    }

    if (count > 0) {
      this.logger.log(`自动升级 ${count} 条超时预警`);
    }

    return count;
  }

  async statisticsByRegion(startTime?: Date, endTime?: Date): Promise<Array<{ regionCode: string; regionName: string; count: number }>> {
    const queryBuilder = this.warningRepository
      .createQueryBuilder('warning')
      .select('warning.regionCode', 'regionCode')
      .addSelect('warning.regionName', 'regionName')
      .addSelect('COUNT(*)', 'count')
      .where('warning.regionCode IS NOT NULL');

    if (startTime) {
      queryBuilder.andWhere('warning.warningTime >= :startTime', { startTime });
    }

    if (endTime) {
      queryBuilder.andWhere('warning.warningTime <= :endTime', { endTime });
    }

    queryBuilder
      .groupBy('warning.regionCode')
      .addGroupBy('warning.regionName')
      .orderBy('count', 'DESC');

    return queryBuilder.getRawMany();
  }
}
