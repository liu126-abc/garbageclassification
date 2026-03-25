<template>
  <div class="admin-login-container">
    <div class="admin-login-box">
      <div class="admin-login-header">
        <h1>🗑️ 垃圾分类管理后台</h1>
        <p>管理员登录</p>
      </div>

      <el-form :model="loginForm" :rules="loginRules" ref="loginForm" label-width="80px">
        <el-form-item label="用户名" prop="username">
          <el-input 
            v-model="loginForm.username" 
            placeholder="请输入管理员账号"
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
          <el-checkbox v-model="loginForm.remember">记住密码</el-checkbox>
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

        <el-alert
          v-if="loginError"
          title="登录失败"
          type="error"
          :closable="false"
          show-icon
          style="margin-top: 15px;"
        >
          {{ loginError }}
        </el-alert>
      </el-form>

      <div class="admin-login-footer">
        <p>© 2024-2026 校园智能垃圾分类管理平台</p>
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

    return {
      loginForm: {
        username: '',
        password: '',
        remember: false
      },
      loginRules: {
        username: [
          { validator: validateUsername, trigger: 'blur' }
        ],
        password: [
          { validator: validatePassword, trigger: 'blur' }
        ]
      },
      loading: false,
      loginError: ''
    }
  },

  mounted() {
    // 检查是否已登录
    const token = localStorage.getItem('adminToken')
    if (token) {
      this.$router.push('/admin/index')
    }
    
    // 加载记住的密码
    const rememberedUser = localStorage.getItem('rememberedAdminUser')
    if (rememberedUser) {
      try {
        const userData = JSON.parse(rememberedUser)
        this.loginForm.username = userData.username || ''
        this.loginForm.password = userData.password || ''
        this.loginForm.remember = true
      } catch (e) {
        console.error('解析记住的用户信息失败', e)
      }
    }
  },

  methods: {
    async handleLogin() {
      try {
        await this.$refs.loginForm.validate()
        
        this.loading = true
        this.loginError = ''

        // 调用登录接口
        const response = await this.$axios.post('/api/user/login', {
          username: this.loginForm.username,
          password: this.loginForm.password
        })

        // 注意：由于 axios 拦截器已经返回 response.data，所以直接检查 response.code
        console.log('=== 登录响应 ===', response)
        if (response && response.code === 200) {
          // response 已经是后端的 data 对象了
          const backendData = response
          
          console.log('=== 登录响应数据 ===', backendData)
          console.log('用户角色:', backendData.data?.user?.role)
          
          // 验证是否为管理员
          if (backendData.data && backendData.data.user && backendData.data.user.role === 'admin') {
            // 保存 token 和用户信息
            localStorage.setItem('adminToken', backendData.data.token)
            localStorage.setItem('adminUserInfo', JSON.stringify(backendData.data.user))
            
            console.log('=== 已保存管理员信息 ===')
            console.log('adminToken:', localStorage.getItem('adminToken'))
            console.log('adminUserInfo:', localStorage.getItem('adminUserInfo'))
            
            // 如果选择了记住密码，保存用户信息
            if (this.loginForm.remember) {
              localStorage.setItem('rememberedAdminUser', JSON.stringify({
                username: this.loginForm.username,
                password: this.loginForm.password
              }))
            } else {
              localStorage.removeItem('rememberedAdminUser')
            }
            
            this.$message.success('登录成功！')
            
            // 跳转到用户管理页面（默认首页）
            setTimeout(() => {
              console.log('=== 准备跳转到 /admin/users ===')
              this.$router.push('/admin/users')
            }, 500)
          } else {
            this.loginError = '您不是管理员，无权访问管理后台'
            this.$message.error('您不是管理员，无权访问管理后台')
            console.log('登录失败：用户角色不是 admin')
          }
        } else {
          this.loginError = response?.message || '登录失败，请检查用户名和密码'
          this.$message.error(response?.message || '登录失败，请检查用户名和密码')
          console.log('登录失败：响应码不是 200, 实际响应码:', response?.code)
        }
      } catch (error) {
        console.error('登录失败:', error)
        if (error.response) {
          this.loginError = error.response.data?.message || '服务器错误，请稍后重试'
          this.$message.error(error.response.data?.message || '服务器错误，请稍后重试')
        } else if (!this.loginError) {
          this.loginError = '网络错误，请检查网络连接'
          this.$message.error('网络错误，请检查网络连接')
        }
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style scoped>
.admin-login-container {
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  overflow: hidden;
}

.admin-login-box {
  width: 450px;
  padding: 40px;
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  z-index: 10;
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

.admin-login-header {
  text-align: center;
  margin-bottom: 30px;
}

.admin-login-header h1 {
  font-size: 28px;
  color: #333;
  margin-bottom: 10px;
}

.admin-login-header p {
  font-size: 14px;
  color: #666;
}

.login-btn {
  width: 100%;
  height: 40px;
  font-size: 16px;
}

.admin-login-footer {
  margin-top: 20px;
  text-align: center;
  color: #999;
  font-size: 12px;
}

.admin-login-footer p {
  margin: 0;
}

/* 背景装饰 */
.background-decoration {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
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
  top: -100px;
  left: -100px;
  animation-delay: 0s;
}

.circle-2 {
  width: 300px;
  height: 300px;
  bottom: -150px;
  right: -150px;
  animation-delay: 2s;
}

.circle-3 {
  width: 150px;
  height: 150px;
  top: 50%;
  left: 50%;
  animation-delay: 4s;
}

.circle-4 {
  width: 250px;
  height: 250px;
  bottom: 20%;
  left: 10%;
  animation-delay: 1s;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-20px) rotate(180deg);
  }
}
</style>
