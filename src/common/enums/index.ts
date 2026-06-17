export enum SourceTypeEnum {
  NEWS = 1,
  WEIBO = 2,
  WECHAT = 3,
  FORUM = 4,
  SHORT_VIDEO = 5,
  BLOG = 6,
  OTHER = 7,
}

export enum SentimentEnum {
  NEGATIVE = -1,
  NEUTRAL = 0,
  POSITIVE = 1,
}

export enum RiskLevelEnum {
  BLUE = 1,
  YELLOW = 2,
  ORANGE = 3,
  RED = 4,
}

export enum WarningStatusEnum {
  PENDING_ASSIGN = 1,
  PENDING_ACCEPT = 2,
  PROCESSING = 3,
  PROCESSED = 4,
  UPGRADED = 5,
  CLOSED = 6,
}

export enum WorkOrderStatusEnum {
  PENDING_ACCEPT = 1,
  PROCESSING = 2,
  COMPLETED = 3,
  TRANSFERRED = 4,
  UPGRADED = 5,
  RETURNED = 6,
}

export enum WorkOrderActionEnum {
  ASSIGN = 1,
  ACCEPT = 2,
  FEEDBACK = 3,
  TRANSFER = 4,
  UPGRADE = 5,
  RETURN = 6,
  COMPLETE = 7,
  EVALUATE = 8,
}

export enum DisposeResultEnum {
  RESOLVED = 1,
  PARTIALLY_RESOLVED = 2,
  UNRESOLVED = 3,
  UNTRUE = 4,
}

export enum NotificationTypeEnum {
  WARNING = 1,
  WORK_ORDER = 2,
  DAILY_REPORT = 3,
  SYSTEM = 4,
  UPGRADE = 5,
}

export enum PriorityEnum {
  LOW = 1,
  MEDIUM = 2,
  HIGH = 3,
  URGENT = 4,
}

export enum HotLevelEnum {
  LOW = 1,
  MEDIUM = 2,
  HIGH = 3,
  VERY_HIGH = 4,
}
