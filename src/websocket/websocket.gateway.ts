import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  Logger,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: '/',
})
export class WebsocketGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  private readonly logger = new Logger(WebsocketGateway.name);

  @WebSocketServer()
  server: Server;

  private readonly userSockets = new Map<number, Set<string>>();
  private readonly departmentSockets = new Map<number, Set<string>>();
  private readonly socketUserMap = new Map<string, { userId: number; departmentId: number }>();

  afterInit(server: Server) {
    this.logger.log('WebSocket Gateway 初始化完成');
  }

  handleConnection(client: Socket) {
    const userId = client.handshake.query.userId as string;
    const departmentId = client.handshake.query.departmentId as string;

    if (userId) {
      const uid = parseInt(userId, 10);
      const did = departmentId ? parseInt(departmentId, 10) : null;

      if (!this.userSockets.has(uid)) {
        this.userSockets.set(uid, new Set());
      }
      this.userSockets.get(uid).add(client.id);

      if (did) {
        if (!this.departmentSockets.has(did)) {
          this.departmentSockets.set(did, new Set());
        }
        this.departmentSockets.get(did).add(client.id);
      }

      this.socketUserMap.set(client.id, { userId: uid, departmentId: did });
      this.logger.log(`用户连接: userId=${uid}, departmentId=${did}, socketId=${client.id}`);
    } else {
      this.logger.log(`匿名用户连接: socketId=${client.id}`);
    }
  }

  handleDisconnect(client: Socket) {
    const userInfo = this.socketUserMap.get(client.id);
    if (userInfo) {
      const { userId, departmentId } = userInfo;

      const userSet = this.userSockets.get(userId);
      if (userSet) {
        userSet.delete(client.id);
        if (userSet.size === 0) {
          this.userSockets.delete(userId);
        }
      }

      if (departmentId) {
        const deptSet = this.departmentSockets.get(departmentId);
        if (deptSet) {
          deptSet.delete(client.id);
          if (deptSet.size === 0) {
            this.departmentSockets.delete(departmentId);
          }
        }
      }

      this.socketUserMap.delete(client.id);
      this.logger.log(`用户断开: userId=${userId}, socketId=${client.id}`);
    } else {
      this.logger.log(`匿名用户断开: socketId=${client.id}`);
    }
  }

  @SubscribeMessage('ping')
  handlePing(client: Socket, data: any): { event: string; data: string } {
    return { event: 'pong', data: 'pong' };
  }

  sendToUser(userId: number, event: string, data: any): void {
    const socketIds = this.userSockets.get(userId);
    if (socketIds && socketIds.size > 0) {
      socketIds.forEach((socketId) => {
        const client = this.server.sockets.sockets.get(socketId);
        if (client) {
          client.emit(event, data);
        }
      });
      this.logger.log(`向用户推送消息: userId=${userId}, event=${event}`);
    }
  }

  sendToDepartment(departmentId: number, event: string, data: any): void {
    const socketIds = this.departmentSockets.get(departmentId);
    if (socketIds && socketIds.size > 0) {
      socketIds.forEach((socketId) => {
        const client = this.server.sockets.sockets.get(socketId);
        if (client) {
          client.emit(event, data);
        }
      });
      this.logger.log(`向部门推送消息: departmentId=${departmentId}, event=${event}`);
    }
  }

  broadcast(event: string, data: any): void {
    this.server.emit(event, data);
    this.logger.log(`广播消息: event=${event}`);
  }

  sendWarningCreated(data: any): void {
    this.broadcast('warning.created', data);
  }

  sendWorkOrderAssigned(data: any): void {
    if (data && data.assignedUserId) {
      this.sendToUser(data.assignedUserId, 'workorder.assigned', data);
    }
    if (data && data.departmentId) {
      this.sendToDepartment(data.departmentId, 'workorder.assigned', data);
    }
  }

  sendWorkOrderUpgraded(data: any): void {
    this.broadcast('workorder.upgraded', data);
  }

  sendReportGenerated(data: any): void {
    this.broadcast('report.generated', data);
  }

  sendNotificationNew(data: any, userId?: number): void {
    if (userId) {
      this.sendToUser(userId, 'notification.new', data);
    } else {
      this.broadcast('notification.new', data);
    }
  }
}
