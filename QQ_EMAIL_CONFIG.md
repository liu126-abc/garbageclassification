# QQ 邮箱 SMTP 服务配置指南

## 一、QQ 邮箱开启 SMTP 服务

### 1. 登录 QQ 邮箱
访问 https://mail.qq.com/ 并登录你的 QQ 邮箱

### 2. 进入设置
点击顶部"设置" → 选择"账户"标签页

### 3. 开启 SMTP 服务
找到 "POP3/IMAP/SMTP/Exchange/CardDAV/CalDAV 服务" 部分

#### 开启服务步骤:
1. **开启 IMAP/SMTP 服务**
   - 点击"开启"
   - 可能需要短信验证

2. **生成授权码** (重要!)
   - 点击"生成授权码"
   - 发送短信验证
   - 获得 16 位授权码 (不是 QQ 密码!)
   - **保存授权码**,后续配置需要用到

### 4. 记录关键信息
```
SMTP 服务器：smtp.qq.com
SMTP 端口：465 (SSL) 或 587 (TLS)
发件人邮箱：你的 QQ 号@qq.com
授权码：生成的 16 位授权码
```

---

## 二、SpringBoot 后端实现

### 1. pom.xml 添加依赖

```xml
<dependencies>
    <!-- SpringBoot Mail -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-mail</artifactId>
    </dependency>
    
    <!-- Thymeleaf (可选，用于发送 HTML 邮件) -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-thymeleaf</artifactId>
    </dependency>
</dependencies>
```

### 2. application.yml 配置

```yaml
spring:
  mail:
    host: smtp.qq.com           # QQ 邮箱 SMTP 服务器
    port: 465                    # SSL 端口
    username: 123456789@qq.com  # 你的 QQ 邮箱
    password: your_auth_code    # 授权码 (不是 QQ 密码!)
    protocol: smtp
    properties:
      mail:
        smtp:
          auth: true
          ssl:
            enable: true
        socketFactory:
          class: javax.net.ssl.SSLSocketFactory
          port: 465
```

### 3. 邮件服务实现类

#### EmailService.java
```java
package com.example.garbage.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import javax.mail.MessagingException;
import javax.mail.internet.MimeMessage;
import java.util.Random;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    /**
     * 发送简单文本邮件
     */
    public void sendSimpleEmail(String to, String subject, String content) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(to);
        message.setSubject(subject);
        message.setText(content);
        
        mailSender.send(message);
        log.info("邮件已发送到：{}", to);
    }

    /**
     * 发送 HTML 邮件
     */
    public void sendHtmlEmail(String to, String subject, String htmlContent) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setFrom(fromEmail);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlContent, true);
            
            mailSender.send(message);
            log.info("HTML 邮件已发送到：{}", to);
        } catch (MessagingException e) {
            log.error("发送邮件失败：{}", to, e);
            throw new RuntimeException("邮件发送失败", e);
        }
    }

    /**
     * 发送验证码邮件
     */
    public void sendVerificationCode(String to, String code, String type) {
        String subject = "【校园垃圾分类平台】邮箱验证码";
        
        // HTML 邮件内容
        String htmlContent = buildVerificationEmailHtml(code, type);
        
        sendHtmlEmail(to, subject, htmlContent);
    }

    /**
     * 构建验证码邮件 HTML
     */
    private String buildVerificationEmailHtml(String code, String type) {
        String typeText = "REGISTER".equals(type) ? "注册" : "重置密码";
        
        return "<!DOCTYPE html>" +
                "<html>" +
                "<head>" +
                "  <meta charset=\"UTF-8\">" +
                "  <style>" +
                "    body { font-family: Arial, sans-serif; background-color: #f5f5f5; padding: 20px; }" +
                "    .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; padding: 30px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }" +
                "    .header { text-align: center; padding-bottom: 20px; border-bottom: 2px solid #667eea; }" +
                "    .header h1 { color: #667eea; margin: 0; }" +
                "    .content { padding: 30px 0; }" +
                "    .code-box { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; font-size: 32px; font-weight: bold; padding: 15px 30px; border-radius: 8px; text-align: center; letter-spacing: 5px; margin: 20px 0; }" +
                "    .info { background: #f0f9eb; padding: 15px; border-radius: 4px; margin: 20px 0; color: #67C23A; }" +
                "    .footer { text-align: center; color: #999; font-size: 12px; padding-top: 20px; border-top: 1px solid #eee; }" +
                "  </style>" +
                "</head>" +
                "<body>" +
                "  <div class=\"container\">" +
                "    <div class=\"header\">" +
                "      <h1>🗑️ 校园智能垃圾分类平台</h1>" +
                "    </div>" +
                "    <div class=\"content\">" +
                "      <p>尊敬的用户：</p>" +
                "      <p>您好！您正在进行<span style=\"color: #667eea; font-weight: bold;\">" + typeText + "</span>操作，请使用以下验证码：</p>" +
                "      <div class=\"code-box\">" + code + "</div>" +
                "      <div class=\"info\">" +
                "        <p><strong>温馨提示：</strong></p>" +
                "        <ul>" +
                "          <li>验证码有效期为 <strong>5 分钟</strong></li>" +
                "          <li>请勿将验证码告知他人</li>" +
                "          <li>如非本人操作，请忽略此邮件</li>" +
                "        </ul>" +
                "      </div>" +
                "      <p>感谢您使用校园智能垃圾分类平台！</p>" +
                "    </div>" +
                "    <div class=\"footer\">" +
                "      <p>© 2024 校园智能垃圾分类平台 版权所有</p>" +
                "      <p>此邮件为系统自动发送，请勿回复</p>" +
                "    </div>" +
                "  </div>" +
                "</body>" +
                "</html>";
    }

    /**
     * 生成 6 位数字验证码
     */
    public String generateCode() {
        Random random = new Random();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 6; i++) {
            sb.append(random.nextInt(10));
        }
        return sb.toString();
    }
}
```

