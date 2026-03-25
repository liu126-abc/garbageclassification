# 校园智能垃圾分类平台 - 后端需求规格说明书

## 一、项目概述

### 1.1 项目简介
校园智能垃圾分类平台是一个集成 AI 识别、积分兑换、知识科普、活动管理、数据统计的综合性环保教育平台。

### 1.2 技术架构
```
前端：Vue 2.7 + Nuxt.js 2.15 + Element UI 2.15
后端：SpringBoot 2.7.x + MyBatis Plus
数据库：MySQL 8.0 + Redis
文件存储：MinIO
AI 服务：百度 AI 开放平台
认证授权：JWT + BCrypt
```

---

## 二、功能模块详细设计

### 2.1 用户认证模块 (User Module)

#### 功能清单
- ✅ 用户注册 (邮箱验证码)
- ✅ 用户登录 (JWT Token)
- ✅ 退出登录
- ✅ 获取用户信息
- ✅ 更新用户信息
- ✅ 修改密码
- ✅ 重置密码 (邮箱验证)
- ✅ 第三方登录 (预留接口)

#### API 接口

```java
// 1. 用户注册
POST /api/user/register
Request:
{
  "username": "zhangsan",      // 用户名，4-16 位
  "email": "zhangsan@qq.com",  // 邮箱
  "code": "123456",           // 邮箱验证码
  "password": "123456"        // 密码，6-20 位
}
Response:
{
  "code": 200,
  "message": "注册成功",
  "data": {
    "userId": 1001,
    "username": "zhangsan",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}

// 2. 用户登录
POST /api/user/login
Request:
{
  "username": "zhangsan",
  "password": "123456"
}
Response:
{
  "code": 200,
  "data": {
    "userId": 1001,
    "username": "zhangsan",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expireTime": "2024-01-16 10:30:00"
  }
}

// 3. 发送邮箱验证码
POST /api/user/send-code
Request:
{
  "email": "zhangsan@qq.com",
  "type": "REGISTER"  // REGISTER, RESET_PASSWORD
}

// 4. 验证邮箱验证码
POST /api/user/verify-code
Request:
{
  "email": "zhangsan@qq.com",
  "code": "123456",
  "type": "REGISTER"
}

// 5. 获取用户信息
GET /api/user/info
Header: Authorization: Bearer {token}

// 6. 更新用户信息
PUT /api/user/update
Header: Authorization: Bearer {token}
Request:
{
  "nickname": "张三",
  "avatar": "https://..."
}

// 7. 修改密码
POST /api/user/change-password
Header: Authorization: Bearer {token}
Request:
{
  "oldPassword": "123456",
  "newPassword": "new123456"
}

// 8. 重置密码
POST /api/user/reset-password
Request:
{
  "email": "zhangsan@qq.com",
  "code": "123456",
  "newPassword": "new123456"
}

// 9. 退出登录
POST /api/user/logout
Header: Authorization: Bearer {token}
```

#### 数据库表

