# 校园智能垃圾分类平台

## 项目简介
这是一个基于 Vue2 + Element UI + Nuxt.js 的校园智能垃圾分类平台，集成了 AI 识别、积分兑换、知识科普、活动管理、数据统计等功能模块。

## 技术栈

### 前端
- **框架**: Vue 2.7.10
- **UI 库**: Element UI 2.15.10
- **服务端渲染**: Nuxt.js 2.15.8
- **HTTP 客户端**: @nuxtjs/axios
- **工具库**: js-cookie

### 后端 (规划)
- **框架**: SpringBoot 2.7.x
- **ORM**: MyBatis Plus
- **数据库**: MySQL 8.0 + Redis
- **文件存储**: MinIO
- **AI 服务**: 百度 AI 开放平台

## 功能模块

### 1. 垃圾识别模块 📸
- 上传垃圾图片
- AI 智能识别垃圾类型
- 提供投放建议
- 查看识别历史

**技术实现**:
- 前端：图片上传、预览
- 后端：调用百度 AI 图像识别 API
- 存储：MinIO 存储图片

### 2. 积分兑换模块 🎁
- 用户积分管理
- 积分商城
- 积分任务系统 (签到、答题、识别、分享)
- 兑换记录

**技术实现**:
- Redis 缓存积分数据
- 分布式锁防止超兑
- 积分流水记录

### 3. 分类知识模块 📚
- 科普文章浏览
- 教学视频观看
- 垃圾分类指南
- 搜索功能

**技术实现**:
- 富文本编辑器
- 视频播放器
- Elasticsearch 全文搜索

### 4. 活动模块 🎉
- 活动列表展示
- 在线报名
- 活动发布
- 我的报名管理

**技术实现**:
- 活动状态管理
- 报名并发控制
- 活动海报上传

### 5. 数据统计模块 📊
- 数据概览 (参与人数、识别总数、正确率、活动参与率)
- 垃圾分类统计 (饼图、折线图、柱状图)
- 用户统计 (活跃度排行、增长趋势)
- 活动统计 (类型分布、满意度)
- 积分统计 (获取方式、兑换趋势)

**技术实现**:
- ECharts 数据可视化
- Redis 缓存统计数据
- 定时任务更新统计

### 6. 用户认证模块 👤
- 用户注册 (邮箱验证码)
- 用户登录 (JWT Token)
- 忘记密码
- 第三方登录 (微信、QQ、GitHub)

**技术实现**:
- JWT Token 认证
- BCrypt 密码加密
- Redis 存储验证码

## 项目结构

```
day01_demo/
├── components/           # 组件目录
├── layouts/             # 布局目录
│   ├── default.vue     # 默认布局
│   └── blank.vue       # 空白布局 (用于登录页)
├── pages/               # 页面目录
│   ├── index.vue       # 首页
│   ├── login.vue       # 登录注册页
│   └── garbage/        # 垃圾分类相关页面
│       ├── recognize.vue    # 垃圾识别
│       ├── points.vue       # 积分兑换
│       ├── knowledge.vue    # 分类知识
│       ├── activity.vue     # 活动报名
│       └── statistics.vue   # 数据统计
├── plugins/             # 插件目录
├── static/              # 静态资源
├── store/               # Vuex 状态管理
├── utils/               # 工具函数
├── nuxt.config.js       # Nuxt 配置文件
└── package.json         # 项目依赖
```

## 快速开始

### 安装依赖
```bash
npm install
```

### 开发模式
```bash
npm run dev
```
访问：http://localhost:3000 (或随机端口)

### 生产打包
```bash
npm run build
npm run start
```

## 页面展示

### 1. 登录注册页
- 访问路径：`/login`
- 功能：用户登录、注册、第三方登录
- 特性：响应式设计、表单验证、验证码发送

### 2. 首页
- 访问路径：`/`
- 功能：展示所有模块入口、用户信息
- 特性：卡片式布局、悬停动画

### 3. 垃圾识别页
- 访问路径：`/garbage/recognize`
- 功能：图片上传、AI 识别、历史记录
- 特性：拖拽上传、实时预览、识别动画

### 4. 积分兑换页
- 访问路径：`/garbage/points`
- 功能：积分商城、任务系统、兑换记录
- 特性：Tab 切换、积分卡片、进度条

### 5. 分类知识页
- 访问路径：`/garbage/knowledge`
- 功能：文章列表、视频列表、分类指南
- 特性：搜索功能、标签筛选、对话框展示

### 6. 活动报名页
- 访问路径：`/garbage/activity`
- 功能：活动列表、我的报名、发布活动
- 特性：报名进度条、表单验证、海报上传