### 4. Redis 配置类

#### RedisConfig.java
```java
package com.example.garbage.config;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.fasterxml.jackson.annotation.PropertyAccessor;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.serializer.Jackson2JsonRedisSerializer;
import org.springframework.data.redis.serializer.StringRedisSerializer;

@Configuration
public class RedisConfig {

    @Bean
    public RedisTemplate<String, Object> redisTemplate(RedisConnectionFactory factory) {
        RedisTemplate<String, Object> template = new RedisTemplate<>();
        template.setConnectionFactory(factory);

        // 使用 Jackson2JsonRedisSerializer 作为序列化器
        Jackson2JsonRedisSerializer<Object> jackson2JsonRedisSerializer = new Jackson2JsonRedisSerializer<>(Object.class);
        ObjectMapper om = new ObjectMapper();
        om.setVisibility(PropertyAccessor.ALL, JsonAutoDetect.Visibility.ANY);
        om.enableDefaultTyping(ObjectMapper.DefaultTyping.NON_FINAL);
        jackson2JsonRedisSerializer.setObjectMapper(om);

        // String 的序列化
        StringRedisSerializer stringRedisSerializer = new StringRedisSerializer();
        
        // key 采用 String 的序列化方式
        template.setKeySerializer(stringRedisSerializer);
        // hash 的 key 也采用 String 的序列化方式
        template.setHashKeySerializer(stringRedisSerializer);
        // value 采用 Jackson2JsonRedisSerializer 的序列化方式
        template.setValueSerializer(jackson2JsonRedisSerializer);
        // hash 的 value 也采用 Jackson2JsonRedisSerializer 的序列化方式
        template.setHashValueSerializer(jackson2JsonRedisSerializer);

        template.afterPropertiesSet();
        return template;
    }
}
```

### 5. 验证码服务类

