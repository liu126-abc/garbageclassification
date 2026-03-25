# 校园智能垃圾分类平台 - API 接口文档

## 项目概述
校园智能垃圾分类平台是一个集成了 AI 识别、积分兑换、知识科普、活动管理、数据统计的综合性环保教育平台。

## 技术栈
- **前端**: Vue2 + Element UI + Nuxt.js
- **后端**: SpringBoot + MyBatis Plus
- **数据库**: MySQL + Redis
- **文件存储**: MinIO
- **AI 识别**: 百度 AI 开放平台

---

## API 接口列表

### 1. 垃圾识别模块

#### 1.1 上传识别垃圾图片
```
POST /api/garbage/recognize
Content-Type: multipart/form-data

请求参数:
- file: 图片文件 (必填)
- userId: 用户 ID(可选)

响应示例:
{
  "code": 200,
  "message": "success",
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
```

#### 1.2 获取识别历史
```
GET /api/garbage/history?userId={userId}&page=1&size=10

响应示例:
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
```

---

### 2. 积分兑换模块

#### 2.1 获取用户积分信息
```
GET /api/points/user/{userId}

响应示例:
{
  "code": 200,
  "data": {
    "userId": "1001",
    "currentPoints": 580,
    "totalPoints": 1200,
    "usedPoints": 620
  }
}
```

#### 2.2 获取商品列表
```
GET /api/points/goods?page=1&size=10

响应示例:
{
  "code": 200,
  "data": {
    "total": 20,
    "records": [
      {
        "id": "1",
        "name": "环保笔记本",
        "description": "再生纸制作，环保实用",
        "points": 200,
        "stock": 100,
        "image": "https://..."
      }
    ]
  }
}
```

#### 2.3 兑换商品
```
POST /api/points/exchange
Content-Type: application/json

请求体:
{
  "userId": "1001",
  "goodsId": "1",
  "quantity": 1
}

响应示例:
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
```

#### 2.4 完成积分任务
```
POST /api/points/task/complete
Content-Type: application/json

请求体:
{
  "userId": "1001",
  "taskId": "1",
  "taskType": "SIGN_IN" // 任务类型：SIGN_IN, QUIZ, RECOGNIZE, SHARE, ACTIVITY
}

响应示例:
{
  "code": 200,
  "message": "任务完成，获得 20 积分",
  "data": {
    "points": 20,
    "totalPoints": 600
  }
}
```

---

### 3. 分类知识模块

#### 3.1 搜索知识内容
```
GET /api/knowledge/search?keyword=可回收物&type=ARTICLE&page=1&size=10

参数说明:
- keyword: 搜索关键词
- type: 类型 (ARTICLE:文章，VIDEO:视频，ALL:全部)

响应示例:
{
  "code": 200,
  "data": {
    "total": 30,
    "records": [
      {
        "id": "1",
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
```

#### 3.2 获取文章详情
```
GET /api/knowledge/article/{id}

响应示例:
{
  "code": 200,
  "data": {
    "id": "1",
    "title": "可回收物的分类与处理",
    "content": "<p>详细内容...</p>",
    "author": "环保达人",
    "publishTime": "2024-01-14",
    "views": 857,
    "likes": 67
  }
}
```

#### 3.3 获取视频列表
```
GET /api/knowledge/video?page=1&size=10

响应示例:
{
  "code": 200,
  "data": {
    "records": [
      {
        "id": "1",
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
```

---

### 4. 活动模块

#### 4.1 获取活动列表
```
GET /api/activity/list?status=REGISTERING&page=1&size=10

参数说明:
- status: 活动状态 (REGISTERING:报名中，FULL:已满员，ENDED:已结束)

响应示例:
{
  "code": 200,
  "data": {
    "total": 10,
    "records": [
      {
        "id": "1",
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
```

#### 4.2 报名活动
```
POST /api/activity/register
Content-Type: application/json

请求体:
{
  "activityId": "1",
  "userId": "1001"
}

响应示例:
{
  "code": 200,
  "message": "报名成功",
  "data": {
    "registerId": "REG20240115001",
    "activityTitle": "校园垃圾分类宣传活动",
    "status": "已报名"
  }
}
```

#### 4.3 取消报名
```
DELETE /api/activity/register/{registerId}

响应示例:
{
  "code": 200,
  "message": "已取消报名"
}
```

#### 4.4 发布活动
```
POST /api/activity/publish
Content-Type: application/json

请求体:
{
  "title": "环保手工制作工作坊",
  "time": "2024-01-22 10:00:00",
  "location": "艺术中心 302",
  "maxPeople": 50,
  "description": "利用废旧物品制作手工艺品...",
  "posterUrl": "https://..."
}

响应示例:
{
  "code": 200,
  "message": "活动发布成功",
  "data": {
    "activityId": "2"
  }
}
```

---

### 5. 数据统计模块

#### 5.1 获取数据概览
```
GET /api/statistics/overview

响应示例:
{
  "code": 200,
  "data": {
    "participants": 1234,
    "totalRecognitions": 5678,
    "accuracyRate": 92.5,
    "activityRate": 78.3
  }
}
```

#### 5.2 获取垃圾分类统计
```
GET /api/statistics/classification?type=PIE

参数说明:
- type: 图表类型 (PIE:饼图，LINE:折线图，BAR:柱状图)

响应示例:
{
  "code": 200,
  "data": {
    "recyclable": 1048,
    "kitchen": 735,
    "hazardous": 580,
    "other": 484
  }
}
```

#### 5.3 获取用户排行
```
GET /api/statistics/user-ranking?limit=10

响应示例:
{
  "code": 200,
  "data": [
    {
      "userId": "1001",
      "username": "张三",
      "points": 2580,
      "recognitions": 156,
      "activities": 12
    }
  ]
}
```

#### 5.4 获取活动统计
```
GET /api/statistics/activity

响应示例:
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
```

---

## 错误码说明

| 错误码 | 说明 |
|--------|------|
| 200 | 成功 |
| 400 | 请求参数错误 |
| 401 | 未授权 |
| 403 | 禁止访问 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

---

## 安全说明
1. 所有接口需要添加用户认证 (Token 验证)
2. 敏感操作需要记录日志
3. 文件上传需要限制大小和类型
4. 接口需要添加限流保护

---

## 性能优化
1. 使用 Redis 缓存热点数据 (用户积分、商品列表等)
2. 图片文件使用 MinIO 对象存储
3. 数据库查询添加索引优化
4. 使用异步处理耗时操作 (如 AI 识别)

---

## 部署说明

### 后端部署
```bash
# 1. 配置数据库
# 修改 application.yml 中的数据库连接

# 2. 配置 MinIO
minio:
  endpoint: http://localhost:9000
  accessKey: your_access_key
  secretKey: your_secret_key

# 3. 配置百度 AI
baidu:
  app-id: your_app_id
  api-key: your_api_key
  secret-key: your_secret_key

# 4. 打包运行
mvn clean package
java -jar target/garbage-classification.jar
```

### 前端部署
```bash
# 1. 安装依赖
npm install

# 2. 开发环境运行
npm run dev

# 3. 生产环境打包
npm run build
npm run start
```

---

## 联系信息
如有问题，请联系开发团队。
