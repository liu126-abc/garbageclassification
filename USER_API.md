# 用户认证 API 接口文档

## 用户模块

### 1. 用户注册

#### 接口说明
用户通过邮箱进行注册

#### 请求信息
- **接口路径**: `/api/user/register`
- **请求方法**: POST
- **Content-Type**: `application/json`

#### 请求参数
```json
{
  "username": "zhangsan",      // 用户名，4-16 位
  "email": "zhangsan@example.com",  // 邮箱
  "code": "123456",           // 邮箱验证码
  "password": "123456"        // 密码，6-20 位
}
```

#### 响应示例
**成功:**
```json
{
  "code": 200,
  "message": "注册成功",
  "data": {
    "userId": "1001",
    "username": "zhangsan",
    "email": "zhangsan@example.com"
  }
}
```

**失败:**
```json
{
  "code": 400,
  "message": "用户名已存在"
}
```

---

### 2. 用户登录

#### 接口说明
用户通过用户名和密码登录

#### 请求信息
- **接口路径**: `/api/user/login`
- **请求方法**: POST
- **Content-Type**: `application/json`

#### 请求参数
```json
{
  "username": "zhangsan",
  "password": "123456"
}
```

#### 响应示例
**成功:**
```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "userId": "1001",
    "username": "zhangsan",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expireTime": "2024-01-16 10:30:00"
  }
}
```

**失败:**
```json
{
  "code": 401,
  "message": "用户名或密码错误"
}
```

---

### 3. 发送邮箱验证码

#### 接口说明
发送注册或找回密码的邮箱验证码

#### 请求信息
- **接口路径**: `/api/user/send-code`
- **请求方法**: POST
- **Content-Type**: `application/json`

#### 请求参数
```json
{
  "email": "zhangsan@example.com",  // 邮箱地址
  "type": "REGISTER"                // 类型：REGISTER(注册), RESET_PASSWORD(重置密码)
}
```

#### 响应示例
```json
{
  "code": 200,
  "message": "验证码已发送",
  "data": {
    "expireIn": 300  // 5 分钟过期
  }
}
```

---

### 4. 验证邮箱验证码

#### 接口说明
验证邮箱验证码是否正确

#### 请求信息
- **接口路径**: `/api/user/verify-code`
- **请求方法**: POST
- **Content-Type**: `application/json`

#### 请求参数
```json
{
  "email": "zhangsan@example.com",
  "code": "123456",
  "type": "REGISTER"
}
```

#### 响应示例
```json
{
  "code": 200,
  "message": "验证码正确",
  "data": {
    "valid": true
  }
}
```

---

### 5. 获取用户信息

#### 接口说明
获取当前登录用户的详细信息

#### 请求信息
- **接口路径**: `/api/user/info`
- **请求方法**: GET
- **Authorization**: Bearer {token}

#### 响应示例
```json
{
  "code": 200,
  "data": {
    "userId": "1001",
    "username": "zhangsan",
    "email": "zhangsan@example.com",
    "avatar": "https://...",
    "currentPoints": 580,
    "totalPoints": 1200,
    "registerTime": "2024-01-01 10:00:00"
  }
}
```

---

### 6. 更新用户信息

#### 接口说明
更新用户基本信息

#### 请求信息
- **接口路径**: `/api/user/update`
- **请求方法**: PUT
- **Content-Type**: `application/json`
- **Authorization**: Bearer {token}

#### 请求参数
```json
{
  "avatar": "https://...",      // 头像 URL
  "nickname": "张三"            // 昵称
}
```

#### 响应示例
```json
{
  "code": 200,
  "message": "更新成功",
  "data": {
    "userId": "1001",
    "username": "zhangsan",
    "nickname": "张三",
    "avatar": "https://..."
  }
}
```

---

### 7. 修改密码

#### 接口说明
修改用户登录密码

#### 请求信息
- **接口路径**: `/api/user/change-password`
- **请求方法**: POST
- **Content-Type**: `application/json`
- **Authorization**: Bearer {token}

