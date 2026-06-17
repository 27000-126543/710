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
import { DisposalPlanService } from './disposal-plan.service';
import { CreateDisposalPlanDto } from './dto/create-disposal-plan.dto';
import { UpdateDisposalPlanDto } from './dto/update-disposal-plan.dto';
import { QueryDisposalPlanDto } from './dto/query-disposal-plan.dto';
import { DisposalPlan } from './entities/disposal-plan.entity';
import { PaginatedResult } from '../../common/dto/pagination.dto';

@ApiTags('处置预案')
@Controller('disposal-plans')
export class DisposalPlanController {
  constructor(private readonly disposalPlanService: DisposalPlanService) {}

  @Post()
  @ApiOperation({ summary: '创建处置预案' })
  @ApiResponse({
    status: 201,
    description: '创建成功',
    type: DisposalPlan,
  })
  create(@Body() createDisposalPlanDto: CreateDisposalPlanDto): Promise<DisposalPlan> {
    return this.disposalPlanService.create(createDisposalPlanDto);
  }

  @Get()
  @ApiOperation({ summary: '分页查询处置预案列表' })
  @ApiResponse({
    status: 200,
    description: '查询成功',
  })
  findAll(
    @Query() queryDto: QueryDisposalPlanDto,
  ): Promise<PaginatedResult<DisposalPlan>> {
    return this.disposalPlanService.findAll(queryDto);
  }

  @Get('match')
  @ApiOperation({ summary: '匹配处置预案建议' })
  @ApiResponse({
    status: 200,
    description: '匹配成功',
  })
  matchPlans(
    @Query('keywords') keywords: string,
    @Query('category') category?: string,
    @Query('riskLevel') riskLevel?: string,
    @Query('regionCode') regionCode?: string,
  ): Promise<DisposalPlan[]> {
    const kwList = keywords ? keywords.split(',').filter(Boolean) : [];
    return this.disposalPlanService.matchPlans(kwList, category, riskLevel, regionCode);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取处置预案详情' })
  @ApiParam({ name: 'id', description: '预案ID' })
  @ApiResponse({
    status: 200,
    description: '查询成功',
    type: DisposalPlan,
  })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<DisposalPlan> {
    return this.disposalPlanService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新处置预案' })
  @ApiParam({ name: 'id', description: '预案ID' })
  @ApiResponse({
    status: 200,
    description: '更新成功',
    type: DisposalPlan,
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDisposalPlanDto: UpdateDisposalPlanDto,
  ): Promise<DisposalPlan> {
    return this.disposalPlanService.update(id, updateDisposalPlanDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '删除处置预案(软删除)' })
  @ApiParam({ name: 'id', description: '预案ID' })
  @ApiResponse({
    status: 204,
    description: '删除成功',
  })
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.disposalPlanService.remove(id);
  }
}
