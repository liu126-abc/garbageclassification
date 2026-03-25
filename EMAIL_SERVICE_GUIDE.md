# 邮箱验证码服务使用说明

## 功能说明

本项目实现了一个**模拟的邮箱验证码服务**,用于前端演示和开发。该服务可以生成、发送和验证 6 位数字验证码。

## 使用方法

### 1. 开发环境使用

在开发环境下，系统会自动在浏览器控制台和页面上显示验证码，方便测试。

#### 查看验证码的方式:

**方式一**: 浏览器控制台
- 点击"获取验证码"按钮后，打开浏览器开发者工具 (F12)
- 在 Console 中可以看到类似输出:
  ```
  📧 验证码邮件已发送到：test@example.com
  验证码：123456 (5 分钟有效)
  ```

**方式二**: 页面提示框 (新增)
- 在注册页面输入邮箱后点击"获取验证码"
- 验证码输入框下方会显示一个蓝色提示框
- 提示框中会显示:
  - 验证码数字 (大号字体)
  - 发送时间

**方式三**: localStorage 查看
```javascript
// 在浏览器控制台执行
const code = localStorage.getItem('dev_verification_code')
console.log(JSON.parse(code))
// 输出:
// {
//   email: "test@example.com",
//   code: "123456",
//   type: "REGISTER",
//   sendTime: "2024-01-15 10:30:00"
// }
```

### 2. 验证码规则

- **验证码格式**: 6 位数字
- **有效期**: 5 分钟
- **使用次数**: 一次性 (验证后立即失效)
- **发送间隔**: 60 秒倒计时

### 3. 测试流程

#### 完整注册测试:

1. 访问登录页面: `http://localhost:57761/login`
2. 切换到"注册"标签
3. 填写用户名 (4-16 位)
4. 填写邮箱 (任意格式正确的邮箱，如：test@example.com)
5. 点击"获取验证码"按钮
6. 查看页面上的蓝色提示框，获取验证码
7. 输入验证码
8. 填写密码 (6-20 位)
9. 确认密码
10. 勾选同意用户协议
11. 点击"注册"按钮

### 4. API 使用示例

#### 发送验证码
```javascript
import { sendVerificationCode } from '@/utils/emailService'

// 发送验证码
const success = await sendVerificationCode('test@example.com', 'REGISTER')
console.log('发送成功:', success)
```

#### 验证验证码
```javascript
import { verifyCode } from '@/utils/emailService'

// 验证验证码
const valid = await verifyCode('test@example.com', '123456', 'REGISTER')
console.log('验证结果:', valid) // true 或 false
```

#### 获取开发环境验证码
```javascript
import { getDevVerificationCode } from '@/utils/emailService'

// 获取最近发送的验证码
const codeInfo = getDevVerificationCode()
console.log('验证码信息:', codeInfo)
```

### 5. 全局使用 (Vue 组件中)

在插件注册后，可以在任何 Vue 组件中通过 `this.$emailService` 访问:

```vue
<script>
export default {
  methods: {
    async handleSendCode() {
      // 使用全局服务
      const success = await this.$emailService.sendCode(
        this.email,
        'REGISTER'
      )
      
      if (success) {
        this.$message.success('验证码已发送')
      }
    }
  }
}
</script>
```

## 注意事项

### ⚠️ 重要提示

1. **这是模拟服务**: 当前实现仅用于前端开发和演示，不会真正发送邮件
2. **生产环境需替换**: 实际项目需要:
   - 创建后端 API 接口
   - 配置真实的邮件服务器 (SMTP)
   - 使用 Redis 存储验证码
   - 实现邮件发送服务

### 生产环境实现方案

#### 后端 API 示例 (SpringBoot):

```java
@PostMapping("/user/send-code")
public CommonResult<Void> sendCode(@RequestBody SendCodeRequest request) {
    // 1. 生成验证码
    String code = RandomUtil.randomNumbers(6);
    
    // 2. 存储到 Redis，5 分钟过期
    String key = "email:code:" + request.getEmail() + ":" + request.getType();
    redisTemplate.opsForValue().set(key, code, 5, TimeUnit.MINUTES);
    
    // 3. 调用邮件服务发送
    emailService.sendEmail(
        request.getEmail(),
        "校园垃圾分类平台 - 邮箱验证码",
        "您的验证码是：" + code + "，5 分钟内有效"
    );
    
    return CommonResult.success(null, "验证码已发送");
}
```

#### 前端调用后端 API:

```javascript
// 修改 emailService.js 中的 sendVerificationCode 函数
export async function sendVerificationCode(email, type = 'REGISTER') {
  // 调用真实后端 API
  const response = await axios.post('/api/user/send-code', {
    email,
    type
  })
  
  if (response.data.code === 200) {
    console.log('验证码已发送到邮箱')
    return true
  }
  return false
}
```

## 常见问题

### Q1: 为什么收不到验证码？
A: 这是正常的！当前是模拟服务，不会真正发送邮件。请在浏览器控制台或页面提示框中查看验证码。

### Q2: 如何知道验证码是多少？
A: 有三种方式:
- 浏览器控制台 (F12) 查看日志
- 页面提示框 (验证码输入框下方)
- localStorage 中查看

### Q3: 验证码有效期是多久？
A: 5 分钟。超过 5 分钟后验证码自动失效，需要重新获取。

### Q4: 可以重复使用验证码吗？
A: 不可以。验证码验证一次后立即失效，防止重复使用。

### Q5: 如何测试多个用户注册？
A: 使用不同的邮箱地址即可。每个邮箱可以独立发送和验证验证码。

### Q6: 倒计时是多久？
A: 60 秒。发送验证码后需要等待 60 秒才能再次发送。

## 技术实现

### 核心函数

#### generateCode()
生成 6 位随机数字验证码

#### sendVerificationCode(email, type)
- 生成验证码
- 存储到内存 (Map 结构)
- 记录过期时间 (5 分钟)
- 开发环境下同步到 localStorage

#### verifyCode(email, code, type)
- 检查验证码是否存在
- 检查是否过期
- 检查类型是否匹配
- 验证是否正确
- 验证成功后删除验证码

#### getDevVerificationCode()
- 仅开发环境可用
- 从 localStorage 获取最近发送的验证码信息

### 数据结构

```javascript
// 内存存储结构
emailCodes = new Map([
  ['test@example.com', {
    code: '123456',
    type: 'REGISTER',
    expireTime: 1705312200000  // 时间戳
  }]
])

// localStorage 存储结构
{
  email: 'test@example.com',
  code: '123456',
  type: 'REGISTER',
  sendTime: '2024-01-15 10:30:00'
}
```

## 安全建议

### 生产环境必须实现:

1. **限流保护**:
   - 每个邮箱每天最多发送 10 次
   - 每个 IP 每小时最多发送 20 次

2. **验证码强度**:
   - 使用更复杂的验证码 (数字 + 字母)
   - 增加验证码长度 (6-8 位)

3. **防刷机制**:
   - 图形验证码
   - 滑块验证
   - 短信验证

4. **安全存储**:
   - 使用 Redis 存储
   - 设置合理的过期时间
   - 验证后立即删除

5. **日志记录**:
   - 记录发送时间、IP 地址
   - 记录验证结果
   - 异常行为监控

## 文件位置

- 工具函数：`utils/emailService.js`
- 插件文件：`plugins/emailService.js`
- 登录页面：`pages/login.vue`
- 配置文件：`nuxt.config.js`

---

**开发团队提示**: 如有问题请查看浏览器控制台日志或联系技术支持。
