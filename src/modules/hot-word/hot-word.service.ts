import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HotWord } from './entities/hot-word.entity';
import { CreateHotWordDto } from './dto/create-hot-word.dto';
import { QueryHotWordDto } from './dto/query-hot-word.dto';
import {
  PaginatedResult,
  createPaginatedResult,
} from '../../common/dto/pagination.dto';
import * as crypto from 'crypto';

@Injectable()
export class HotWordService {
  private readonly logger = new Logger(HotWordService.name);

  constructor(
    @InjectRepository(HotWord)
    private readonly hotWordRepository: Repository<HotWord>,
  ) {}

  static computeWordHash(word: string): string {
    return crypto.createHash('md5').update(word).digest('hex');
  }

  async create(createHotWordDto: CreateHotWordDto): Promise<HotWord> {
    const hotWord = this.hotWordRepository.create(createHotWordDto);
    return this.hotWordRepository.save(hotWord);
  }

  async upsert(createHotWordDto: CreateHotWordDto): Promise<HotWord> {
    const { wordHash, statDate, regionCode, count } = createHotWordDto;
    const existing = await this.hotWordRepository.findOne({
      where: { wordHash, statDate, regionCode },
    });
    if (existing) {
      existing.count += count || 1;
      if (createHotWordDto.category) existing.category = createHotWordDto.category;
      if (createHotWordDto.sentiment) existing.sentiment = createHotWordDto.sentiment;
      return this.hotWordRepository.save(existing);
    }
    return this.create(createHotWordDto);
  }

  async batchUpsert(items: CreateHotWordDto[]): Promise<HotWord[]> {
    const results: HotWord[] = [];
    for (const item of items) {
      const result = await this.upsert(item);
      results.push(result);
    }
    return results;
  }

  async findAll(queryDto: QueryHotWordDto): Promise<PaginatedResult<HotWord>> {
    const { page, pageSize, statDate, regionCode, category, topN } = queryDto;
    const skip = queryDto.skip;
    const take = topN || queryDto.take;

    const queryBuilder = this.hotWordRepository
      .createQueryBuilder('hotWord')
      .skip(skip)
      .take(take)
      .orderBy('hotWord.count', 'DESC');

    if (statDate) {
      queryBuilder.andWhere('hotWord.statDate = :statDate', { statDate });
    }

    if (regionCode) {
      queryBuilder.andWhere('hotWord.regionCode = :regionCode', { regionCode });
    }

    if (category) {
      queryBuilder.andWhere('hotWord.category = :category', { category });
    }

    const [list, total] = await queryBuilder.getManyAndCount();

    return createPaginatedResult(list, total, page, pageSize);
  }

  async findHotWords(
    statDate: string,
    regionCode?: string,
    topN: number = 50,
  ): Promise<HotWord[]> {
    const queryBuilder = this.hotWordRepository
      .createQueryBuilder('hotWord')
      .where('hotWord.statDate = :statDate', { statDate })
      .orderBy('hotWord.count', 'DESC')
      .take(topN);

    if (regionCode) {
      queryBuilder.andWhere('hotWord.regionCode = :regionCode', { regionCode });
    }

    return queryBuilder.getMany();
  }

  async findOne(id: number): Promise<HotWord> {
    const hotWord = await this.hotWordRepository.findOne({
      where: { id },
    });
    if (!hotWord) {
      throw new NotFoundException(`热词 ID:${id} 不存在`);
    }
    return hotWord;
  }

  async remove(id: number): Promise<void> {
    const hotWord = await this.findOne(id);
    await this.hotWordRepository.remove(hotWord);
  }

  async calcTrend(statDate: string, regionCode?: string): Promise<void> {
    const currentDate = new Date(statDate);
    const prevDate = new Date(currentDate);
    prevDate.setDate(prevDate.getDate() - 1);
    const prevDateStr = prevDate.toISOString().split('T')[0];

    const currentWords = await this.findHotWords(statDate, regionCode, 1000);
    const prevWords = await this.findHotWords(prevDateStr, regionCode, 1000);

    const prevMap = new Map<string, number>();
    for (const pw of prevWords) {
      prevMap.set(pw.wordHash, pw.count);
    }

    for (const cw of currentWords) {
      const prevCount = prevMap.get(cw.wordHash) || 0;
      let trend = 0;
      if (cw.count > prevCount) {
        trend = 1;
      } else if (cw.count < prevCount) {
        trend = -1;
      }
      cw.trend = trend;
      await this.hotWordRepository.save(cw);
    }

    this.logger.log(
      `趋势计算完成: statDate=${statDate}, regionCode=${regionCode || 'all'}, count=${currentWords.length}`,
    );
  }
}
