# QQ 邮箱验证码配置快速指南

## 📋 配置步骤总览

### 第一步：QQ 邮箱开启 SMTP 服务 (5 分钟)

1. **登录 QQ 邮箱**: https://mail.qq.com/

2. **进入设置**:
   - 点击顶部"设置"
   - 选择"账户"标签

3. **开启服务**:
   ```
   找到 "POP3/IMAP/SMTP/Exchange/CardDAV/CalDAV 服务"
   ↓
   点击"开启"IMAP/SMTP 服务
   ↓
   发送短信验证
   ↓
   获得 16 位授权码 ⭐ (重要！保存好)
   ```

4. **记录配置信息**:
   ```
   SMTP 服务器：smtp.qq.com
   SMTP 端口：465 (SSL)
   发件人：你的 QQ 号@qq.com
   授权码：xxxxxxxxxxxxxxxx (16 位)
   ```

---

### 第二步：前端配置 (已完成 ✅)

前端代码已经配置好，会自动调用后端 API 发送邮件。

**文件位置**:
- `utils/emailService.js` - 邮箱服务
- `pages/login.vue` - 登录页面

**开发环境**: 验证码仍会在页面显示，方便测试
**生产环境**: 自动调用后端 API 发送真实邮件

---

### 第三步：后端配置 (需要实现)

#### 方案 A: 使用提供的 SpringBoot 代码 (推荐)

1. **创建 SpringBoot 项目**
   - 使用 Spring Initializr: https://start.spring.io/
   - 添加依赖：Web, Mail, Redis, MyBatis Plus

2. **复制代码**
   - 查看 [`QQ_EMAIL_CONFIG.md`](f:\workspace\day01_demo\QQ_EMAIL_CONFIG.md) 完整代码
   - 复制配置文件和 Java 类到项目

3. **修改配置**
   ```yaml
   # application.yml
   spring:
     mail:
       username: 你的 QQ 号@qq.com
       password: 你的授权码
   ```

4. **启动测试**
   ```bash
   mvn spring-boot:run
   ```

#### 方案 B: 使用 Node.js (简单快速)

创建 `server.js`:

```javascript
const express = require('express');
const nodemailer = require('nodemailer');
const Redis = require('ioredis');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Redis 配置
const redis = new Redis();

// QQ 邮箱配置
const transporter = nodemailer.createTransport({
  host: 'smtp.qq.com',
  port: 465,
  secure: true,
  auth: {
    user: '你的 QQ 号@qq.com',
    pass: '你的授权码'
  }
});

// 生成验证码
function generateCode() {
  return Math.random().toString().slice(-6);
}

// 发送验证码接口
app.post('/api/user/send-code', async (req, res) => {
  const { email, type } = req.body;
  
  if (!email || !type) {
    return res.status(400).json({ code: 400, message: '参数错误' });
  }
  
  try {
    // 检查发送频率
    const limitKey = `email:limit:${email}`;
    const limitCount = await redis.get(limitKey);
    if (limitCount) {
      return res.status(429).json({ code: 429, message: '发送过于频繁' });
    }
    
    // 生成验证码
    const code = generateCode();
    
    // 存储到 Redis，5 分钟过期
    await redis.setex(`email:code:${email}:${type}`, 300, code);
    
    // 记录发送频率，60 秒
    await redis.setex(limitKey, 60, '1');
    
    // 发送邮件
    const mailOptions = {
      from: '"校园智能垃圾分类平台" <你的 QQ 号@qq.com>',
      to: email,
      subject: '【校园垃圾分类平台】邮箱验证码',
      html: `
        <div style="max-width: 600px; margin: 0 auto; padding: 30px; background: white; border-radius: 8px;">
          <h1 style="color: #667eea; text-align: center;">🗑️ 校园智能垃圾分类平台</h1>
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; font-size: 32px; font-weight: bold; padding: 15px; text-align: center; border-radius: 8px; margin: 20px 0;">
            ${code}
          </div>
          <p>尊敬的用户：</p>
          <p>您正在进行<strong>${type === 'REGISTER' ? '注册' : '重置密码'}</strong>操作，请使用以上验证码。</p>
          <p style="color: #67C23A; background: #f0f9eb; padding: 15px; border-radius: 4px;">
            <strong>温馨提示：</strong><br>
            • 验证码有效期为 5 分钟<br>
            • 请勿将验证码告知他人<br>
            • 如非本人操作，请忽略此邮件
          </p>
          <p style="text-align: center; color: #999; font-size: 12px; margin-top: 30px;">
            © 2024 校园智能垃圾分类平台
          </p>
        </div>
      `
    };
    
    await transporter.sendMail(mailOptions);
    
    res.json({ code: 200, message: '验证码已发送' });
  } catch (error) {
    console.error('发送失败:', error);
    res.status(500).json({ code: 500, message: '发送失败：' + error.message });
  }
});

// 验证验证码接口
app.post('/api/user/verify-code', async (req, res) => {
  const { email, code, type } = req.body;
  
  if (!email || !code || !type) {
    return res.status(400).json({ code: 400, message: '参数错误' });
  }
  
  try {
    const storedCode = await redis.get(`email:code:${email}:${type}`);
    
    if (!storedCode) {
      return res.status(400).json({ code: 400, message: '验证码不存在或已过期' });
    }
    
    if (storedCode !== code) {
      return res.status(400).json({ code: 400, message: '验证码错误' });
    }
    
    // 验证成功，删除验证码
    await redis.del(`email:code:${email}:${type}`);
    
    res.json({ code: 200, message: '验证成功' });
  } catch (error) {
    console.error('验证失败:', error);
    res.status(500).json({ code: 500, message: '验证失败' });
  }
});

// 启动服务器
const PORT = process.env.PORT || 10010;
app.listen(PORT, () => {
  console.log(`服务器运行在端口 ${PORT}`);
  console.log(`API 地址：http://localhost:${PORT}/api/user/send-code`);
});
```

**安装依赖**:
```bash
npm install express nodemailer ioredis cors body-parser
```

**启动服务器**:
```bash
node server.js
```

---

### 第四步：测试验证

#### 1. 测试后端 API

使用 Postman 或 curl:

```bash
# 发送验证码
curl -X POST http://localhost:10010/api/user/send-code \
  -H "Content-Type: application/json" \
  -d '{"email":"test@qq.com","type":"REGISTER"}'

