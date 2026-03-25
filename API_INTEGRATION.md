# 前后端 API 接口对接文档

## 📡 基础信息

- **后端基础 URL**: `http://localhost:8080`
- **前端基础路径**: 已配置为 `http://localhost:8080/`
- **CORS 跨域**: ✅ 已配置（允许所有来源）

---

## 🔐 1. 用户模块 (`/api/user`)

### 1.1 用户登录
```javascript
// 前端调用示例
const response = await this.$axios.post('/api/user/login', {
  username: 'admin',
  password: '123456'
})

// 响应格式
{
  "code": 20000,
  "message": "success",
  "data": {
    "success": true,
    "userId": 1,
    "username": "admin",
    "token": "xxx"
  }
}
```

### 1.2 用户注册
```javascript
const response = await this.$axios.post('/api/user/register', {
  username: 'testuser',
  password: '123456',
  nickname: '测试用户',
  role: 'student'  // 可选：student 或 admin
})
```

### 1.3 获取用户信息
```javascript
const response = await this.$axios.get('/api/user/1')
```

### 1.4 更新用户信息
```javascript
const response = await this.$axios.put('/api/user/1', {
  nickname: '新昵称',
  avatar: '头像 URL'
})
```

### 1.5 增加积分
```javascript
const response = await this.$axios.post('/api/user/1/points/add', null, {
  params: {
    points: 10,
    reason: '垃圾分类奖励'
  }
})
```

---

## 🗑️ 2. 垃圾识别模块 (`/api/ai/garbage`)

### 2.1 图片识别（核心接口）
```javascript
// 前端调用示例 - recognize.vue
async handleUpload(file) {
  const formData = new FormData()
  formData.append('file', file.raw)
  
  try {
    const response = await this.$axios.post('/api/ai/garbage/recognize', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    
    if (response.data.code === 20000) {
      // 识别成功
      this.result = {
        garbageType: response.data.data.category,  // 垃圾类型
        confidence: response.data.data.confidence,  // 置信度
        suggestion: response.data.data.suggestion,  // 投放建议
        description: response.data.data.description  // 详细说明
      }
    }
  } catch (error) {
    this.$message.error('识别失败')
  }
}
```

### 2.2 获取识别记录列表
```javascript
const response = await this.$axios.get('/api/ai/garbage/records', {
  params: {
    pageNum: 1,
    pageSize: 10,
    garbageType: '可回收物'  // 可选过滤
  }
})
```

### 2.3 获取记录详情
```javascript
const response = await this.$axios.get('/api/ai/garbage/record/1')
```

### 2.4 删除记录
```javascript
const response = await this.$axios.delete('/api/ai/garbage/record/1')
```

### 2.5 获取统计数据
```javascript
const response = await this.$axios.get('/api/ai/garbage/statistics')
// 返回各类垃圾的数量统计
```

---

## 📚 3. 科普文章模块 (`/api/article`)

### 3.1 获取文章列表
```javascript
const response = await this.$axios.get('/api/articles', {
  params: {
    pageNum: 1,
    pageSize: 10
  }
})
```

### 3.2 获取文章详情
```javascript
const response = await this.$axios.get('/api/articles/1')
```

### 3.3 创建文章（管理员）
```javascript
const response = await this.$axios.post('/api/articles', {
  title: '文章标题',
  content: '文章内容',
  videoUrl: '视频链接'
})
```

---

## 🎯 4. 活动管理模块 (`/api/activity`)

### 4.1 获取活动列表
```javascript
const response = await this.$axios.get('/api/activities', {
  params: {
    pageNum: 1,
    pageSize: 10
  }
})
```

### 4.2 活动报名
```javascript
const response = await this.$axios.post('/api/activities/1/register', null, {
  params: {
    userId: 1
  }
})
```

### 4.3 取消报名
```javascript
const response = await this.$axios.delete('/api/activities/1/register', {
  params: { userId: 1 }
})
```

---

## 🎁 5. 积分兑换模块