#### VerificationCodeService.java
```java
package com.example.garbage.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.util.concurrent.TimeUnit;

@Slf4j
@Service
public class VerificationCodeService {

    @Autowired
    private RedisTemplate<String, Object> redisTemplate;

    @Autowired
    private EmailService emailService;

    /**
     * 发送验证码
     */
    public boolean sendVerificationCode(String email, String type) {
        try {
            // 1. 生成验证码
            String code = emailService.generateCode();
            
            // 2. 存储到 Redis，5 分钟过期
            String key = "email:code:" + email + ":" + type;
            redisTemplate.opsForValue().set(key, code, 5, TimeUnit.MINUTES);
            
            // 3. 发送邮件
            emailService.sendVerificationCode(email, code, type);
            
            log.info("验证码已发送：email={}, type={}", email, type);
            return true;
            
        } catch (Exception e) {
            log.error("发送验证码失败：email={}, type={}", email, type, e);
            return false;
        }
    }

    /**
     * 验证验证码
     */
    public boolean verifyCode(String email, String code, String type) {
        try {
            String key = "email:code:" + email + ":" + type;
            String storedCode = (String) redisTemplate.opsForValue().get(key);
            
            if (storedCode == null) {
                log.warn("验证码不存在或已过期：email={}", email);
                return false;
            }
            
            if (!storedCode.equals(code)) {
                log.warn("验证码错误：email={}, input={}, stored={}", email, code, storedCode);
                return false;
            }
            
            // 验证成功后删除验证码
            redisTemplate.delete(key);
            log.info("验证码验证成功：email={}", email);
            return true;
            
        } catch (Exception e) {
            log.error("验证验证码失败：email={}", email, e);
            return false;
        }
    }
}
```

### 6. 控制器

#### UserController.java
```java
package com.example.garbage.controller;

import com.example.garbage.common.CommonResult;
import com.example.garbage.service.VerificationCodeService;
import com.example.garbage.dto.request.SendCodeRequest;
import com.example.garbage.dto.request.VerifyCodeRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/user")
public class UserController {

    @Autowired
    private VerificationCodeService verificationCodeService;

    /**
     * 发送验证码
     */
    @PostMapping("/send-code")
    public CommonResult<Void> sendCode(@RequestBody SendCodeRequest request) {
        log.info("请求发送验证码：email={}, type={}", request.getEmail(), request.getType());
        
        boolean success = verificationCodeService.sendVerificationCode(
            request.getEmail(), 
            request.getType()
        );
        
        if (success) {
            return CommonResult.success(null, "验证码已发送");
        } else {
            return CommonResult.failed("发送失败，请稍后重试");
        }
    }

    /**
     * 验证验证码
     */
    @PostMapping("/verify-code")
    public CommonResult<Void> verifyCode(@RequestBody VerifyCodeRequest request) {
        log.info("请求验证验证码：email={}, type={}", request.getEmail(), request.getType());
        
        boolean success = verificationCodeService.verifyCode(
            request.getEmail(),
            request.getCode(),
            request.getType()
        );
        
        if (success) {
            return CommonResult.success(null, "验证成功");
        } else {
            return CommonResult.failed("验证码错误或已过期");
        }
    }
}
```

### 7. 请求 DTO

#### SendCodeRequest.java
```java
package com.example.garbage.dto.request;

import lombok.Data;
import javax.validation.constraints.Email;
import javax.validation.constraints.NotBlank;

@Data
public class SendCodeRequest {
    
    @NotBlank(message = "邮箱不能为空")
    @Email(message = "邮箱格式不正确")
    private String email;
    
    @NotBlank(message = "类型不能为空")
    private String type; // REGISTER, RESET_PASSWORD
}
```

#### VerifyCodeRequest.java
```java
package com.example.garbage.dto.request;

import lombok.Data;
import javax.validation.constraints.Email;
import javax.validation.constraints.NotBlank;

@Data
public class VerifyCodeRequest {
    
    @NotBlank(message = "邮箱不能为空")
    @Email(message = "邮箱格式不正确")
    private String email;
    
    @NotBlank(message = "验证码不能为空")
    private String code;
    
    @NotBlank(message = "类型不能为空")
    private String type;
}
```

---

## 三、测试步骤

### 1. 启动 Redis
```bash
# Windows (如果安装了 Redis)
redis-server

# Linux
sudo systemctl start redis
```

