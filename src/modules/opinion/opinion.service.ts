import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types, FilterQuery } from 'mongoose';
import { Opinion, OpinionDocument } from '../../database/mongodb/opinion.schema';
import { CreateOpinionDto } from './dto/create-opinion.dto';
import { QueryOpinionDto } from './dto/query-opinion.dto';
import {
  PaginatedResult,
  createPaginatedResult,
} from '../../common/dto/pagination.dto';

@Injectable()
export class OpinionService {
  private readonly logger = new Logger(OpinionService.name);

  constructor(
    @InjectModel(Opinion.name)
    private readonly opinionModel: Model<OpinionDocument>,
  ) {}

  async create(createOpinionDto: CreateOpinionDto): Promise<Opinion> {
    const createdOpinion = new this.opinionModel({
      ...createOpinionDto,
      publishTime: new Date(createOpinionDto.publishTime),
      crawledAt: new Date(),
    });
    return createdOpinion.save();
  }

  async batchCreate(createOpinionDtos: CreateOpinionDto[]): Promise<{ insertedCount: number; items: Opinion[] }> {
    const docs = createOpinionDtos.map((dto) => ({
      ...dto,
      publishTime: new Date(dto.publishTime),
      crawledAt: new Date(),
    }));
    const result = await this.opinionModel.insertMany(docs);
    return {
      insertedCount: result.length,
      items: result as unknown as Opinion[],
    };
  }

  async findAll(queryDto: QueryOpinionDto): Promise<PaginatedResult<Opinion>> {
    const { page, pageSize, sourceType, regionCode, topicId, keyword, startTime, endTime } = queryDto;
    const skip = queryDto.skip;
    const take = queryDto.take;

    const filter: FilterQuery<OpinionDocument> = {};

    if (sourceType !== undefined) {
      filter.sourceType = sourceType;
    }

    if (regionCode) {
      filter.regionCode = regionCode;
    }

    if (topicId) {
      filter.topicId = new Types.ObjectId(topicId);
    }

    if (keyword) {
      filter.$text = { $search: keyword };
    }

    if (startTime || endTime) {
      filter.publishTime = {};
      if (startTime) {
        filter.publishTime.$gte = new Date(startTime);
      }
      if (endTime) {
        filter.publishTime.$lte = new Date(endTime);
      }
    }

    const [list, total] = await Promise.all([
      this.opinionModel
        .find(filter)
        .sort({ publishTime: -1 })
        .skip(skip)
        .limit(take)
        .exec(),
      this.opinionModel.countDocuments(filter).exec(),
    ]);

    return createPaginatedResult(list as unknown as Opinion[], total, page, pageSize);
  }

  async findOne(id: string): Promise<Opinion> {
    const opinion = await this.opinionModel.findById(id).exec();
    if (!opinion) {
      throw new NotFoundException(`舆情 ID:${id} 不存在`);
    }
    return opinion as unknown as Opinion;
  }

  async remove(id: string): Promise<void> {
    const result = await this.opinionModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`舆情 ID:${id} 不存在`);
    }
  }

  async countByCondition(queryDto: Partial<QueryOpinionDto>): Promise<{ count: number; bySourceType: Record<string, number>; byRegion: Record<string, number> }> {
    const { sourceType, regionCode, topicId, startTime, endTime } = queryDto;

    const filter: FilterQuery<OpinionDocument> = {};

    if (sourceType !== undefined) {
      filter.sourceType = sourceType;
    }

    if (regionCode) {
      filter.regionCode = regionCode;
    }

    if (topicId) {
      filter.topicId = new Types.ObjectId(topicId);
    }

    if (startTime || endTime) {
      filter.publishTime = {};
      if (startTime) {
        filter.publishTime.$gte = new Date(startTime);
      }
      if (endTime) {
        filter.publishTime.$lte = new Date(endTime);
      }
    }

    const [count, bySourceTypeResult, byRegionResult] = await Promise.all([
      this.opinionModel.countDocuments(filter).exec(),
      this.opinionModel.aggregate([
        { $match: filter },
        { $group: { _id: '$sourceType', count: { $sum: 1 } } },
      ]).exec(),
      this.opinionModel.aggregate([
        { $match: { ...filter, regionCode: { $exists: true, $ne: '' } } },
        { $group: { _id: '$regionCode', count: { $sum: 1 } } },
      ]).exec(),
    ]);

    const bySourceType: Record<string, number> = {};
    bySourceTypeResult.forEach((item) => {
      bySourceType[String(item._id)] = item.count;
    });

    const byRegion: Record<string, number> = {};
    byRegionResult.forEach((item) => {
      byRegion[String(item._id)] = item.count;
    });

    return { count, bySourceType, byRegion };
  }
}
