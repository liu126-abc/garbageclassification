# 🚀 前后端联调启动指南

## ✅ 已完成的配置

### 后端配置
- ✅ Spring Boot 端口：8080
- ✅ CORS 跨域：允许所有来源
- ✅ 文件上传：支持最大 10MB
- ✅ MySQL 数据库连接
- ✅ 阿里云 AI 集成

### 前端配置
- ✅ Axios 基础路径：http://localhost:8080/
- ✅ 登录接口对接
- ✅ 垃圾识别接口对接
- ✅ Element UI 组件库
- ✅ 响应拦截器配置

---

## 🎯 启动步骤

### 第一步：启动后端

```bash
# 方式 1：使用 Maven
cd E:\workspaces 02\garbage-classification
mvn spring-boot:run

# 方式 2：直接运行 Java 应用
# 在 IDEA 中打开项目，运行 GarbageClassificationApplication.java
```

**验证后端启动成功：**
- 控制台输出：`Started GarbageClassificationApplication in X seconds`
- 访问：http://localhost:8080/api/user/list 应该返回 JSON

### 第二步：启动前端

```bash
cd E:\workspaces 02\day01_demo

# 首次运行需要安装依赖
npm install

# 启动开发服务器
npm run dev
```

**验证前端启动成功：**
- 控制台输出：`Nuxt @ v2.x listening on http://localhost:3000`
- 访问：http://localhost:3000

---

## 🔧 数据库初始化

如果还没有初始化数据库：

1. **创建数据库**
```sql
CREATE DATABASE garbage DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. **导入数据**
```bash
# 在 MySQL 中执行
source E:\workspaces 02\garbage-classification\src\main\resources\sql\init.sql
```

3. **修改数据库配置（如果需要）**
编辑 `application.yml`:
```yaml
spring:
  datasource:
    url: jdbc:mysql://127.0.0.1:3306/garbage?useUnicode=true&characterEncoding=utf-8
    username: root      # 你的 MySQL 用户名
    password: 123456    # 你的 MySQL 密码
```

---

## 📝 测试功能

### 1. 用户登录/注册
- 访问 http://localhost:3000/login
- 尝试注册一个新用户
- 使用注册的账号登录

### 2. 垃圾识别
- 登录后进入首页
- 点击"垃圾识别"模块
- 上传一张垃圾图片
- 查看 AI 识别结果

### 3. 其他功能
- 积分兑换
- 分类知识
- 活动报名
- 数据统计

---

## 🐛 常见问题排查

### 问题 1：前端无法连接后端
**现象**：前端调用 API 时出现 Network Error

**解决**：
1. 检查后端是否正常启动（访问 http://localhost:8080）
2. 确认 nuxt.config.js 中 axios baseURL 是 8080
3. 检查防火墙设置

### 问题 2：CORS 跨域错误
**现象**：浏览器控制台报 CORS 错误

**解决**：
1. 确认 GlobalCorsConfig 类存在且配置正确
2. 重启后端服务
3. 清除浏览器缓存

### 问题 3：数据库连接失败
**现象**：后端启动时报数据库连接错误

**解决**：
1. 确认 MySQL 服务已启动
2. 检查数据库名、用户名、密码是否正确
3. 确认数据库字符集为 utf8mb4

### 问题 4：图片上传失败
**现象**：上传图片时返回 400 或 500 错误

**解决**：
1. 检查 uploads/images/目录是否存在
2. 确认 application.yml 中上传大小限制配置
3. 检查文件权限

---

## 📊 接口测试工具

### 使用 Postman 测试

**导入集合配置：**
- Base URL: `http://localhost:8080`

**测试登录接口：**
```
POST /api/user/login
Content-Type: application/json
{
  "username": "admin",
  "password": "123456"
}
```

**测试垃圾识别：**
```
POST /api/ai/garbage/recognize
Content-Type: multipart/form-data
file: [选择图片]
```

---

## 🔐 默认测试账号

数据库 init.sql 中预置的账号：

| 用户名 | 密码 | 角色 |
|--------|------|------|
| admin | 123456 | 管理员 |
| student1 | 123456 | 学生 |
| student2 | 123456 | 学生 |

---

## 📱 前端页面路由

| 页面 | 路由 | 说明 |
|------|------|------|
| 登录页 | /login | 用户登录/注册 |
| 首页 | / | 主页面 |
| 垃圾识别 | /garbage/recognize | 图片识别 |
| 积分兑换 | /garbage/points | 积分商城 |
| 分类知识 | /garbage/knowledge | 科普文章 |
| 活动报名 | /garbage/activity | 活动列表 |
| 数据统计 | /garbage/statistics | 统计数据 |

---

## 🎉 对接完成标志

✅ 后端启动成功，无报错
✅ 前端启动成功，能正常访问
✅ 登录功能可用
✅ 垃圾识别功能可用
✅ 数据库正常读写

---

## 📞 如需帮助

遇到问题可以：
1. 查看后端控制台日志
2. 查看前端浏览器控制台
3. 参考 API_INTEGRATION.md 文档
4. 检查网络请求和响应

祝调试顺利！🚀
