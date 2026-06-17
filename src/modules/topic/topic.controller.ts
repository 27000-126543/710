import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { TopicService } from './topic.service';
import { CreateTopicDto } from './dto/create-topic.dto';
import { UpdateTopicDto } from './dto/update-topic.dto';
import { QueryTopicDto } from './dto/query-topic.dto';
import { Topic } from './entities/topic.entity';
import { PaginatedResult } from '../../common/dto/pagination.dto';

@ApiTags('话题管理')
@Controller('topics')
export class TopicController {
  constructor(private readonly topicService: TopicService) {}

  @Post()
  @ApiOperation({ summary: '创建话题' })
  @ApiResponse({
    status: 201,
    description: '创建成功',
    type: Topic,
  })
  create(@Body() createTopicDto: CreateTopicDto): Promise<Topic> {
    return this.topicService.create(createTopicDto);
  }

  @Get()
  @ApiOperation({ summary: '分页查询话题列表' })
  @ApiResponse({
    status: 200,
    description: '查询成功',
  })
  findAll(@Query() queryDto: QueryTopicDto): Promise<PaginatedResult<Topic>> {
    return this.topicService.findAll(queryDto);
  }

  @Get('stubborn')
  @ApiOperation({ summary: '获取顽固问题列表' })
  @ApiResponse({
    status: 200,
    description: '查询成功',
    type: [Topic],
  })
  findStubbornList(): Promise<Topic[]> {
    return this.topicService.findStubbornList();
  }

  @Get(':id')
  @ApiOperation({ summary: '获取话题详情' })
  @ApiParam({ name: 'id', description: '话题ID' })
  @ApiResponse({
    status: 200,
    description: '查询成功',
    type: Topic,
  })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Topic> {
    return this.topicService.findOne(id);
  }

  @Get(':id/suggest-plans')
  @ApiOperation({ summary: '获取处置预案建议' })
  @ApiParam({ name: 'id', description: '话题ID' })
  @ApiResponse({
    status: 200,
    description: '获取成功',
  })
  suggestPlans(@Param('id', ParseIntPipe) id: number): Promise<{ plans: string[]; confidence: number }> {
    return this.topicService.suggestPlans(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新话题' })
  @ApiParam({ name: 'id', description: '话题ID' })
  @ApiResponse({
    status: 200,
    description: '更新成功',
    type: Topic,
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateTopicDto: UpdateTopicDto,
  ): Promise<Topic> {
    return this.topicService.update(id, updateTopicDto);
  }

  @Patch(':id/increment-hot')
  @ApiOperation({ summary: '增加话题热度' })
  @ApiParam({ name: 'id', description: '话题ID' })
  @ApiResponse({
    status: 200,
    description: '操作成功',
    type: Topic,
  })
  incrementHot(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: { score: number },
  ): Promise<Topic> {
    return this.topicService.incrementHot(id, data.score);
  }

  @Patch(':id/check-stubborn')
  @ApiOperation({ summary: '检测并标记顽固问题' })
  @ApiParam({ name: 'id', description: '话题ID' })
  @ApiResponse({
    status: 200,
    description: '操作成功',
    type: Topic,
  })
  checkAndMarkStubborn(@Param('id', ParseIntPipe) id: number): Promise<Topic> {
    return this.topicService.checkAndMarkStubborn(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '删除话题(软删除)' })
  @ApiParam({ name: 'id', description: '话题ID' })
  @ApiResponse({
    status: 204,
    description: '删除成功',
  })
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.topicService.remove(id);
  }
}