```sql
-- 用户信息表
CREATE TABLE `user_info` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL COMMENT '用户名',
  `password` varchar(100) NOT NULL COMMENT '密码 (BCrypt 加密)',
  `email` varchar(100) DEFAULT NULL COMMENT '邮箱',
  `nickname` varchar(50) DEFAULT NULL COMMENT '昵称',
  `avatar` varchar(500) DEFAULT NULL COMMENT '头像 URL',
  `status` tinyint(4) DEFAULT 1 COMMENT '状态 (0:禁用 1:正常)',
  `register_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  `last_login_time` datetime DEFAULT NULL COMMENT '最后登录时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`),
  UNIQUE KEY `uk_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户信息表';

-- 邮箱验证码表
CREATE TABLE `email_code` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `email` varchar(100) NOT NULL COMMENT '邮箱',
  `code` varchar(10) NOT NULL COMMENT '验证码',
  `type` varchar(50) NOT NULL COMMENT '类型 (REGISTER, RESET_PASSWORD)',
  `used` tinyint(4) DEFAULT 0 COMMENT '是否已使用 (0:否 1:是)',
  `expire_time` datetime NOT NULL COMMENT '过期时间',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_email` (`email`),
  KEY `idx_expire_time` (`expire_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='邮箱验证码表';
```

---

### 2.2 垃圾识别模块 (Garbage Recognition Module)

#### 功能清单
- ✅ 上传图片识别垃圾类型
- ✅ 获取识别历史记录
- ✅ 删除识别记录
- ✅ 获取垃圾分类指南

#### API 接口

```java
// 1. 识别垃圾图片
POST /api/garbage/recognize
Header: Authorization: Bearer {token} (可选)
Content-Type: multipart/form-data
Request:
- file: 图片文件 (必填)
- userId: 用户 ID(可选，未登录时不保存记录)

Response:
{
  "code": 200,
  "data": {
    "id": "1234567890",
    "garbageType": "可回收物",
    "confidence": 95.8,
    "suggestion": "请投入蓝色可回收物收集容器",
    "description": "可回收物是指适宜回收利用和资源化利用的生活废弃物...",
    "imageUrl": "https://minio.example.com/garbage/xxx.jpg",
    "recognizeTime": "2024-01-15 10:30:00"
  }
}

// 2. 获取识别历史
GET /api/garbage/history?userId={userId}&page=1&size=10
Header: Authorization: Bearer {token}

Response:
{
  "code": 200,
  "data": {
    "total": 50,
    "records": [
      {
        "id": "123",
        "garbageType": "可回收物",
        "confidence": 95.8,
        "imageUrl": "https://...",
        "recognizeTime": "2024-01-15 10:30:00"
      }
    ]
  }
}

// 3. 删除识别记录
DELETE /api/garbage/record/{id}
Header: Authorization: Bearer {token}

// 4. 获取垃圾分类指南
GET /api/garbage/categories
Response:
{
  "code": 200,
  "data": [
    {
      "type": "可回收物",
      "color": "#409EFF",
      "icon": "♻️",
      "description": "适宜回收利用和资源化利用的生活废弃物",
      "items": ["废纸张", "废塑料", "废玻璃", "废金属", "废织物"],
      "tip": "投放前请保持清洁干燥，避免污染"
    }
    // ... 其他类型
  ]
}
```

#### 数据库表

```sql
-- 垃圾识别记录表
CREATE TABLE `garbage_record` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) DEFAULT NULL COMMENT '用户 ID',
  `garbage_type` varchar(50) NOT NULL COMMENT '垃圾类型',
  `confidence` decimal(5,2) DEFAULT NULL COMMENT '置信度',
  `image_url` varchar(500) DEFAULT NULL COMMENT '图片 URL',
  `recognize_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '识别时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_recognize_time` (`recognize_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='垃圾识别记录表';
```

#### 百度 AI 集成

```java
// BaiduAIUtil.java
@Service
public class BaiduAIUtil {
    
    @Value("${baidu.ai.app-id}")
    private String appId;
    
    @Value("${baidu.ai.api-key}")
    private String apiKey;
    
    @Value("${baidu.ai.secret-key}")
    private String secretKey;
    
    /**
     * 识别垃圾图片
     * @param imageBytes 图片字节数组
     * @return Map<String, Object> 识别结果
     */
    public Map<String, Object> recognizeGarbage(byte[] imageBytes) {
        // 1. 初始化 AipBodyAnalysis
        AipBodyAnalysis client = new AipBodyAnalysis(appId, apiKey, secretKey);
        
        // 2. 调用垃圾分类接口
        JSONObject result = client.bodyClassify(imageBytes, new HashMap<>());
        
        // 3. 解析结果
        JSONArray personNum = result.getJSONArray("person_num");
        JSONObject classification = result.getJSONObject("classifier");
        
        // 4. 返回识别结果
        Map<String, Object> resultMap = new HashMap<>();
        resultMap.put("garbageType", classification.getString("name"));
        resultMap.put("confidence", classification.getDouble("score") * 100);
        resultMap.put("suggestion", getSuggestion(classification.getString("name")));
        
        return resultMap;
    }
}
```

---

### 2.3 积分兑换模块 (Points Module)

#### 功能清单
- ✅ 获取用户积分信息
- ✅ 获取积分商品列表
- ✅ 兑换商品
- ✅ 获取积分任务列表
- ✅ 完成积分任务
- ✅ 获取兑换记录
- ✅ 获取积分流水

#### API 接口

```java
// 1. 获取用户积分信息
GET /api/points/user/{userId}
Response:
{
  "code": 200,
  "data": {
    "userId": 1001,
    "currentPoints": 580,
    "totalPoints": 1200,
    "usedPoints": 620
  }
}

// 2. 获取商品列表
GET /api/points/goods?page=1&size=10
Response:
{
  "code": 200,
  "data": {
    "total": 20,
    "records": [
      {
        "id": 1,
        "name": "环保笔记本",
        "description": "再生纸制作，环保实用",
        "points": 200,
        "stock": 100,
        "image": "https://...",
        "status": "ON_SALE"
      }
    ]
  }
}

// 3. 兑换商品
POST /api/points/exchange
Header: Authorization: Bearer {token}
Request:
{
  "userId": 1001,
  "goodsId": 1,
  "quantity": 1
}
Response:
{
  "code": 200,
  "message": "兑换成功",
  "data": {
    "orderId": "EX20240115001",
    "goodsName": "环保笔记本",
    "points": 200,
    "status": "待发货"
  }
}

// 4. 获取积分任务
GET /api/points/tasks?userId={userId}
Response:
{
  "code": 200,
  "data": [
    {
      "id": 1,
      "name": "每日签到",
      "description": "每天登录平台即可获取积分",
      "points": 10,
      "completed": true,
      "progress": 100
    },
    {
      "id": 2,
      "name": "垃圾分类答题",
      "description": "完成一次垃圾分类知识答题",
      "points": 20,
      "completed": false,
      "buttonText": "开始答题"
    }
  ]
}

// 5. 完成积分任务
POST /api/points/task/complete
Header: Authorization: Bearer {token}
Request:
{
  "userId": 1001,
  "taskId": 1,
  "taskType": "SIGN_IN"  // SIGN_IN, QUIZ, RECOGNIZE, SHARE, ACTIVITY
}
Response:
{
  "code": 200,
  "message": "任务完成，获得 20 积分",
  "data": {
    "points": 20,
    "totalPoints": 600
  }
}

// 6. 获取兑换记录
GET /api/points/exchange-records?userId={userId}&page=1&size=10
Response:
{
  "code": 200,
  "data": {
    "records": [
      {
        "goodsName": "环保笔记本",
        "points": 200,
        "exchangeTime": "2024-01-10 14:30:00",
        "status": "已完成"
      }
    ]
  }
}

// 7. 获取积分流水
GET /api/points/transactions?userId={userId}&page=1&size=10
Response:
{
  "code": 200,
  "data": {
    "records": [
      {
        "points": 20,
        "type": "获得",
        "source": "识别垃圾",
        "transactionTime": "2024-01-15 10:30:00"
      }
    ]
  }
}
```

#### 数据库表

```sql
-- 用户积分表
CREATE TABLE `user_points` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) NOT NULL COMMENT '用户 ID',
  `current_points` bigint(20) DEFAULT 0 COMMENT '当前积分',
  `total_points` bigint(20) DEFAULT 0 COMMENT '累计获得积分',
  `used_points` bigint(20) DEFAULT 0 COMMENT '已使用积分',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户积分表';