### 7. 数据统计页
- 访问路径：`/garbage/statistics`
- 功能：数据概览、各类统计图表
- 特性：ECharts 图表、数据表格、响应式布局

## API 接口

详细接口文档请查看:
- [API 接口文档](./API_DOCUMENTATION.md)
- [用户认证接口](./USER_API.md)
- [后端项目结构](./BACKEND_PROJECT.md)

### 主要接口

#### 用户认证
- `POST /api/user/register` - 用户注册
- `POST /api/user/login` - 用户登录
- `POST /api/user/send-code` - 发送验证码
- `GET /api/user/info` - 获取用户信息
- `POST /api/user/logout` - 退出登录

#### 垃圾识别
- `POST /api/garbage/recognize` - 识别垃圾图片
- `GET /api/garbage/history` - 获取识别历史

#### 积分兑换
- `GET /api/points/user/{userId}` - 获取用户积分
- `GET /api/points/goods` - 获取商品列表
- `POST /api/points/exchange` - 兑换商品
- `POST /api/points/task/complete` - 完成任务

#### 分类知识
- `GET /api/knowledge/search` - 搜索知识
- `GET /api/knowledge/article/{id}` - 获取文章详情
- `GET /api/knowledge/video` - 获取视频列表

#### 活动管理
- `GET /api/activity/list` - 获取活动列表
- `POST /api/activity/register` - 报名活动
- `POST /api/activity/publish` - 发布活动

#### 数据统计
- `GET /api/statistics/overview` - 获取数据概览
- `GET /api/statistics/classification` - 垃圾分类统计
- `GET /api/statistics/user-ranking` - 用户排行

## 数据库设计

### 核心表结构

1. **用户表** (`user_info`)
   - 用户基本信息、密码、邮箱等

2. **垃圾识别记录表** (`garbage_record`)
   - 识别历史、垃圾类型、置信度等

3. **用户积分表** (`user_points`)
   - 当前积分、累计积分、已用积分

4. **积分流水表** (`points_transaction`)
   - 积分变动记录

5. **积分商品表** (`goods`)
   - 商品信息、所需积分、库存

6. **知识内容表** (`knowledge`)
   - 文章、视频内容

7. **活动表** (`activity`)
   - 活动信息、报名人数

8. **活动报名表** (`activity_register`)
   - 用户报名记录

## 部署说明

### 前端部署
```bash
# 1. 安装依赖
npm install

# 2. 打包
npm run build

# 3. 启动
npm run start
```

### 后端部署 (待实现)
```bash
# 1. 配置数据库、Redis、MinIO

# 2. 修改配置文件
# application.yml

# 3. Maven 打包
mvn clean package

# 4. 运行
java -jar target/garbage-classification.jar
```

## 开发规范

### 代码风格
- 使用 ESLint 进行代码检查
- 遵循 Vue 官方风格指南
- 使用 Prettier 格式化代码

### Git 提交规范
```
feat: 新功能
fix: 修复 bug
docs: 文档更新
style: 代码格式调整
refactor: 重构代码
test: 测试相关
chore: 构建/工具链相关
```

### 分支管理
- `main` - 主分支，生产环境代码
- `dev` - 开发分支
- `feature/*` - 功能分支

## 项目亮点

1. **AI 智能识别**: 集成百度 AI，准确识别垃圾类型
2. **积分激励系统**: 通过积分鼓励用户参与环保活动
3. **数据可视化**: ECharts 图表展示垃圾分类数据
4. **响应式设计**: 适配各种屏幕尺寸
5. **服务端渲染**: Nuxt.js SSR 提升 SEO 和首屏加载速度
6. **安全性**: JWT 认证、密码加密、验证码机制

## 后续优化

### 功能优化
- [ ] 添加移动端适配 (Vant UI)
- [ ] 增加垃圾分类答题功能
- [ ] 添加社区分享功能
- [ ] 实现排行榜功能
- [ ] 添加消息通知系统

### 性能优化
- [ ] 图片懒加载
- [ ] 组件按需加载
- [ ] Redis 缓存优化
- [ ] 数据库查询优化
- [ ] CDN 加速

### 技术升级
- [ ] 迁移到 Vue 3 + Vite
- [ ] 使用 TypeScript
- [ ] 引入单元测试
- [ ] 添加 E2E 测试

## 常见问题

### Q: 图片上传失败？
A: 检查文件大小 (不超过 5MB) 和格式 (jpg/png)

### Q: 登录状态丢失？
A: 检查 localStorage 是否被清空，Token 是否过期

### Q: 端口被占用？
A: Nuxt 会自动选择随机端口，或在 nuxt.config.js 中指定端口

## 联系方式

如有问题或建议，请联系开发团队。

## 许可证

MIT License

---

**© 2024 校园智能垃圾分类平台**
