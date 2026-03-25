# 管理员界面使用指南

## 📋 功能概述

已为您创建了一个完整的管理员后台界面，包含以下功能模块：

### 1. 登录页面 (`/admin/login`)
- 管理员身份验证
- 记住密码功能
- 角色权限验证（仅 admin 角色可登录）

### 2. 首页 Dashboard (`/admin/index`)
- 数据统计卡片（用户总数、积分总量、垃圾分类记录、活动数量）
- 快捷操作入口
- 最新用户列表
- 系统信息展示
- 最近更新日志

### 3. 用户管理 (`/admin/users`)
- 用户列表展示与搜索
- 用户信息编辑（昵称、角色、积分余额）
- 积分操作（增加/减少积分）
- 批量操作支持
- 分页显示

### 4. 积分管理 (`/admin/points`)
- 积分统计概览（平台积分总量、今日发放/扣除、有积分用户数）
- 批量积分操作
- 积分变动记录查询
- 筛选与导出功能

### 5. 垃圾分类管理 (`/admin/garbage`)
- 垃圾分类列表展示
- 垃圾分类增删改查
- 图片预览功能
- 分类标签显示

### 6. 活动管理 (`/admin/activity`)
- 活动列表展示
- 活动状态管理
- 活动时间管理

### 7. 文章管理 (`/admin/article`)
- 文章列表展示
- 文章发布与管理
- 文章分类管理

### 8. 礼品管理 (`/admin/gift`)
- 礼品列表展示
- 礼品上下架管理
- 库存管理
- 图片预览

### 9. 订单管理 (`/admin/order`)
- 订单列表展示
- 订单处理与取消
- 订单状态跟踪

## 🚀 启动步骤

### 1. 确保后端服务运行
```bash
# 在 garbage-classification 项目目录下
cd E:\workspaces 02\garbage-classification
mvn spring-boot:run
# 或者
java -jar target/garbage-classification-*.jar
```

### 2. 启动前端项目
```bash
# 在 day01_demo 项目目录下
cd E:\workspaces 02\day01_demo
npm install
npm run dev
```

### 3. 访问管理员界面
打开浏览器访问：`http://localhost:3000/admin/login`

## 🔐 默认管理员账号

需要使用数据库中已存在的 admin 角色账号登录。如果没有，请在数据库中插入测试数据：

```sql
INSERT INTO users (username, password, nickname, role, points_balance) 
VALUES ('admin', 'e10adc3949ba59abbe56e057f20f883e', '超级管理员', 'admin', 0);
-- 默认密码：123456 (MD5 加密)
```

## 📁 文件结构

```
day01_demo/
├── layouts/
│   └── admin.vue              # 管理员布局
├── pages/
│   ├── admin/
│   │   ├── login.vue          # 登录页面
│   │   ├── index.vue          # 首页
│   │   ├── users.vue          # 用户管理
│   │   ├── points.vue         # 积分管理
│   │   ├── garbage.vue        # 垃圾管理
│   │   ├── activity.vue       # 活动管理
│   │   ├── article.vue        # 文章管理
│   │   ├── gift.vue           # 礼品管理
│   │   └── order.vue          # 订单管理
│   └── ...
└── ...
```

## 🎨 界面特点

- **响应式设计**：适配 PC 端和移动端
- **侧边栏导航**：可折叠的侧边栏菜单
- **面包屑导航**：清晰的面包屑路径
- **Element UI**：美观的 UI 组件
- **权限控制**：基于角色的访问控制
- **本地存储**：Token 和用户信息持久化

## ⚙️ API 接口说明

管理员界面调用了以下后端接口：

### 用户相关
- `POST /api/user/login` - 用户登录
- `GET /api/user/list` - 获取用户列表
- `GET /api/user/{id}` - 获取用户详情
- `PUT /api/user/{id}` - 更新用户信息
- `POST /api/user/{userId}/points/add` - 增加积分
- `POST /api/user/{userId}/points/reduce` - 减少积分
- `GET /api/user/{userId}/points/logs` - 获取积分记录

### 其他接口（待实现）
- 垃圾分类管理接口
- 活动管理接口
- 文章管理接口
- 礼品管理接口
- 订单管理接口

## 🔧 配置说明

### Axios 配置
在 `nuxt.config.js` 中已配置：
```javascript
axios: {
  baseURL: 'http://localhost:8080/'
}
```

如果后端地址不同，请修改此配置。

## 📝 使用提示

1. **首次使用**：确保数据库中有 admin 角色的用户
2. **权限控制**：只有 admin 角色可以访问管理后台
3. **Token 管理**：登录后 Token 保存在 localStorage 中
4. **退出登录**：点击右上角用户名，选择"退出登录"
5. **记住密码**：勾选"记住密码"后会自动保存账号信息

## 🛠️ 后续开发建议

1. **完善后端接口**：部分管理功能需要对应的后端接口支持
2. **添加权限验证中间件**：增强路由权限控制
3. **优化用户体验**：添加加载状态、错误提示等
4. **数据验证**：加强表单验证和数据校验
5. **日志记录**：添加管理员操作日志
6. **导出功能**：实现 Excel 导出等实用功能

## 🎯 快速测试

1. 访问 `http://localhost:3000/admin/login`
2. 输入管理员账号密码
3. 成功登录后浏览各个管理模块
4. 测试用户管理、积分管理等功能

---

**© 2024-2026 校园智能垃圾分类管理平台**