-- 积分商品表
CREATE TABLE `goods` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL COMMENT '商品名称',
  `description` text COMMENT '商品描述',
  `points` int(11) NOT NULL COMMENT '所需积分',
  `stock` int(11) DEFAULT 0 COMMENT '库存',
  `image` varchar(500) DEFAULT NULL COMMENT '图片 URL',
  `status` varchar(50) DEFAULT 'ON_SALE' COMMENT '状态',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='积分商品表';

-- 积分流水表
CREATE TABLE `points_transaction` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) NOT NULL COMMENT '用户 ID',
  `points` bigint(20) NOT NULL COMMENT '积分变动值 (+/-)',
  `type` varchar(50) NOT NULL COMMENT '类型 (获得/消费)',
  `source` varchar(100) DEFAULT NULL COMMENT '来源 (识别垃圾/答题/兑换等)',
  `transaction_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='积分流水表';

-- 兑换订单表
CREATE TABLE `exchange_order` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `order_no` varchar(50) NOT NULL COMMENT '订单号',
  `user_id` bigint(20) NOT NULL COMMENT '用户 ID',
  `goods_id` bigint(20) NOT NULL COMMENT '商品 ID',
  `goods_name` varchar(100) NOT NULL COMMENT '商品名称',
  `points` int(11) NOT NULL COMMENT '消耗积分',
  `quantity` int(11) DEFAULT 1 COMMENT '数量',
  `status` varchar(50) DEFAULT 'PENDING' COMMENT '状态',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_order_no` (`order_no`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='兑换订单表';
```

---

### 2.4 分类知识模块 (Knowledge Module)

#### 功能清单
- ✅ 搜索知识内容 (文章/视频)
- ✅ 获取文章列表
- ✅ 获取文章详情
- ✅ 获取视频列表
- ✅ 获取分类指南
- ✅ 点赞/收藏

#### API 接口

```java
// 1. 搜索知识内容
GET /api/knowledge/search?keyword=可回收物&type=ARTICLE&page=1&size=10
Response:
{
  "code": 200,
  "data": {
    "total": 30,
    "records": [
      {
        "id": 1,
        "title": "可回收物的分类与处理",
        "type": "ARTICLE",
        "summary": "详细介绍...",
        "cover": "https://...",
        "publishTime": "2024-01-14",
        "views": 856
      }
    ]
  }
}

// 2. 获取文章详情
GET /api/knowledge/article/{id}
Response:
{
  "code": 200,
  "data": {
    "id": 1,
    "title": "可回收物的分类与处理",
    "content": "<p>详细内容...</p>",
    "author": "环保达人",
    "publishTime": "2024-01-14",
    "views": 857,
    "likes": 67
  }
}

// 3. 获取视频列表
GET /api/knowledge/video?page=1&size=10
Response:
{
  "code": 200,
  "data": {
    "records": [
      {
        "id": 1,
        "title": "3 分钟学会垃圾分类",
        "description": "快速掌握...",
        "cover": "https://...",
        "videoUrl": "https://...",
        "duration": "03:25",
        "plays": 5678
      }
    ]
  }
}

// 4. 获取分类指南
GET /api/knowledge/categories
Response:
{
  "code": 200,
  "data": [
    {
      "type": "可回收物",
      "color": "#409EFF",
      "icon": "♻️",
      "description": "适宜回收利用和资源化利用的生活废弃物",
      "items": ["废纸张", "废塑料", "废玻璃", "废金属", "废织物"],
      "tip": "投放前请保持清洁干燥，避免污染"
    }
  ]
}
```

#### 数据库表

```sql
-- 知识内容表
CREATE TABLE `knowledge` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `title` varchar(200) NOT NULL COMMENT '标题',
  `type` varchar(50) NOT NULL COMMENT '类型 (ARTICLE, VIDEO)',
  `content` text COMMENT '内容 (HTML)',
  `summary` varchar(500) DEFAULT NULL COMMENT '摘要',
  `cover` varchar(500) DEFAULT NULL COMMENT '封面图',
  `video_url` varchar(500) DEFAULT NULL COMMENT '视频 URL',
  `duration` varchar(20) DEFAULT NULL COMMENT '时长',
  `author` varchar(50) DEFAULT NULL COMMENT '作者',
  `views` int(11) DEFAULT 0 COMMENT '浏览量',
  `likes` int(11) DEFAULT 0 COMMENT '点赞数',
  `publish_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  FULLTEXT KEY `ft_title_content` (`title`, `content`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='知识内容表';
```

---

### 2.5 活动模块 (Activity Module)

#### 功能清单
- ✅ 获取活动列表
- ✅ 获取活动详情
- ✅ 报名活动
- ✅ 取消报名
- ✅ 发布活动
- ✅ 获取我的报名
- ✅ 活动统计

#### API 接口

```java
// 1. 获取活动列表
GET /api/activity/list?status=REGISTERING&page=1&size=10
Response:
{
  "code": 200,
  "data": {
    "total": 10,
    "records": [
      {
        "id": 1,
        "title": "校园垃圾分类宣传活动",
        "time": "2024-01-20 14:00:00",
        "location": "学校大礼堂",
        "maxPeople": 200,
        "registered": 156,
        "status": "报名中",
        "poster": "https://..."
      }
    ]
  }
}

// 2. 报名活动
POST /api/activity/register
Header: Authorization: Bearer {token}
Request:
{
  "activityId": 1,
  "userId": 1001
}
Response:
{
  "code": 200,
  "message": "报名成功",
  "data": {
    "registerId": "REG20240115001",
    "activityTitle": "校园垃圾分类宣传活动",
    "status": "已报名"
  }
}

// 3. 取消报名
DELETE /api/activity/register/{registerId}
Header: Authorization: Bearer {token}

// 4. 发布活动
POST /api/activity/publish
Header: Authorization: Bearer {token}
Request:
{
  "title": "环保手工制作工作坊",
  "time": "2024-01-22 10:00:00",
  "location": "艺术中心 302",
  "maxPeople": 50,
  "description": "利用废旧物品制作手工艺品...",
  "posterUrl": "https://..."
}

// 5. 获取我的报名
GET /api/activity/my-registrations?userId={userId}
Response:
{
  "code": 200,
  "data": {
    "records": [
      {
        "activityTitle": "校园垃圾分类宣传活动",
        "activityTime": "2024-01-20 14:00:00",
        "location": "学校大礼堂",
        "registerTime": "2024-01-15 10:30:00",
        "status": "已报名"
      }
    ]
  }
}
```

#### 数据库表

```sql
-- 活动表
CREATE TABLE `activity` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `title` varchar(200) NOT NULL COMMENT '活动标题',
  `time` datetime NOT NULL COMMENT '活动时间',
  `location` varchar(200) NOT NULL COMMENT '活动地点',
  `max_people` int(11) NOT NULL COMMENT '人数限制',
  `registered` int(11) DEFAULT 0 COMMENT '已报名人数',
  `status` varchar(50) DEFAULT 'REGISTERING' COMMENT '状态',
  `description` text COMMENT '活动描述',
  `poster_url` varchar(500) DEFAULT NULL COMMENT '海报 URL',
  `organizer_id` bigint(20) DEFAULT NULL COMMENT '组织者 ID',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='活动表';

-- 活动报名表
CREATE TABLE `activity_register` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `activity_id` bigint(20) NOT NULL COMMENT '活动 ID',
  `user_id` bigint(20) NOT NULL COMMENT '用户 ID',
  `register_time` datetime DEFAULT CURRENT_TIMESTAMP,
  `status` varchar(50) DEFAULT 'REGISTERED' COMMENT '状态',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_activity_user` (`activity_id`, `user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='活动报名表';
```

---

### 2.6 数据统计模块 (Statistics Module)

#### 功能清单
- ✅ 获取数据概览
- ✅ 垃圾分类统计 (饼图/折线图/柱状图)
- ✅ 用户统计 (排行榜/增长趋势)
- ✅ 活动统计 (类型分布/满意度)
- ✅ 积分统计 (获取方式/兑换趋势)

#### API 接口

```java
// 1. 获取数据概览
GET /api/statistics/overview
Response:
{
  "code": 200,
  "data": {
    "participants": 1234,
    "totalRecognitions": 5678,
    "accuracyRate": 92.5,
    "activityRate": 78.3
  }
}

// 2. 垃圾分类统计
GET /api/statistics/classification?type=PIE&startDate=2024-01-01&endDate=2024-01-31
Response:
{
  "code": 200,
  "data": {
    "recyclable": 1048,
    "kitchen": 735,
    "hazardous": 580,
    "other": 484
  }
}

// 3. 用户排行
GET /api/statistics/user-ranking?limit=10
Response:
{
  "code": 200,
  "data": [
    {
      "userId": 1001,
      "username": "张三",
      "points": 2580,
      "recognitions": 156,
      "activities": 12
    }
  ]
}

// 4. 活动统计
GET /api/statistics/activity
Response:
{
  "code": 200,
  "data": [
    {
      "name": "校园垃圾分类宣传活动",
      "type": "讲座",
      "participants": 200,
      "satisfaction": 4.8,
      "date": "2024-01-20"
    }
  ]
}

// 5. 积分统计
GET /api/statistics/points?startDate=2024-01-01&endDate=2024-01-31
Response:
{
  "code": 200,
  "data": {
    "totalEarned": 50000,
    "totalUsed": 30000,
    "bySource": {
      "recognize": 20000,
      "quiz": 15000,
      "activity": 10000,
      "signin": 5000
    }
  }
}
```

---

## 三、技术实现要求

### 3.1 项目结构

```
garbage-classification-backend/
├── src/main/java/com/example/garbage/
│   ├── GarbageClassificationApplication.java  // 启动类
│   ├── config/                                  // 配置类
│   │   ├── MinIOConfig.java                    // MinIO 配置
│   │   ├── RedisConfig.java                    // Redis 配置
│   │   ├── BaiduAIConfig.java                  // 百度 AI 配置
│   │   ├── WebConfig.java                      // Web 配置 (跨域等)
│   │   └── SecurityConfig.java                 // 安全配置
│   │
│   ├── controller/                              // 控制器
│   │   ├── UserController.java                 // 用户接口
│   │   ├── GarbageController.java              // 垃圾识别接口
│   │   ├── PointsController.java               // 积分接口
│   │   ├── KnowledgeController.java            // 知识接口
│   │   ├── ActivityController.java             // 活动接口
│   │   └── StatisticsController.java           // 统计接口
│   │
│   ├── service/                                 // 服务层
│   │   ├── UserService.java
│   │   ├── GarbageService.java
│   │   ├── PointsService.java
│   │   ├── KnowledgeService.java
│   │   ├── ActivityService.java
│   │   ├── StatisticsService.java
│   │   ├── EmailService.java                   // 邮件服务
│   │   └── VerificationCodeService.java        // 验证码服务
│   │
│   ├── mapper/                                  // DAO 层
│   │   ├── UserMapper.java
│   │   ├── GarbageMapper.java
│   │   ├── PointsMapper.java
│   │   ├── KnowledgeMapper.java
│   │   └── ActivityMapper.java
│   │
│   ├── entity/                                  // 实体类
│   │   ├── User.java
│   │   ├── GarbageRecord.java
│   │   ├── UserPoints.java
│   │   ├── Goods.java
│   │   ├── Knowledge.java
│   │   ├── Activity.java
│   │   └── ActivityRegister.java
│   │
│   ├── dto/                                     // 数据传输对象
│   │   ├── request/                            // 请求 DTO
│   │   │   ├── RegisterRequest.java
│   │   │   ├── LoginRequest.java
│   │   │   ├── SendCodeRequest.java
│   │   │   └── ...
│   │   └── response/                           // 响应 DTO
│   │       ├── CommonResult.java
│   │       ├── GarbageResult.java
│   │       └── ...
│   │
│   ├── util/                                    // 工具类
│   │   ├── MinIOUtil.java                      // MinIO 工具
│   │   ├── BaiduAIUtil.java                    // 百度 AI 工具
│   │   ├── RedisUtil.java                      // Redis 工具
│   │   ├── JwtUtil.java                        // JWT 工具
│   │   └── PasswordUtil.java                   // 密码加密工具
│   │
│   └── common/                                  // 公共组件
│       ├── Result.java                         // 统一响应
│       ├── Constants.java                      // 常量定义
│       └── exception/                          // 异常处理
│           ├── BusinessException.java
│           └── GlobalExceptionHandler.java
│
├── src/main/resources/
│   ├── application.yml                         // 主配置文件
│   ├── application-dev.yml                     // 开发环境配置
│   ├── application-prod.yml                    // 生产环境配置
│   └── mapper/                                 // MyBatis XML 映射文件
│
└── pom.xml                                     // Maven 依赖配置
```

### 3.2 核心依赖 (pom.xml)

```xml
<dependencies>
    <!-- SpringBoot Web -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-web</artifactId>
        <version>2.7.14</version>
    </dependency>
    
    <!-- MyBatis Plus -->
    <dependency>
        <groupId>com.baomidou</groupId>
        <artifactId>mybatis-plus-boot-starter</artifactId>
        <version>3.5.3</version>
    </dependency>
    
    <!-- MySQL -->
    <dependency>
        <groupId>mysql</groupId>
        <artifactId>mysql-connector-java</artifactId>
        <version>8.0.33</version>
    </dependency>
    
    <!-- Redis -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-data-redis</artifactId>
    </dependency>
    
    <!-- MinIO -->
    <dependency>
        <groupId>io.minio</groupId>
        <artifactId>minio</artifactId>
        <version>8.4.6</version>
    </dependency>
    
    <!-- 百度 AI SDK -->
    <dependency>
        <groupId>com.baidu.aip</groupId>
        <artifactId>java-sdk</artifactId>
        <version>4.16.19</version>
    </dependency>
    
    <!-- JWT -->
    <dependency>
        <groupId>io.jsonwebtoken</groupId>
        <artifactId>jjwt</artifactId>
        <version>0.9.1</version>
    </dependency>
    
    <!-- BCrypt 密码加密 -->
    <dependency>
        <groupId>org.springframework.security</groupId>
        <artifactId>spring-security-crypto</artifactId>
    </dependency>
    
    <!-- 邮件发送 -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-mail</artifactId>
    </dependency>
    
    <!-- Lombok -->
    <dependency>
        <groupId>org.projectlombok</groupId>
        <artifactId>lombok</artifactId>
        <optional>true</optional>
    </dependency>
    
    <!-- Hutool 工具类 -->
    <dependency>
        <groupId>cn.hutool</groupId>
        <artifactId>hutool-all</artifactId>
        <version>5.8.20</version>
    </dependency>
    
    <!-- 参数校验 -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-validation</artifactId>
    </dependency>
</dependencies>
```

### 3.3 配置文件 (application.yml)

```yaml
server:
  port: 8080
  servlet:
    context-path: /api

spring:
  datasource:
    driver-class-name: com.mysql.cj.jdbc.Driver
    url: jdbc:mysql://localhost:3306/garbage_classification?useUnicode=true&characterEncoding=utf8&serverTimezone=Asia/Shanghai
    username: root
    password: root
  
  redis:
    host: localhost
    port: 6379
    password: 
    database: 0
    timeout: 5000ms

mybatis-plus:
  mapper-locations: classpath:mapper/*.xml
  type-aliases-package: com.example.garbage.entity
  configuration:
    map-underscore-to-camel-case: true
    log-impl: org.apache.ibatis.logging.stdout.StdOutImpl

# MinIO 配置
minio:
  endpoint: http://localhost:9000
  accessKey: your_access_key
  secretKey: your_secret_key
  bucketName: garbage-images

# 百度 AI 配置
baidu:
  ai:
    appId: your_app_id
    apiKey: your_api_key
    secretKey: your_secret_key

# QQ 邮箱配置
spring:
  mail:
    host: smtp.qq.com
    port: 465
    username: your_qq@qq.com
    password: your_auth_code
    properties:
      mail:
        smtp:
          auth: true
          ssl:
            enable: true

# JWT 配置
jwt:
  secret: your_jwt_secret_key_here
  expiration: 86400000  # 24 小时

# 文件上传大小限制
spring:
  servlet:
    multipart:
      max-file-size: 5MB
      max-request-size: 5MB
```

---

## 四、开发规范

### 4.1 代码规范

#### 命名规范
- 类名：大驼峰命名 (CamelCase)
- 方法名：小驼峰命名 (camelCase)
- 常量：全大写，下划线分隔 (UPPER_CASE)
- 变量：小驼峰命名 (camelCase)
- 包名：全小写，点号分隔 (com.example.garbage)

#### 注释规范
```java
/**
 * 用户服务类
 * 提供用户注册、登录、信息管理等功能
 * 
 * @author Your Name
 * @version 1.0
 * @since 2024-01-01
 */
@Service
public class UserService {
    
    /**
     * 用户注册
     * 
     * @param request 注册请求参数
     * @return 用户信息
     * @throws BusinessException 当用户名已存在或验证码错误时抛出
     */
    @Transactional(rollbackFor = Exception.class)
    public UserVO register(RegisterRequest request) {
        // ...
    }
}
```

#### 异常处理规范
```java
// 统一业务异常
public class BusinessException extends RuntimeException {
    private Integer code;
    
    public BusinessException(String message) {
        super(message);
        this.code = 400;
    }
    
    public BusinessException(Integer code, String message) {
        super(message);
        this.code = code;
    }
}

// 全局异常处理器
@RestControllerAdvice
public class GlobalExceptionHandler {
    
    @ExceptionHandler(BusinessException.class)
    public CommonResult<Void> handleBusinessException(BusinessException e) {
        return CommonResult.failed(e.getMessage());
    }
    
    @ExceptionHandler(Exception.class)
    public CommonResult<Void> handleException(Exception e) {
        return CommonResult.failed("服务器内部错误");
    }
}
```

### 4.2 日志规范

```java
@Slf4j
@Service
public class UserService {
    
    public UserVO register(RegisterRequest request) {
        log.info("用户注册：username={}, email={}", request.getUsername(), request.getEmail());
        
        try {
            // 业务逻辑
            log.debug("验证码验证成功：email={}", request.getEmail());
        } catch (Exception e) {
            log.error("用户注册失败：username={}, error={}", request.getUsername(), e.getMessage(), e);
            throw new BusinessException("注册失败");
        }
    }
}
```

### 4.3 安全规范

#### 密码加密
```java
@Service
public class PasswordUtil {
    
    /**
     * 密码加密
     */
    public static String encode(String rawPassword) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        return encoder.encode(rawPassword);
    }
    
    /**
     * 密码验证
     */
    public static boolean matches(String rawPassword, String encodedPassword) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        return encoder.matches(rawPassword, encodedPassword);
    }
}
```

#### JWT Token 生成和验证
```java
@Component
public class JwtUtil {
    
    @Value("${jwt.secret}")
    private String secret;
    
    @Value("${jwt.expiration}")
    private Long expiration;
    
    /**
     * 生成 Token
     */
    public String generateToken(Long userId, String username) {
        return Jwts.builder()
            .setSubject(String.valueOf(userId))
            .claim("username", username)
            .setIssuedAt(new Date())
            .setExpiration(new Date(System.currentTimeMillis() + expiration))
            .signWith(SignatureAlgorithm.HS256, secret)
            .compact();
    }
    
    /**
     * 解析 Token
     */
    public Claims parseToken(String token) {
        return Jwts.parser()
            .setSigningKey(secret)
            .parseClaimsJws(token)
            .getBody();
    }
    
    /**
     * 获取用户 ID
     */
    public Long getUserIdFromToken(String token) {
        Claims claims = parseToken(token);
        return Long.parseLong(claims.getSubject());
    }
}
```

### 4.4 接口响应规范

```java
@Data
public class CommonResult<T> {
    private Integer code;
    private String message;
    private T data;
    
    public static <T> CommonResult<T> success(T data) {
        CommonResult<T> result = new CommonResult<>();
        result.setCode(200);
        result.setMessage("success");
        result.setData(data);
        return result;
    }
    
    public static <T> CommonResult<T> failed(String message) {
        CommonResult<T> result = new CommonResult<>();
        result.setCode(400);
        result.setMessage(message);
        return result;
    }
}
```

---

## 五、部署说明

### 5.1 环境要求

- JDK 1.8+
- Maven 3.6+
- MySQL 8.0+
- Redis 5.0+
- MinIO (可选)

### 5.2 部署步骤

```bash
# 1. 克隆代码
git clone <repository-url>
cd garbage-classification-backend

# 2. 修改配置文件
vim src/main/resources/application-prod.yml

# 3. 打包
mvn clean package -DskipTests

# 4. 运行
java -jar target/garbage-classification.jar

# 5. 后台运行 (生产环境)
nohup java -jar target/garbage-classification.jar > app.log 2>&1 &
```

### 5.3 Docker 部署

```dockerfile
FROM openjdk:8-jre-alpine
WORKDIR /app
COPY target/garbage-classification.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
```

---

## 六、测试要求

### 6.1 单元测试

```java
@SpringBootTest
class UserServiceTest {
    
    @Autowired
    private UserService userService;
    
    @Test
    void testRegister() {
        RegisterRequest request = new RegisterRequest();
        request.setUsername("testuser");
        request.setEmail("test@qq.com");
        request.setPassword("123456");
        request.setCode("123456");
        
        UserVO user = userService.register(request);
        assertNotNull(user);
        assertEquals("testuser", user.getUsername());
    }
}
```

### 6.2 接口测试

使用 Postman 或 JMeter 进行接口测试，确保所有 API 正常工作。

---

## 七、性能优化

### 7.1 Redis 缓存策略

```java
@Service
public class UserService {
    
    @Autowired
    private RedisTemplate<String, Object> redisTemplate;
    
    /**
     * 获取用户信息 (带缓存)
     */
    public UserVO getUserById(Long userId) {
        // 1. 从 Redis 获取缓存
        String key = "user:info:" + userId;
        UserVO cached = (UserVO) redisTemplate.opsForValue().get(key);
        if (cached != null) {
            return cached;
        }
        
        // 2. 从数据库查询
        User user = userMapper.selectById(userId);
        UserVO userVO = convertToVO(user);
        
        // 3. 写入 Redis，过期时间 30 分钟
        redisTemplate.opsForValue().set(key, userVO, 30, TimeUnit.MINUTES);
        
        return userVO;
    }
}
```

### 7.2 数据库索引优化

```sql
-- 常用查询字段添加索引
CREATE INDEX idx_user_status ON user_info(status);
CREATE INDEX idx_garbage_time ON garbage_record(recognize_time);
CREATE INDEX idx_activity_status ON activity(status, time);
```

---

## 八、监控和日志

### 8.1 健康检查

```java
@RestController
@RequestMapping("/actuator")
public class HealthController {
    
    @GetMapping("/health")
    public String health() {
        return "UP";
    }
}
```

### 8.2 日志收集

使用 Logback 或 Log4j2 进行日志收集，配合 ELK 栈进行日志分析。

---

## 九、总结

### 核心功能优先级

**P0 - 必须实现 (核心功能)**
1. 用户认证模块 (注册、登录、邮箱验证码)
2. 垃圾识别模块 (图片上传、AI 识别)
3. 积分系统 (积分获取、积分兑换)

**P1 - 重要功能**
4. 分类知识模块 (文章、视频)
5. 活动模块 (发布、报名)
6. 数据统计 (基础统计)

**P2 - 优化功能**
7. 第三方登录
8. 高级数据统计
9. 消息通知系统

### 开发周期估算

- P0 功能：2-3 周
- P0 + P1 功能：4-6 周
- 全部功能：8-10 周

---

**文档版本**: v1.0  
**最后更新**: 2024-01-15  
**作者**: 开发团队
