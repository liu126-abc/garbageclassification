<template>
  <div class="login-container">
    <div class="login-box">
      <div class="login-header">
        <h1>🗑️ 校园智能垃圾分类平台</h1>
        <p>环保生活，从我做起</p>
      </div>

      <el-tabs v-model="activeTab" class="login-tabs">
        <!-- 登录表单 -->
        <el-tab-pane label="登录" name="login">
          <el-form :model="loginForm" :rules="loginRules" ref="loginForm" label-width="80px">
            <el-form-item label="用户名" prop="username">
              <el-input 
                v-model="loginForm.username" 
                placeholder="请输入用户名"
                prefix-icon="el-icon-user"
                clearable
              />
            </el-form-item>

            <el-form-item label="密码" prop="password">
              <el-input 
                v-model="loginForm.password" 
                type="password"
                placeholder="请输入密码"
                prefix-icon="el-icon-lock"
                show-password
                @keyup.enter.native="handleLogin"
              />
            </el-form-item>

            <el-form-item>
              <div class="login-options">
                <el-checkbox v-model="loginForm.remember">记住密码</el-checkbox>
                <el-link type="primary" :underline="false" @click="activeTab = 'register'">忘记密码？</el-link>
              </div>
            </el-form-item>

            <el-form-item>
              <el-button 
                type="primary" 
                @click="handleLogin"
                :loading="loading"
                class="login-btn"
              >
                {{ loading ? '登录中...' : '登 录' }}
              </el-button>
            </el-form-item>

            <div class="third-party-login">
              <p>其他登录方式</p>
              <div class="login-icons">
                <i class="iconfont icon-wechat" title="微信登录">💬</i>
                <i class="iconfont icon-qq" title="QQ 登录">🐧</i>
                <i class="iconfont icon-github" title="GitHub 登录">🐱</i>
              </div>
            </div>
          </el-form>
        </el-tab-pane>

        <!-- 注册表单 -->
        <el-tab-pane label="注册" name="register">
          <el-form :model="registerForm" :rules="registerRules" ref="registerForm" label-width="80px">
            <el-form-item label="用户名" prop="username">
              <el-input 
                v-model="registerForm.username" 
                placeholder="请输入用户名 (4-16 位)"
                prefix-icon="el-icon-user"
                clearable
              />
            </el-form-item>

            <el-form-item label="邮箱" prop="email">
              <el-input 
                v-model="registerForm.email" 
                placeholder="请输入邮箱"
                prefix-icon="el-icon-message"
                clearable
              />
            </el-form-item>

            <el-form-item label="验证码" prop="code">
              <el-row :gutter="10">
                <el-col :span="14">
                  <el-input 
                    v-model="registerForm.code" 
                    placeholder="请输入验证码"
                    prefix-icon="el-icon-key"
                    clearable
                  />
                </el-col>
                <el-col :span="10">
                  <el-button 
                    @click="sendCode" 
                    :disabled="codeDisabled"
                    class="code-btn"
                    :loading="sendingCode"
                  >
                    {{ codeDisabled ? `${countdown}s 后重试` : (sendingCode ? '发送中...' : '获取验证码') }}
                  </el-button>
                </el-col>
              </el-row>
              <div v-if="devCode" class="dev-code-tip">
                <el-alert
                  title="开发环境提示"
                  type="info"
                  :closable="false"
                  show-icon
                >
                  <div>验证码：<strong>{{ devCode.code }}</strong></div>
                  <div style="font-size: 12px; margin-top: 5px;">
                    发送时间：{{ devCode.sendTime }}
                  </div>
                </el-alert>
              </div>
            </el-form-item>

            <el-form-item label="密码" prop="password">
              <el-input 
                v-model="registerForm.password" 
                type="password"
                placeholder="请输入密码 (6-20 位)"
                prefix-icon="el-icon-lock"
                show-password
              />
            </el-form-item>

            <el-form-item label="确认密码" prop="confirmPassword">
              <el-input 
                v-model="registerForm.confirmPassword" 
                type="password"
                placeholder="请确认密码"
                prefix-icon="el-icon-lock"
                show-password
              />
            </el-form-item>

            <el-form-item>
              <el-checkbox v-model="registerForm.agree">
                我已阅读并同意 
                <el-link type="primary" :underline="false">《用户协议》</el-link> 
                和 
                <el-link type="primary" :underline="false">《隐私政策》</el-link>
              </el-checkbox>
            </el-form-item>

            <el-form-item>
              <el-button 
                type="primary" 
                @click="handleRegister"
                :loading="registerLoading"
                class="login-btn"
              >
                {{ registerLoading ? '注册中...' : '注 册' }}
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>

      <div class="login-footer">
        <p>© 2024 校园智能垃圾分类平台 版权所有</p>
      </div>
    </div>

    <!-- 背景装饰 -->
    <div class="background-decoration">
      <div class="circle circle-1"></div>
      <div class="circle circle-2"></div>
      <div class="circle circle-3"></div>
      <div class="circle circle-4"></div>
    </div>
  </div>
