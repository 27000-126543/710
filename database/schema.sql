-- =====================================================
-- 城市级舆情监测与智能响应平台 - MySQL 数据库 Schema
-- =====================================================

CREATE DATABASE IF NOT EXISTS `public_opinion_monitor`
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE `public_opinion_monitor`;

-- -----------------------------------------------------
-- 1. 部门表
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `departments` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL COMMENT '部门名称',
  `code` VARCHAR(50) NOT NULL COMMENT '部门编码',
  `parent_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '上级部门ID',
  `region_code` VARCHAR(20) DEFAULT NULL COMMENT '所属行政区划代码',
  `region_name` VARCHAR(100) DEFAULT NULL COMMENT '所属行政区划名称',
  `level` TINYINT UNSIGNED NOT NULL DEFAULT 1 COMMENT '部门层级: 1-市级 2-区级 3-街道级',
  `sort` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '排序',
  `status` TINYINT UNSIGNED NOT NULL DEFAULT 1 COMMENT '状态: 0-禁用 1-启用',
  `contact_name` VARCHAR(50) DEFAULT NULL COMMENT '联系人',
  `contact_phone` VARCHAR(20) DEFAULT NULL COMMENT '联系电话',
  `description` VARCHAR(500) DEFAULT NULL COMMENT '职责描述',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_code` (`code`),
  KEY `idx_parent_id` (`parent_id`),
  KEY `idx_region_code` (`region_code`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='部门表';

-- -----------------------------------------------------
-- 2. 角色表
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `roles` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(50) NOT NULL COMMENT '角色名称',
  `code` VARCHAR(50) NOT NULL COMMENT '角色编码',
  `description` VARCHAR(255) DEFAULT NULL COMMENT '角色描述',
  `sort` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '排序',
  `status` TINYINT UNSIGNED NOT NULL DEFAULT 1 COMMENT '状态: 0-禁用 1-启用',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='角色表';

-- -----------------------------------------------------
-- 3. 用户表
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(50) NOT NULL COMMENT '用户名',
  `password` VARCHAR(255) NOT NULL COMMENT '密码(加密)',
  `real_name` VARCHAR(50) NOT NULL COMMENT '真实姓名',
  `phone` VARCHAR(20) DEFAULT NULL COMMENT '手机号',
  `email` VARCHAR(100) DEFAULT NULL COMMENT '邮箱',
  `avatar` VARCHAR(500) DEFAULT NULL COMMENT '头像',
  `department_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '所属部门ID',
  `role_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '角色ID',
  `status` TINYINT UNSIGNED NOT NULL DEFAULT 1 COMMENT '状态: 0-禁用 1-启用',
  `last_login_at` DATETIME DEFAULT NULL COMMENT '最后登录时间',
  `last_login_ip` VARCHAR(50) DEFAULT NULL COMMENT '最后登录IP',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`),
  KEY `idx_department_id` (`department_id`),
  KEY `idx_role_id` (`role_id`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- -----------------------------------------------------
-- 4. 舆情数据源表
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `data_sources` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL COMMENT '数据源名称',
  `code` VARCHAR(50) NOT NULL COMMENT '数据源编码',
  `type` TINYINT UNSIGNED NOT NULL COMMENT '类型: 1-新闻 2-微博 3-微信 4-论坛 5-短视频 6-博客 7-其他',
  `url` VARCHAR(500) DEFAULT NULL COMMENT '采集地址',
  `config` JSON DEFAULT NULL COMMENT '采集配置(JSON)',
  `cron_expression` VARCHAR(50) DEFAULT NULL COMMENT '采集频率Cron表达式',
  `enabled` TINYINT UNSIGNED NOT NULL DEFAULT 1 COMMENT '是否启用: 0-否 1-是',
  `last_collect_at` DATETIME DEFAULT NULL COMMENT '最后采集时间',
  `collect_count_today` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '今日采集条数',
  `description` VARCHAR(500) DEFAULT NULL COMMENT '描述',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_code` (`code`),
  KEY `idx_type` (`type`),
  KEY `idx_enabled` (`enabled`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='舆情数据源表';

-- -----------------------------------------------------
-- 5. 舆情话题表
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `topics` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(500) NOT NULL COMMENT '话题标题',
  `keywords` VARCHAR(500) DEFAULT NULL COMMENT '关键词(逗号分隔)',
  `category` VARCHAR(50) DEFAULT NULL COMMENT '话题分类',
  `region_code` VARCHAR(20) DEFAULT NULL COMMENT '所属行政区划代码',
  `region_name` VARCHAR(100) DEFAULT NULL COMMENT '所属行政区划名称',
  `hot_score` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '热度值',
  `hot_level` TINYINT UNSIGNED NOT NULL DEFAULT 1 COMMENT '热度等级: 1-低 2-中 3-高 4-极高',
  `related_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '关联舆情数量',
  `first_appear_at` DATETIME DEFAULT NULL COMMENT '首次出现时间',
  `last_appear_at` DATETIME DEFAULT NULL COMMENT '最近出现时间',
  `summary` TEXT DEFAULT NULL COMMENT '话题摘要',
  `is_stubborn` TINYINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '是否顽固问题: 0-否 1-是',
  `stubborn_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '重复出现次数',
  `deep_analysis` TEXT DEFAULT NULL COMMENT '深度分析建议',
  `status` TINYINT UNSIGNED NOT NULL DEFAULT 1 COMMENT '状态: 0-已结束 1-监测中',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_region_code` (`region_code`),
  KEY `idx_hot_level` (`hot_level`),
  KEY `idx_is_stubborn` (`is_stubborn`),
  KEY `idx_last_appear_at` (`last_appear_at`),
  KEY `idx_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='舆情话题表';

-- -----------------------------------------------------
-- 6. 舆情预警表
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `warnings` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `warning_no` VARCHAR(32) NOT NULL COMMENT '预警编号',
  `topic_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '关联话题ID',
  `opinion_id` VARCHAR(64) DEFAULT NULL COMMENT '关联舆情原文ID(MongoDB)',
  `title` VARCHAR(500) NOT NULL COMMENT '预警标题',
  `content_summary` VARCHAR(1000) DEFAULT NULL COMMENT '内容摘要',
  `source_type` TINYINT UNSIGNED NOT NULL COMMENT '来源类型: 1-新闻 2-微博 3-微信 4-论坛 5-短视频 6-博客 7-其他',
  `source_name` VARCHAR(100) DEFAULT NULL COMMENT '来源名称',
  `source_url` VARCHAR(1000) DEFAULT NULL COMMENT '原文链接',
  `region_code` VARCHAR(20) DEFAULT NULL COMMENT '属地行政区划代码',
  `region_name` VARCHAR(100) DEFAULT NULL COMMENT '属地行政区划名称',
  `sentiment` TINYINT NOT NULL DEFAULT 0 COMMENT '情感倾向: -1-负面 0-中性 1-正面',
  `sentiment_score` DECIMAL(5,4) NOT NULL DEFAULT 0.0000 COMMENT '情感分数(-1~1)',
  `hot_score` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '热度值',
  `urgency_score` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '紧急度分值',
  `risk_level` TINYINT UNSIGNED NOT NULL DEFAULT 1 COMMENT '风险等级: 1-蓝色(一般) 2-黄色(较重) 3-橙色(严重) 4-红色(特别严重)',
  `publish_time` DATETIME DEFAULT NULL COMMENT '原文发布时间',
  `warning_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '预警生成时间',
  `assigned_department_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '指派部门ID',
  `assigned_user_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '指派人员ID',
  `status` TINYINT UNSIGNED NOT NULL DEFAULT 1 COMMENT '状态: 1-待分派 2-待接单 3-处置中 4-已处置 5-已升级 6-已关闭',
  `escalated` TINYINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '是否已升级: 0-否 1-是',
  `escalate_time` DATETIME DEFAULT NULL COMMENT '升级时间',
  `auto_escalate_at` DATETIME DEFAULT NULL COMMENT '预计自动升级时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_warning_no` (`warning_no`),
  KEY `idx_topic_id` (`topic_id`),
  KEY `idx_region_code` (`region_code`),
  KEY `idx_risk_level` (`risk_level`),
  KEY `idx_status` (`status`),
  KEY `idx_warning_time` (`warning_time`),
  KEY `idx_assigned_department_id` (`assigned_department_id`),
  KEY `idx_assigned_user_id` (`assigned_user_id`),
  KEY `idx_sentiment` (`sentiment`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='舆情预警表';

-- -----------------------------------------------------
-- 7. 工单表
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `work_orders` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_no` VARCHAR(32) NOT NULL COMMENT '工单编号',
  `warning_id` BIGINT UNSIGNED NOT NULL COMMENT '关联预警ID',
  `topic_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '关联话题ID',
  `title` VARCHAR(500) NOT NULL COMMENT '工单标题',
  `description` TEXT DEFAULT NULL COMMENT '工单描述',
  `risk_level` TINYINT UNSIGNED NOT NULL DEFAULT 1 COMMENT '风险等级',
  `region_code` VARCHAR(20) DEFAULT NULL COMMENT '属地行政区划代码',
  `region_name` VARCHAR(100) DEFAULT NULL COMMENT '属地行政区划名称',
  `from_department_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '派发部门ID',
  `from_user_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '派发人ID',
  `to_department_id` BIGINT UNSIGNED NOT NULL COMMENT '承办部门ID',
  `to_user_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '承办人ID',
  `dispatch_time` DATETIME DEFAULT NULL COMMENT '派发时间',
  `accept_time` DATETIME DEFAULT NULL COMMENT '接单时间',
  `start_dispose_time` DATETIME DEFAULT NULL COMMENT '开始处置时间',
  `finish_time` DATETIME DEFAULT NULL COMMENT '完成时间',
  `deadline_time` DATETIME DEFAULT NULL COMMENT '截止时间',
  `status` TINYINT UNSIGNED NOT NULL DEFAULT 1 COMMENT '状态: 1-待接单 2-处置中 3-已完成 4-已转办 5-已升级 6-已退回',
  `priority` TINYINT UNSIGNED NOT NULL DEFAULT 2 COMMENT '优先级: 1-低 2-中 3-高 4-紧急',
  `dispose_result` TINYINT UNSIGNED DEFAULT NULL COMMENT '处置结果: 1-已解决 2-部分解决 3-未解决 4-不属实',
  `dispose_content` TEXT DEFAULT NULL COMMENT '处置内容',
  `evaluation_score` INT UNSIGNED DEFAULT NULL COMMENT '处置效果评分(1-100)',
  `evaluation_content` VARCHAR(1000) DEFAULT NULL COMMENT '效果评价内容',
  `escalate_level` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '升级层级(0-未升级)',
  `is_escalated` TINYINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '是否已升级: 0-否 1-是',
  `is_overdue` TINYINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '是否超时: 0-否 1-是',
  `attachments` JSON DEFAULT NULL COMMENT '附件列表(JSON)',
  `feedback_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '反馈次数',
  `last_feedback_at` DATETIME DEFAULT NULL COMMENT '最后反馈时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_order_no` (`order_no`),
  KEY `idx_warning_id` (`warning_id`),
  KEY `idx_topic_id` (`topic_id`),
  KEY `idx_to_department_id` (`to_department_id`),
  KEY `idx_to_user_id` (`to_user_id`),
  KEY `idx_status` (`status`),
  KEY `idx_priority` (`priority`),
  KEY `idx_risk_level` (`risk_level`),
  KEY `idx_is_overdue` (`is_overdue`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='工单表';

-- -----------------------------------------------------
-- 8. 工单流转记录表
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `work_order_logs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `work_order_id` BIGINT UNSIGNED NOT NULL COMMENT '工单ID',
  `action_type` TINYINT UNSIGNED NOT NULL COMMENT '操作类型: 1-派发 2-接单 3-处置反馈 4-转办 5-升级 6-退回 7-完成 8-评价',
  `action_name` VARCHAR(50) NOT NULL COMMENT '操作名称',
  `from_department_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '原部门ID',
  `from_user_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '原操作人ID',
  `to_department_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '目标部门ID',
  `to_user_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '目标操作人ID',
  `content` TEXT DEFAULT NULL COMMENT '操作内容/反馈',
  `attachments` JSON DEFAULT NULL COMMENT '附件',
  `action_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
  `ip_address` VARCHAR(50) DEFAULT NULL COMMENT '操作IP',
  PRIMARY KEY (`id`),
  KEY `idx_work_order_id` (`work_order_id`),
  KEY `idx_action_type` (`action_type`),
  KEY `idx_action_time` (`action_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='工单流转记录表';

-- -----------------------------------------------------
-- 9. 舆情日报表
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `daily_reports` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `report_no` VARCHAR(32) NOT NULL COMMENT '报告编号',
  `report_date` DATE NOT NULL COMMENT '报告日期',
  `region_code` VARCHAR(20) DEFAULT NULL COMMENT '区域代码(空表示全市)',
  `region_name` VARCHAR(100) DEFAULT NULL COMMENT '区域名称',
  `total_collect_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '当日采集总量',
  `total_warning_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '当日预警总数',
  `warning_level_distribution` JSON DEFAULT NULL COMMENT '预警等级分布(JSON)',
  `warning_category_distribution` JSON DEFAULT NULL COMMENT '预警分类分布(JSON)',
  `total_work_order_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '当日工单总数',
  `timely_disposed_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '及时处置数',
  `timely_rate` DECIMAL(5,2) NOT NULL DEFAULT 0.00 COMMENT '处置及时率(%)',
  `hot_topics` JSON DEFAULT NULL COMMENT '热门话题TOP10(JSON)',
  `hot_words` JSON DEFAULT NULL COMMENT '热词TOP50(JSON)',
  `trend_data` JSON DEFAULT NULL COMMENT '舆情趋势数据(24小时)',
  `stubborn_problem_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '顽固问题数',
  `summary` TEXT DEFAULT NULL COMMENT '日报摘要',
  `generated_by` BIGINT UNSIGNED DEFAULT NULL COMMENT '生成人ID(系统生成为空)',
  `generated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '生成时间',
  `status` TINYINT UNSIGNED NOT NULL DEFAULT 1 COMMENT '状态: 0-草稿 1-已发布',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_report_date_region` (`report_date`, `region_code`),
  UNIQUE KEY `uk_report_no` (`report_no`),
  KEY `idx_report_date` (`report_date`),
  KEY `idx_region_code` (`region_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='舆情日报表';

-- -----------------------------------------------------
-- 10. 热词统计表
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `hot_words` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `word` VARCHAR(100) NOT NULL COMMENT '热词',
  `word_hash` CHAR(32) NOT NULL COMMENT '热词hash(用于去重)',
  `count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '出现次数',
  `category` VARCHAR(50) DEFAULT NULL COMMENT '分类',
  `region_code` VARCHAR(20) DEFAULT NULL COMMENT '区域代码',
  `stat_date` DATE NOT NULL COMMENT '统计日期',
  `sentiment` TINYINT NOT NULL DEFAULT 0 COMMENT '情感倾向',
  `trend` TINYINT NOT NULL DEFAULT 0 COMMENT '趋势: -1-下降 0-持平 1-上升',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_word_hash_date_region` (`word_hash`, `stat_date`, `region_code`),
  KEY `idx_stat_date` (`stat_date`),
  KEY `idx_count` (`count`),
  KEY `idx_region_code` (`region_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='热词统计表';

-- -----------------------------------------------------
-- 11. 舆情热度趋势表(小时级)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `opinion_trends` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `stat_hour` DATETIME NOT NULL COMMENT '统计小时(整点)',
  `region_code` VARCHAR(20) DEFAULT NULL COMMENT '区域代码',
  `category` VARCHAR(50) DEFAULT NULL COMMENT '分类',
  `total_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '舆情总数',
  `positive_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '正面数量',
  `neutral_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '中性数量',
  `negative_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '负面数量',
  `warning_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '预警数量',
  `avg_hot_score` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '平均热度',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_hour_region_category` (`stat_hour`, `region_code`, `category`),
  KEY `idx_stat_hour` (`stat_hour`),
  KEY `idx_region_code` (`region_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='舆情热度趋势表';

-- -----------------------------------------------------
-- 12. 系统通知消息表
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `notifications` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `type` TINYINT UNSIGNED NOT NULL COMMENT '类型: 1-预警通知 2-工单通知 3-日报通知 4-系统通知 5-升级通知',
  `title` VARCHAR(500) NOT NULL COMMENT '通知标题',
  `content` TEXT DEFAULT NULL COMMENT '通知内容',
  `biz_type` VARCHAR(50) DEFAULT NULL COMMENT '业务类型',
  `biz_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '业务ID',
  `to_department_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '接收部门ID',
  `to_user_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '接收人ID',
  `priority` TINYINT UNSIGNED NOT NULL DEFAULT 2 COMMENT '优先级: 1-低 2-中 3-高 4-紧急',
  `is_read` TINYINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '是否已读: 0-否 1-是',
  `read_time` DATETIME DEFAULT NULL COMMENT '阅读时间',
  `is_pushed` TINYINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '是否已推送: 0-否 1-是',
  `push_time` DATETIME DEFAULT NULL COMMENT '推送时间',
  `extra` JSON DEFAULT NULL COMMENT '扩展数据',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_to_user_id` (`to_user_id`),
  KEY `idx_to_department_id` (`to_department_id`),
  KEY `idx_is_read` (`is_read`),
  KEY `idx_type` (`type`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='系统通知消息表';

-- -----------------------------------------------------
-- 13. 处置预案表
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `disposal_plans` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(500) NOT NULL COMMENT '预案标题',
  `category` VARCHAR(50) DEFAULT NULL COMMENT '适用分类',
  `risk_level` TINYINT UNSIGNED DEFAULT NULL COMMENT '适用风险等级',
  `region_code` VARCHAR(20) DEFAULT NULL COMMENT '适用区域',
  `content` TEXT NOT NULL COMMENT '预案内容',
  `steps` JSON DEFAULT NULL COMMENT '处置步骤(JSON)',
  `responsible_department_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '责任部门ID',
  `keywords` VARCHAR(500) DEFAULT NULL COMMENT '匹配关键词',
  `enabled` TINYINT UNSIGNED NOT NULL DEFAULT 1 COMMENT '是否启用',
  `sort` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '排序',
  `created_by` BIGINT UNSIGNED DEFAULT NULL COMMENT '创建人ID',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_category` (`category`),
  KEY `idx_risk_level` (`risk_level`),
  KEY `idx_enabled` (`enabled`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='处置预案表';

-- =====================================================
-- 初始化数据
-- =====================================================

-- 初始化角色
INSERT INTO `roles` (`name`, `code`, `description`, `sort`, `status`) VALUES
('超级管理员', 'SUPER_ADMIN', '拥有系统所有权限', 1, 1),
('系统管理员', 'ADMIN', '系统管理权限', 2, 1),
('决策领导', 'LEADER', '查看数据、决策', 3, 1),
('舆情分析师', 'ANALYST', '舆情分析、预警处理', 4, 1),
('部门管理员', 'DEPT_ADMIN', '部门管理员', 5, 1),
('处置人员', 'DISPOSER', '处置工单', 6, 1);

-- 初始化部门(示例)
INSERT INTO `departments` (`name`, `code`, `parent_id`, `region_code`, `region_name`, `level`, `sort`, `status`, `contact_name`, `contact_phone`, `description`) VALUES
('市舆情监测中心', 'CITY_CENTER', NULL, '110000', '北京市', 1, 1, 1, '张主任', '010-12345678', '市级舆情监测与协调中心'),
('朝阳区舆情办', 'CHAOYANG', 1, '110105', '朝阳区', 2, 1, 1, '李主任', '010-87654321', '朝阳区舆情处置部门'),
('海淀区舆情办', 'HAIDIAN', 1, '110108', '海淀区', 2, 2, 1, '王主任', '010-11112222', '海淀区舆情处置部门');

-- 初始化管理员用户 (密码: admin123, bcrypt加密)
INSERT INTO `users` (`username`, `password`, `real_name`, `phone`, `department_id`, `role_id`, `status`) VALUES
('admin', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '超级管理员', '13800138000', 1, 1, 1);

-- 初始化数据源(示例)
INSERT INTO `data_sources` (`name`, `code`, `type`, `cron_expression`, `enabled`, `description`) VALUES
('新浪新闻', 'SINA_NEWS', 1, '0 */5 * * * *', 1, '新浪新闻频道'),
('新浪微博', 'SINA_WEIBO', 2, '0 */2 * * * *', 1, '新浪微博实时监测'),
('微信公众号', 'WECHAT', 3, '0 */10 * * * *', 1, '微信公众号文章'),
('本地论坛', 'LOCAL_BBS', 4, '0 */15 * * * *', 1, '地方论坛监测');