### 2. 配置 QQ 邮箱信息
修改 `application.yml`:
```yaml
spring:
  mail:
    username: 你的 QQ 号@qq.com
    password: 你的授权码
```

### 3. 启动 SpringBoot 应用
```bash
mvn spring-boot:run
```

### 4. 测试接口

#### 使用 Postman 测试

**发送验证码:**
```
POST http://localhost:8080/api/user/send-code
Content-Type: application/json

{
  "email": "test@example.com",
  "type": "REGISTER"
}
```

**验证验证码:**
```
POST http://localhost:8080/api/user/verify-code
Content-Type: application/json

{
  "email": "test@example.com",
  "code": "123456",
  "type": "REGISTER"
}
```

### 5. 前端测试

访问前端登录页面: http://localhost:58931/login

1. 输入邮箱地址
2. 点击"获取验证码"
3. 登录 QQ 邮箱查看邮件
4. 输入邮件中的验证码
5. 完成注册

---

## 四、常见问题

### Q1: 授权码是什么？
A: 授权码是 QQ 邮箱为第三方客户端生成的专用密码，不是你的 QQ 登录密码。在 QQ 邮箱设置中生成。

### Q2: 邮件发送失败？
A: 检查以下几点:
- QQ 邮箱是否开启了 SMTP 服务
- 授权码是否正确
- 端口 465 是否被防火墙阻止
- 检查 application.yml 配置

### Q3: Redis 连接失败？
A: 确保 Redis 服务已启动，检查配置:
```yaml
spring:
  redis:
    host: localhost
    port: 6379
```

### Q4: 如何限制发送频率？
A: 在 Redis 中记录发送时间:
```java
// 检查 60 秒内是否发送过
String sendKey = "email:send:limit:" + email;
if (redisTemplate.hasKey(sendKey)) {
    throw new BusinessException("发送过于频繁，请稍后再试");
}
redisTemplate.opsForValue().set(sendKey, "1", 60, TimeUnit.SECONDS);
```

### Q5: 如何防止恶意刷邮件？
A: 实现 IP 限流:
```java
// 记录 IP 发送次数
String ipKey = "email:ip:limit:" + ip;
Long count = redisTemplate.opsForValue().increment(ipKey);
if (count == 1) {
    redisTemplate.expire(ipKey, 1, TimeUnit.HOURS);
}
if (count > 10) {
    throw new BusinessException("操作过于频繁");
}
```

---

## 五、安全优化建议

### 1. 限流保护
- 每个邮箱每天最多发送 10 次
- 每个 IP 每小时最多发送 20 次
- 两次发送间隔至少 60 秒

### 2. 验证码安全
- 使用数字 + 字母组合
- 增加验证码长度 (6-8 位)
- 一次性使用

### 3. 日志记录
- 记录发送时间、IP、邮箱
- 记录验证结果
- 异常行为监控

### 4. 邮件模板
- 添加品牌标识
- 明确验证码用途
- 添加安全提示

---

## 六、生产环境配置

### application-prod.yml
```yaml
spring:
  mail:
    host: smtp.qq.com
    port: 465
    username: ${MAIL_USERNAME:123456789@qq.com}
    password: ${MAIL_PASSWORD:your_auth_code}
    properties:
      mail:
        smtp:
          auth: true
          ssl:
            enable: true
  
  redis:
    host: ${REDIS_HOST:localhost}
    port: ${REDIS_PORT:6379}
    password: ${REDIS_PASSWORD:}
    database: 0
    timeout: 5000ms
```

### 环境变量
```bash
export MAIL_USERNAME=your_qq_email
export MAIL_PASSWORD=your_auth_code
export REDIS_HOST=localhost
export REDIS_PASSWORD=your_redis_password
```

---

## 七、完整示例代码

查看项目文件:
- 后端服务：`BACKEND_PROJECT.md`
- API 接口：`API_DOCUMENTATION.md`
- 用户认证：`USER_API.md`

---

**祝你成功配置 QQ 邮箱验证码服务！** 🎉