### 5.1 获取礼品列表 (`/api/gifts`)
```javascript
const response = await this.$axios.get('/api/gifts', {
  params: {
    pageNum: 1,
    pageSize: 10
  }
})
```

### 5.2 创建兑换订单 (`/api/exchange-orders`)
```javascript
const response = await this.$axios.post('/api/exchange-orders', null, {
  params: {
    userId: 1,
    giftId: 1
  }
})
```

### 5.3 更新订单状态
```javascript
const response = await this.$axios.put('/api/exchange-orders/1/status', null, {
  params: {
    status: 'SHIPPED'  // PENDING, SHIPPED, COMPLETED, CANCELLED
  }
})
```

---

## 🔧 前端配置修改说明

### 已完成的修改：

1. **nuxt.config.js** - API 基础路径
```javascript
axios: {
  baseURL: 'http://localhost:8080/',  // ✅ 已从 10010 改为 8080
}
```

### 需要修改的前端代码：

#### 1. login.vue - 登录接口
```javascript
// 第 274 行左右
async handleLogin() {
  try {
    await this.$refs.loginForm.validate()
    this.loading = true
    
    // ✅ 调用真实后端 API
    const response = await this.$axios.post('/api/user/login', this.loginForm)
    
    if (response.data.code === 20000) {
      const data = response.data.data
      localStorage.setItem('userInfo', JSON.stringify({
        username: data.username,
        token: data.token
      }))
      this.$message.success('登录成功！')
      this.$router.push('/')
    }
  } catch (error) {
    this.$message.error('登录失败')
  } finally {
    this.loading = false
  }
}
```

#### 2. recognize.vue - 垃圾识别接口
```javascript
// 第 144 行左右
async handleUpload(file) {
  this.imageUrl = URL.createObjectURL(file.raw)
  this.loading = true
  this.result = null

  try {
    const formData = new FormData()
    formData.append('file', file.raw)
    
    // ✅ 调用真实后端 API
    const response = await this.$axios.post('/api/ai/garbage/recognize', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    
    if (response.data.code === 20000) {
      const data = response.data.data
      this.result = {
        garbageType: data.category,
        confidence: parseFloat(data.confidence),
        suggestion: data.suggestion,
        description: data.description
      }
      
      this.$message.success('识别成功！')
      
      // 添加到历史记录
      this.history.unshift({
        garbageType: this.result.garbageType,
        time: this.formatTime(new Date())
      })
    }
  } catch (error) {
    this.$message.error('识别失败，请重试')
    console.error(error)
  } finally {
    this.loading = false
  }
}
```

---

## 📝 统一响应格式

后端所有接口返回统一使用 `Result` 类：

```json
{
  "code": 20000,      // 20000=成功，其他=失败
  "message": "success",
  "data": {           // 实际数据
    // ...
  }
}
```

### 前端拦截器处理

前端 axios 拦截器已经配置好自动处理：
- ✅ 检查 `code !== 20000` 时显示错误提示
- ✅ 自动保存 token
- ✅ 401 错误自动重新登录

---

## 🚀 启动步骤

### 后端启动：
```bash
cd E:\workspaces 02\garbage-classification
mvn spring-boot:run
# 或直接运行 GarbageClassificationApplication.java
```

### 前端启动：
```bash
cd E:\workspaces 02\day01_demo
npm install  # 首次运行
npm run dev
```

### 访问地址：
- 前端页面：http://localhost:3000
- 后端 API：http://localhost:8080/api/*
- API 文档：查看本文档

---

## ✅ 对接完成检查清单

- [x] CORS 跨域配置（后端）
- [x] Axios 基础路径配置（前端）
- [x] 用户登录注册接口
- [x] 垃圾识别接口
- [x] 积分管理接口
- [x] 文章管理接口
- [x] 活动管理接口
- [x] 礼品兑换接口
- [ ] 前端各页面 API 调用替换（需要手动修改）

---

## 🎯 下一步

1. 修改前端页面的模拟 API 调用为真实后端接口
2. 测试各个功能模块
3. 处理可能的接口参数格式差异
4. 添加错误处理和加载状态
