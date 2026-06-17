import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { NotificationService } from './notification.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { QueryNotificationDto } from './dto/query-notification.dto';
import { Notification } from './entities/notification.entity';
import { PaginatedResult } from '../../common/dto/pagination.dto';

@ApiTags('通知管理')
@Controller('notifications')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Post()
  @ApiOperation({ summary: '创建通知' })
  @ApiResponse({
    status: 201,
    description: '创建成功',
    type: Notification,
  })
  create(@Body() createNotificationDto: CreateNotificationDto): Promise<Notification> {
    return this.notificationService.create(createNotificationDto);
  }

  @Get()
  @ApiOperation({ summary: '分页查询通知列表' })
  @ApiResponse({
    status: 200,
    description: '查询成功',
  })
  findAll(@Query() queryDto: QueryNotificationDto): Promise<PaginatedResult<Notification>> {
    return this.notificationService.findAll(queryDto);
  }

  @Get('unread-count')
  @ApiOperation({ summary: '获取未读通知数量' })
  @ApiResponse({
    status: 200,
    description: '查询成功',
  })
  getUnreadCount(@Query('userId', ParseIntPipe) userId: number): Promise<{ count: number }> {
    return this.notificationService.getUnreadCount(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取通知详情' })
  @ApiParam({ name: 'id', description: '通知ID' })
  @ApiResponse({
    status: 200,
    description: '查询成功',
    type: Notification,
  })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Notification> {
    return this.notificationService.findOne(id);
  }

  @Patch(':id/read')
  @ApiOperation({ summary: '标记通知为已读' })
  @ApiParam({ name: 'id', description: '通知ID' })
  @ApiResponse({
    status: 200,
    description: '操作成功',
    type: Notification,
  })
  markAsRead(@Param('id', ParseIntPipe) id: number): Promise<Notification> {
    return this.notificationService.markAsRead(id);
  }

  @Post('mark-all-read')
  @ApiOperation({ summary: '标记所有通知为已读' })
  @ApiResponse({
    status: 200,
    description: '操作成功',
  })
  markAllAsRead(@Body() data: { userId: number }): Promise<{ updated: number }> {
    return this.notificationService.markAllAsRead(data.userId);
  }

  @Post('push-to-user')
  @ApiOperation({ summary: '向用户推送通知' })
  @ApiResponse({
    status: 201,
    description: '推送成功',
    type: Notification,
  })
  pushToUser(
    @Query('userId', ParseIntPipe) userId: number,
    @Body() createNotificationDto: CreateNotificationDto,
  ): Promise<Notification> {
    return this.notificationService.pushToUser(userId, createNotificationDto);
  }
}