</template>

<script>
import { sendVerificationCode, verifyCode, getDevVerificationCode } from '@/utils/emailService'

export default {
  layout: 'blank',
  data() {
    const validateUsername = (rule, value, callback) => {
      if (!value) {
        callback(new Error('请输入用户名'))
      } else if (value.length < 4 || value.length > 16) {
        callback(new Error('用户名长度为 4-16 位'))
      } else {
        callback()
      }
    }

    const validatePassword = (rule, value, callback) => {
      if (!value) {
        callback(new Error('请输入密码'))
      } else if (value.length < 6 || value.length > 20) {
        callback(new Error('密码长度为 6-20 位'))
      } else {
        callback()
      }
    }

    const validateConfirmPassword = (rule, value, callback) => {
      if (!value) {
        callback(new Error('请确认密码'))
      } else if (value !== this.registerForm.password) {
        callback(new Error('两次输入的密码不一致'))
      } else {
        callback()
      }
    }

    const validateEmail = (rule, value, callback) => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!value) {
        callback(new Error('请输入邮箱'))
      } else if (!emailRegex.test(value)) {
        callback(new Error('邮箱格式不正确'))
      } else {
        callback()
      }
    }

    return {
      activeTab: 'login',
      loading: false,
      registerLoading: false,
      codeDisabled: false,
      countdown: 60,
      sendingCode: false,
      devCode: null,
      loginForm: {
        username: '',
        password: '',
        remember: false
      },
      loginRules: {
        username: [
          { required: true, validator: validateUsername, trigger: 'blur' }
        ],
        password: [
          { required: true, validator: validatePassword, trigger: 'blur' }
        ]
      },
      registerForm: {
        username: '',
        email: '',
        code: '',
        password: '',
        confirmPassword: '',
        agree: false
      },
      registerRules: {
        username: [
          { required: true, validator: validateUsername, trigger: 'blur' }
        ],
        email: [
          { required: true, validator: validateEmail, trigger: 'blur' }
        ],
        code: [
          { required: true, message: '请输入验证码', trigger: 'blur' }
        ],
        password: [
          { required: true, validator: validatePassword, trigger: 'blur' }
        ],
        confirmPassword: [
          { required: true, validator: validateConfirmPassword, trigger: 'blur' }
        ]
      }
    }
  },
  methods: {
    // 登录处理
    async handleLogin() {
      console.log('=== 开始登录 ===')
      console.log('表单数据:', this.loginForm)
      console.log('表单引用:', this.$refs.loginForm)
      
      try {
        // 先验证表单
        await this.$refs.loginForm.validate()
        console.log('表单验证通过')
        
        this.loading = true
        
        // ✅ 调用真实后端 API
        console.log('发送登录请求...')
        const requestUrl = '/api/user/login'
        console.log('完整请求 URL:', this.$axios.defaults.baseURL + requestUrl)
        console.log('请求方法:', 'POST')
        console.log('请求数据:', JSON.stringify(this.loginForm))
        const response = await this.$axios.post(requestUrl, this.loginForm)
        console.log('登录响应:', response)
        // 注意：axios 拦截器已经返回了 response.data，所以直接使用 response
        console.log('响应 code:', response.code)
        console.log('响应 message:', response.message)
        console.log('响应 data:', response.data)
        
        // 兼容 200 和 20000 两种成功码
        if (response.code === 200 || response.code === 20000) {
          console.log('登录成功，准备保存用户信息')
          console.log('完整的 data:', response.data)
          
          // 后端返回的 data 中包含 user 对象
          const userData = response.data.user || response.data.data
          
          console.log('用户数据:', userData)
          
          // 保存用户信息到 localStorage
          localStorage.setItem('userInfo', JSON.stringify({
            userId: userData.id || userData.userId,
            username: userData.username,
            nickname: userData.nickname,
            role: userData.role,
            avatar: userData.avatar,
            pointsBalance: userData.pointsBalance
          }))
          
          this.$message.success(response.message || '登录成功！')
          
          // 跳转到首页
          setTimeout(() => {
            console.log('准备跳转到首页')
            this.$router.push('/')
          }, 500)
        } else {
          console.log('响应码不是 200 或 20000:', response.code)
        }
        
      } catch (error) {
        console.error('=== 登录捕获到错误 ===')
        console.error('错误对象:', error)
        console.error('错误消息:', error.message)
        console.error('错误堆栈:', error.stack)
        
        if (error !== 'cancel') {
          this.$message.error('登录失败，请检查用户名和密码')
        }
      } finally {
        this.loading = false
      }
    },

    // 注册处理
    async handleRegister() {
      try {
        await this.$refs.registerForm.validate()
        
        if (!this.registerForm.agree) {
          this.$message.warning('请先同意用户协议和隐私政策')
          return
        }
        
        this.registerLoading = true
        
        // 确保获取的是字符串值
        const usernameVal = String(this.registerForm.username).trim()
        const passwordVal = String(this.registerForm.password)
        
        console.log('开始注册请求...')
        console.log('请求 URL:', this.$axios.defaults.baseURL + '/api/user/register')
        console.log('请求数据:', JSON.stringify({
          username: usernameVal,
          password: passwordVal,
          nickname: usernameVal,
          role: 'student'
        }))
        
        // ✅ 直接调用后端注册 API（简化流程，不需要邮箱验证码）
        const response = await this.$axios.post('/api/user/register', {
          username: usernameVal,
          password: passwordVal,
          nickname: usernameVal,
          role: 'student'
        })
        
        console.log('注册响应:', response)
        
        // 兼容 200 和 20000 两种成功码
        if (response.code === 200 || response.code === 20000) {
          this.$message.success('注册成功!')
          // 自动切换到登录标签
          this.activeTab = 'login'
          // 清空注册表单
          this.registerForm = {
            username: '',
            email: '',
            code: '',
            password: '',
            confirmPassword: '',
            agree: false
          }
        }
        
      } catch (error) {
        console.error('注册失败详细信息:', error)
        
        // 如果是业务错误（如用户名已存在），显示后端返回的消息
        let errorMsg = '注册失败，请检查填写的信息'
        if (error.response && error.response.data && error.response.data.message) {
          errorMsg = error.response.data.message
        } else if (!error.response && !error.request) {
          errorMsg = '无法连接到后端服务器，请检查后端是否启动（http://localhost:8080）'
        }
        
        this.$message.error(errorMsg)
      } finally {
        this.registerLoading = false
      }
    },

    // 发送验证码
    async sendCode() {
      try {
        await this.$refs.registerForm.validateField('email')
        
        this.sendingCode = true
        
        // 调用邮箱验证码服务
        const success = await sendVerificationCode(
          this.registerForm.email,
          'REGISTER'
        )
        
        if (success) {
          this.$message.success('验证码已发送到您的邮箱')
          
          // 开发环境下显示验证码
          this.devCode = getDevVerificationCode()
          
          // 开始倒计时
          this.codeDisabled = true
          this.countdown = 60
          
          const timer = setInterval(() => {
            this.countdown--
            if (this.countdown <= 0) {
              clearInterval(timer)
              this.codeDisabled = false
            }
          }, 1000)
        } else {
          this.$message.error('发送失败，请稍后重试')
        }
        
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.warning('请先输入正确的邮箱地址')
        }
      } finally {
        this.sendingCode = false
      }
    }
  },

  mounted() {
    // 如果已登录，直接跳转到首页
    const userInfo = localStorage.getItem('userInfo')
    if (userInfo) {
      this.$router.push('/')
      return
    }
    
    // 开发环境下，检查是否有验证码
    if (process.env.NODE_ENV === 'development') {
      this.devCode = getDevVerificationCode()
    }
  }
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  overflow: hidden;
}