# 验证验证码
curl -X POST http://localhost:10010/api/user/verify-code \
  -H "Content-Type: application/json" \
  -d '{"email":"test@qq.com","code":"123456","type":"REGISTER"}'
```

#### 2. 测试前端

1. 访问：http://localhost:58931/login
2. 输入邮箱地址
3. 点击"获取验证码"
4. 登录 QQ 邮箱查看邮件
5. 输入验证码完成注册

---

## 🔧 配置检查清单

### QQ 邮箱配置
- [ ] 已登录 QQ 邮箱
- [ ] 已开启 IMAP/SMTP 服务
- [ ] 已生成 16 位授权码
- [ ] 已记录 SMTP 服务器和端口

### 后端配置
- [ ] 已创建 SpringBoot/Node.js 项目
- [ ] 已安装邮件发送依赖
- [ ] 已配置 Redis
- [ ] 已配置 QQ 邮箱信息
- [ ] 后端服务已启动

### 前端配置
- [ ] nuxt.config.js 已配置 axios 代理
- [ ] 前端可以访问后端 API
- [ ] 开发环境仍显示验证码提示

### 测试验证
- [ ] 后端 API 可以正常调用
- [ ] 邮件可以正常发送
- [ ] 验证码可以正常验证
- [ ] 前端注册流程正常

---

## 📝 常见问题速查

### Q1: 授权码在哪里获取？
**A**: QQ 邮箱 → 设置 → 账户 → POP3/IMAP/SMTP 服务 → 生成授权码

### Q2: 邮件发送失败？
**A**: 
- 检查授权码是否正确
- 检查 SMTP 服务是否开启
- 检查端口 465 是否被防火墙阻止
- 查看后端日志错误信息

### Q3: Redis 连接失败？
**A**:
```bash
# Windows 启动 Redis
redis-server

# 检查 Redis 是否运行
redis-cli ping
# 应该返回 PONG
```

### Q4: 前端无法访问后端 API？
**A**: 在 `nuxt.config.js` 配置代理:
```javascript
axios: {
  baseURL: 'http://localhost:10010/',
}
```

### Q5: 如何限制发送频率？
**A**: 代码中已实现 Redis 限流:
- 每个邮箱 60 秒内只能发送 1 次
- 可调整 `redis.setex(limitKey, 60, '1')` 中的时间

---

## 🚀 快速开始 (Node.js 方案)

### 1. 创建项目文件
```bash
mkdir garbage-backend
cd garbage-backend
npm init -y
npm install express nodemailer ioredis cors body-parser
```

### 2. 创建 server.js
复制上面的 Node.js 代码到 `server.js`

### 3. 修改配置
```javascript
const transporter = nodemailer.createTransport({
  host: 'smtp.qq.com',
  port: 465,
  secure: true,
  auth: {
    user: '你的 QQ 号@qq.com',  // 修改这里
    pass: '你的授权码'          // 修改这里
  }
});
```

### 4. 启动 Redis
```bash
redis-server
```

### 5. 启动服务
```bash
node server.js
```

### 6. 测试
访问前端：http://localhost:58931/login

---

## 📚 相关文档

- **完整配置文档**: [`QQ_EMAIL_CONFIG.md`](f:\workspace\day01_demo\QQ_EMAIL_CONFIG.md)
- **API 接口文档**: [`API_DOCUMENTATION.md`](f:\workspace\day01_demo\API_DOCUMENTATION.md)
- **邮箱服务指南**: [`EMAIL_SERVICE_GUIDE.md`](f:\workspace\day01_demo\EMAIL_SERVICE_GUIDE.md)
- **后端项目结构**: [`BACKEND_PROJECT.md`](f:\workspace\day01_demo\BACKEND_PROJECT.md)

---

## ✅ 完成状态

- [x] 前端邮箱服务已配置
- [x] 登录页面已集成验证码功能
- [x] 开发环境验证码提示
- [x] 生产环境 API 调用逻辑
- [ ] 后端 SpringBoot 项目 (需自行创建)
- [ ] QQ 邮箱 SMTP 配置 (需按步骤操作)
- [ ] Redis 服务 (需安装启动)

---

**按照以上步骤操作，即可实现真实的 QQ 邮箱验证码发送功能！** 🎉

如有问题，请查看详细文档或联系技术支持。