#### 请求参数
```json
{
  "oldPassword": "123456",
  "newPassword": "new123456"
}
```

#### 响应示例
```json
{
  "code": 200,
  "message": "密码修改成功"
}
```

---

### 8. 重置密码

#### 接口说明
通过邮箱验证码重置密码

#### 请求信息
- **接口路径**: `/api/user/reset-password`
- **请求方法**: POST
- **Content-Type**: `application/json`

#### 请求参数
```json
{
  "email": "zhangsan@example.com",
  "code": "123456",
  "newPassword": "new123456"
}
```

#### 响应示例
```json
{
  "code": 200,
  "message": "密码重置成功"
}
```

---

### 9. 退出登录

#### 接口说明
用户退出登录，使 token 失效

#### 请求信息
- **接口路径**: `/api/user/logout`
- **请求方法**: POST
- **Authorization**: Bearer {token}

#### 响应示例
```json
{
  "code": 200,
  "message": "退出成功"
}
```

---

## 数据库表结构

### 用户表 (user_info)
```sql
CREATE TABLE `user_info` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL COMMENT '用户名',
  `password` varchar(100) NOT NULL COMMENT '密码 (加密存储)',
  `email` varchar(100) DEFAULT NULL COMMENT '邮箱',
  `nickname` varchar(50) DEFAULT NULL COMMENT '昵称',
  `avatar` varchar(500) DEFAULT NULL COMMENT '头像 URL',
  `status` tinyint(4) DEFAULT 1 COMMENT '状态 (0:禁用 1:正常)',
  `register_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  `last_login_time` datetime DEFAULT NULL COMMENT '最后登录时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`),
  UNIQUE KEY `uk_email` (`email`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户信息表';
```

### 邮箱验证码表 (email_code)
```sql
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

## 后端实现示例

### UserController.java
```java
@RestController
@RequestMapping("/user")
public class UserController {
    
    @Autowired
    private UserService userService;
    
    /**
     * 用户注册
     */
    @PostMapping("/register")
    public CommonResult<UserVO> register(@RequestBody @Validated RegisterRequest request) {
        UserVO user = userService.register(request);
        return CommonResult.success(user, "注册成功");
    }
    
    /**
     * 用户登录
     */
    @PostMapping("/login")
    public CommonResult<LoginVO> login(@RequestBody @Validated LoginRequest request) {
        LoginVO loginVO = userService.login(request);
        return CommonResult.success(loginVO, "登录成功");
    }
    
    /**
     * 发送邮箱验证码
     */
    @PostMapping("/send-code")
    public CommonResult<Void> sendCode(@RequestBody @Validated SendCodeRequest request) {
        userService.sendCode(request);
        return CommonResult.success(null, "验证码已发送");
    }
    
    /**
     * 获取用户信息
     */
    @GetMapping("/info")
    public CommonResult<UserVO> getUserInfo(@RequestHeader("Authorization") String token) {
        Long userId = TokenUtil.getUserIdFromToken(token);
        UserVO user = userService.getUserById(userId);
        return CommonResult.success(user);
    }
    
    /**
     * 退出登录
     */
    @PostMapping("/logout")
    public CommonResult<Void> logout(@RequestHeader("Authorization") String token) {
        // 将 token 加入黑名单或等待自然过期
        TokenUtil.invalidateToken(token);
        return CommonResult.success(null, "退出成功");
    }
}
```

### UserService.java
```java
@Service
public class UserService {
    
    @Autowired
    private UserMapper userMapper;
    
    @Autowired
    private EmailService emailService;
    
    @Autowired
    private RedisTemplate<String, String> redisTemplate;
    
    /**
     * 用户注册
     */
    @Transactional(rollbackFor = Exception.class)
    public UserVO register(RegisterRequest request) {
        // 1. 检查用户名是否存在
        User existUser = userMapper.selectByUsername(request.getUsername());
        if (existUser != null) {
            throw new BusinessException("用户名已存在");
        }
        
        // 2. 验证邮箱验证码
        boolean codeValid = emailService.verifyCode(
            request.getEmail(), 
            request.getCode(), 
            "REGISTER"
        );
        if (!codeValid) {
            throw new BusinessException("验证码错误或已过期");
        }
        
        // 3. 创建用户
        User user = new User();
        user.setUsername(request.getUsername());
        user.setPassword(PasswordUtil.encode(request.getPassword())); // 密码加密
        user.setEmail(request.getEmail());
        user.setStatus(1);
        user.setRegisterTime(LocalDateTime.now());
        
        userMapper.insert(user);
        
        // 4. 创建用户积分账户
        UserPoints userPoints = new UserPoints();
        userPoints.setUserId(user.getId());
        userPoints.setCurrentPoints(0L);
        userPoints.setTotalPoints(0L);
        // 保存积分账户
        // ...
        
        return convertToVO(user);
    }
    
    /**
     * 用户登录
     */
    public LoginVO login(LoginRequest request) {
        // 1. 查询用户
        User user = userMapper.selectByUsername(request.getUsername());
        if (user == null || user.getStatus() == 0) {
            throw new BusinessException("用户名或密码错误");
        }
        
        // 2. 验证密码
        if (!PasswordUtil.matches(request.getPassword(), user.getPassword())) {
            throw new BusinessException("用户名或密码错误");
        }
        
        // 3. 生成 token
        String token = TokenUtil.generateToken(user.getId(), user.getUsername());
        
        // 4. 更新最后登录时间
        user.setLastLoginTime(LocalDateTime.now());
        userMapper.updateById(user);
        
        // 5. 返回登录信息
        LoginVO loginVO = new LoginVO();
        loginVO.setUserId(user.getId());
        loginVO.setUsername(user.getUsername());
        loginVO.setToken(token);
        loginVO.setExpireTime(LocalDateTime.now().plusHours(24));
        
        return loginVO;
    }
    
    /**
     * 发送邮箱验证码
     */
    public void sendCode(SendCodeRequest request) {
        // 1. 生成 6 位验证码
        String code = RandomUtil.randomNumbers(6);
        
        // 2. 保存验证码到 Redis，5 分钟过期
        String key = "email:code:" + request.getEmail() + ":" + request.getType();
        redisTemplate.opsForValue().set(key, code, 5, TimeUnit.MINUTES);
        
        // 3. 发送邮件
        emailService.sendEmail(
            request.getEmail(),
            "校园垃圾分类平台 - 邮箱验证码",
            "您的验证码是：" + code + "，5 分钟内有效"
        );
    }
}
```

---

## 安全说明

1. **密码加密**: 使用 BCrypt 加密算法
2. **Token 认证**: 使用 JWT Token，有效期 24 小时
3. **验证码限制**: 每个邮箱每天最多发送 10 次验证码
4. **登录限制**: 同一 IP 连续失败 5 次，锁定 30 分钟
5. **SQL 注入防护**: 使用 MyBatis 参数化查询
6. **XSS 防护**: 对所有输入进行过滤

---

## 前端集成示例

### 登录页面调用示例
```javascript
// 调用登录 API
async handleLogin() {
  try {
    await this.$refs.loginForm.validate()
    
    const response = await this.$axios.post('/api/user/login', {
      username: this.loginForm.username,
      password: this.loginForm.password
    })
    
    // 保存 token
    localStorage.setItem('token', response.data.token)
    localStorage.setItem('userInfo', JSON.stringify(response.data))
    
    this.$message.success('登录成功')
    this.$router.push('/')
  } catch (error) {
    this.$message.error(error.message || '登录失败')
  }
}
```

### Axios 拦截器配置
```javascript
// 请求拦截器 - 添加 token
axios.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// 响应拦截器 - 处理 token 过期
axios.interceptors.response.use(
  response => response.data,
  error => {
    if (error.response && error.response.status === 401) {
      // token 过期，跳转到登录页
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)
```