.login-box {
  width: 450px;
  background: white;
  border-radius: 12px;
  padding: 40px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  z-index: 1;
  animation: slideIn 0.5s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.login-header h1 {
  font-size: 28px;
  color: #333;
  margin-bottom: 10px;
  font-weight: 600;
}

.login-header p {
  color: #666;
  font-size: 14px;
}

.login-tabs {
  margin-bottom: 20px;
}

.login-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.login-btn {
  width: 100%;
  height: 45px;
  font-size: 16px;
  font-weight: 600;
}

.third-party-login {
  margin-top: 20px;
  text-align: center;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

.third-party-login p {
  color: #999;
  font-size: 14px;
  margin-bottom: 15px;
}

.login-icons {
  display: flex;
  justify-content: center;
  gap: 20px;
}

.login-icons i {
  font-size: 32px;
  cursor: pointer;
  transition: all 0.3s;
  opacity: 0.7;
}

.login-icons i:hover {
  opacity: 1;
  transform: scale(1.1);
}

.code-btn {
  width: 100%;
  height: 40px;
}

.login-footer {
  text-align: center;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

.login-footer p {
  color: #999;
  font-size: 12px;
}

/* 背景装饰 */
.background-decoration {
  position: absolute;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  pointer-events: none;
}

.circle {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  animation: float 6s infinite ease-in-out;
}

.circle-1 {
  width: 200px;
  height: 200px;
  top: -50px;
  left: -50px;
  animation-delay: 0s;
}

.circle-2 {
  width: 300px;
  height: 300px;
  bottom: -100px;
  right: -100px;
  animation-delay: 2s;
}

.circle-3 {
  width: 150px;
  height: 150px;
  top: 50%;
  right: 10%;
  animation-delay: 4s;
}

.circle-4 {
  width: 180px;
  height: 180px;
  bottom: 20%;
  left: 5%;
  animation-delay: 1s;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0) scale(1);
  }
  50% {
    transform: translateY(-20px) scale(1.05);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .login-box {
    width: 90%;
    padding: 30px 20px;
  }

  .login-header h1 {
    font-size: 24px;
  }
}

.dev-code-tip {
  margin-top: 10px;
}

.dev-code-tip strong {
  font-size: 18px;
  color: #409EFF;
}
</style>
