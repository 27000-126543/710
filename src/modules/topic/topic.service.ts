import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, Brackets } from 'typeorm';
import { Topic } from './entities/topic.entity';
import { CreateTopicDto } from './dto/create-topic.dto';
import { UpdateTopicDto } from './dto/update-topic.dto';
import { QueryTopicDto } from './dto/query-topic.dto';
import {
  PaginatedResult,
  createPaginatedResult,
} from '../../common/dto/pagination.dto';

@Injectable()
export class TopicService {
  private readonly logger = new Logger(TopicService.name);

  constructor(
    @InjectRepository(Topic)
    private readonly topicRepository: Repository<Topic>,
  ) {}

  async create(createTopicDto: CreateTopicDto): Promise<Topic> {
    const topic = this.topicRepository.create(createTopicDto);
    if (!topic.firstAppearAt) {
      topic.firstAppearAt = new Date();
    }
    if (!topic.lastAppearAt) {
      topic.lastAppearAt = new Date();
    }
    return this.topicRepository.save(topic);
  }

  async findAll(queryDto: QueryTopicDto): Promise<PaginatedResult<Topic>> {
    const { page, pageSize, regionCode, category, hotLevel, isStubborn, status, keyword } = queryDto;
    const skip = queryDto.skip;
    const take = queryDto.take;

    const queryBuilder = this.topicRepository
      .createQueryBuilder('topic')
      .skip(skip)
      .take(take)
      .orderBy('topic.hotScore', 'DESC');

    if (regionCode) {
      queryBuilder.andWhere('topic.regionCode = :regionCode', { regionCode });
    }

    if (category) {
      queryBuilder.andWhere('topic.category = :category', { category });
    }

    if (hotLevel !== undefined) {
      queryBuilder.andWhere('topic.hotLevel = :hotLevel', { hotLevel });
    }

    if (isStubborn !== undefined) {
      queryBuilder.andWhere('topic.isStubborn = :isStubborn', { isStubborn });
    }

    if (status !== undefined) {
      queryBuilder.andWhere('topic.status = :status', { status });
    }

    if (keyword) {
      queryBuilder.andWhere(
        new Brackets((qb) => {
          qb.where('topic.title LIKE :keyword', { keyword: `%${keyword}%` })
            .orWhere('topic.summary LIKE :keyword', { keyword: `%${keyword}%` });
        }),
      );
    }

    const [list, total] = await queryBuilder.getManyAndCount();

    return createPaginatedResult(list, total, page, pageSize);
  }

  async findOne(id: number): Promise<Topic> {
    const topic = await this.topicRepository.findOne({
      where: { id },
    });
    if (!topic) {
      throw new NotFoundException(`话题 ID:${id} 不存在`);
    }
    return topic;
  }

  async update(id: number, updateTopicDto: UpdateTopicDto): Promise<Topic> {
    const topic = await this.findOne(id);
    Object.assign(topic, updateTopicDto);
    return this.topicRepository.save(topic);
  }

  async remove(id: number): Promise<void> {
    const topic = await this.findOne(id);
    await this.topicRepository.softRemove(topic);
  }

  async findStubbornList(): Promise<Topic[]> {
    return this.topicRepository.find({
      where: { isStubborn: 1, status: 1 },
      order: { stubbornCount: 'DESC', hotScore: 'DESC' },
    });
  }

  async incrementHot(id: number, score: number): Promise<Topic> {
    const topic = await this.findOne(id);
    topic.hotScore = (topic.hotScore || 0) + score;
    if (topic.hotScore >= 1000) {
      topic.hotLevel = 4;
    } else if (topic.hotScore >= 500) {
      topic.hotLevel = 3;
    } else if (topic.hotScore >= 100) {
      topic.hotLevel = 2;
    } else {
      topic.hotLevel = 1;
    }
    topic.lastAppearAt = new Date();
    return this.topicRepository.save(topic);
  }

  async checkAndMarkStubborn(id: number): Promise<Topic> {
    const topic = await this.findOne(id);
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const queryBuilder = this.topicRepository.createQueryBuilder('topic');
    const repeatCount = await queryBuilder
      .where('topic.title = :title', { title: topic.title })
      .andWhere('topic.lastAppearAt >= :thirtyDaysAgo', { thirtyDaysAgo })
      .andWhere('topic.id != :id', { id })
      .getCount();

    topic.stubbornCount = repeatCount + 1;
    topic.isStubborn = repeatCount >= 3 ? 1 : 0;

    return this.topicRepository.save(topic);
  }

  async suggestPlans(id: number): Promise<{ plans: string[]; confidence: number }> {
    const topic = await this.findOne(id);
    const plans: string[] = [];
    let confidence = 0.5;

    if (topic.isStubborn === 1) {
      plans.push('建立专项工作组，制定长期整改方案');
      plans.push('协调多部门联合处置，形成工作合力');
      confidence += 0.2;
    }

    if (topic.hotLevel >= 3) {
      plans.push('启动应急响应机制，24小时内发布官方通报');
      plans.push('安排专人持续跟踪舆情发展态势');
      confidence += 0.15;
    }

    if (topic.regionCode) {
      plans.push('联系属地政府部门核实情况并协同处置');
      confidence += 0.05;
    }

    if (topic.category) {
      plans.push(`针对${topic.category}类问题，参考历史同类案例处置经验`);
    }

    if (plans.length === 0) {
      plans.push('按照常规舆情处置流程办理');
      plans.push('持续关注事态发展，必要时升级处置级别');
    }

    return {
      plans,
      confidence: Math.min(confidence, 1),
    };
  }
}
