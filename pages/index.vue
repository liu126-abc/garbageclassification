<template>
  <div class="container">
    <!-- 顶部导航栏 -->
    <div class="header">
      <h1 class="title">🗑️ 校园智能垃圾分类平台</h1>
      <div class="user-info" v-if="isLoggedIn">
        <span class="username">👤 {{ username }}</span>
        <el-button type="danger" size="small" @click="logout">退出登录</el-button>
      </div>
      <div class="user-info" v-else>
        <el-button type="primary" size="small" @click="goToLogin">登录/注册</el-button>
      </div>
    </div>
    
    <el-row :gutter="20" class="module-grid">
      <!-- 垃圾识别模块 -->
      <el-col :span="8">
        <el-card shadow="hover" class="module-card" @click.native="goTo('/garbage/recognize')">
          <div class="card-icon">🔍</div>
          <h3>垃圾识别</h3>
          <p>上传垃圾图片，AI 识别垃圾类型和投放建议</p>
        </el-card>
      </el-col>

      <!-- 积分兑换模块 -->
      <el-col :span="8">
        <el-card shadow="hover" class="module-card" @click.native="goTo('/garbage/points')">
          <div class="card-icon">🎁</div>
          <h3>积分兑换</h3>
          <p>参与答题打卡获得积分，兑换小礼品</p>
        </el-card>
      </el-col>

      <!-- 分类知识模块 -->
      <el-col :span="8">
        <el-card shadow="hover" class="module-card" @click.native="goTo('/garbage/knowledge')">
          <div class="card-icon">📚</div>
          <h3>分类知识</h3>
          <p>垃圾分类科普文章、视频，支持搜索</p>
        </el-card>
      </el-col>

      <!-- 活动模块 -->
      <el-col :span="8">
        <el-card shadow="hover" class="module-card" @click.native="goTo('/garbage/activity')">
          <div class="card-icon">🎉</div>
          <h3>活动报名</h3>
          <p>发布垃圾分类宣传活动，学生报名参与</p>
        </el-card>
      </el-col>

      <!-- 数据统计模块 -->
      <el-col :span="8">
        <el-card shadow="hover" class="module-card" @click.native="goTo('/garbage/statistics')">
          <div class="card-icon">📊</div>
          <h3>数据统计</h3>
          <p>垃圾分类参与率、正确率等数据可视化</p>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
export default {
  data() {
    return {
      isLoggedIn: false,
      username: ''
    }
  },
  methods: {
    goTo(path) {
      // 检查是否登录
      const userInfo = localStorage.getItem('userInfo')
      if (!userInfo) {
        this.$message.warning('请先登录')
        this.$router.push('/login')
        return
      }
      this.$router.push(path)
    },

    goToLogin() {
      this.$router.push('/login')
    },

    logout() {
      this.$confirm('确定要退出登录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        // 清除用户信息
        localStorage.removeItem('userInfo')
        this.isLoggedIn = false
        this.username = ''
        this.$message.success('已退出登录')
        // 可以跳转到登录页或刷新页面
        // this.$router.push('/login')
      }).catch(() => {})
    },

    checkLoginStatus() {
      const userInfo = localStorage.getItem('userInfo')
      if (userInfo) {
        const user = JSON.parse(userInfo)
        this.isLoggedIn = true
        this.username = user.username
      }
    }
  },
  mounted() {
    this.checkLoginStatus()
  },
  watch: {
    // 监听路由变化，重新检查登录状态
    '$route'(to, from) {
      this.checkLoginStatus()
    }
  }
}
</script>

<style scoped>
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 40px;
  padding-bottom: 20px;
  border-bottom: 2px solid #f0f0f0;
}

.title {
  font-size: 32px;
  color: #333;
  margin: 0;
  font-weight: bold;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.username {
  font-size: 16px;
  color: #666;
}

.module-grid {
  margin-top: 20px;
}

.module-card {
  cursor: pointer;
  transition: all 0.3s;
  margin-bottom: 20px;
  text-align: center;
}

.module-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

.card-icon {
  font-size: 60px;
  margin-bottom: 15px;
}

.module-card h3 {
  font-size: 20px;
  color: #333;
  margin-bottom: 10px;
}

.module-card p {
  color: #666;
  font-size: 14px;
  line-height: 1.6;
}
</style>
