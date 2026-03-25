<template>
  <div class="admin-index">
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon user-icon">
              <i class="el-icon-user"></i>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.userCount }}</div>
              <div class="stat-label">用户总数</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon points-icon">
              <i class="el-icon-wallet"></i>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.totalPoints }}</div>
              <div class="stat-label">积分发放总量</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon garbage-icon">
              <i class="el-icon-delete"></i>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.garbageCount }}</div>
              <div class="stat-label">垃圾分类记录</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon activity-icon">
              <i class="el-icon-date"></i>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.activityCount }}</div>
              <div class="stat-label">活动数量</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 快捷操作 -->
    <el-card shadow="never" class="quick-actions">
      <div slot="header">
        <span>快捷操作</span>
      </div>
      <el-row :gutter="20">
        <el-col :xs="24" :sm="12" :md="6">
          <div class="action-item" @click="$router.push('/admin/users')">
            <i class="el-icon-user"></i>
            <span>用户管理</span>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="action-item" @click="$router.push('/admin/points')">
            <i class="el-icon-wallet"></i>
            <span>积分管理</span>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="action-item" @click="$router.push('/admin/garbage')">
            <i class="el-icon-delete"></i>
            <span>垃圾管理</span>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="action-item" @click="$router.push('/admin/activity')">
            <i class="el-icon-date"></i>
            <span>活动管理</span>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <!-- 用户列表 -->
    <el-card shadow="never" class="user-table">
      <div slot="header">
        <span>最新用户</span>
        <el-button type="text" style="float: right; cursor: pointer;" @click="$router.push('/admin/users')">
          查看更多 <i class="el-icon-arrow-right"></i>
        </el-button>
      </div>
      
      <el-table :data="userList" stripe style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="ID" width="80"></el-table-column>
        <el-table-column prop="username" label="用户名"></el-table-column>
        <el-table-column prop="nickname" label="昵称"></el-table-column>
        <el-table-column prop="role" label="角色" width="100">
          <template slot-scope="scope">
            <el-tag :type="scope.row.role === 'admin' ? 'danger' : 'primary'" size="small">
              {{ scope.row.role === 'admin' ? '管理员' : '普通用户' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="pointsBalance" label="积分余额" width="100"></el-table-column>
        <el-table-column prop="createdAt" label="注册时间" width="180"></el-table-column>
      </el-table>
    </el-card>

    <!-- 系统信息 -->
    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :xs="24" :md="12">
        <el-card shadow="never">
          <div slot="header">
            <span>系统信息</span>
          </div>
          <el-descriptions :column="1" size="medium">
            <el-descriptions-item label="系统名称">校园智能垃圾分类管理平台</el-descriptions-item>
            <el-descriptions-item label="系统版本">v1.0.0</el-descriptions-item>
            <el-descriptions-item label="当前时间">{{ currentTime }}</el-descriptions-item>
            <el-descriptions-item label="登录账号">{{ adminInfo.username }}</el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>

      <el-col :xs="24" :md="12">
        <el-card shadow="never">
          <div slot="header">
            <span>最近更新</span>
          </div>
          <el-timeline>
            <el-timeline-item timestamp="2026-03-25" placement="top">
              <el-card>
                <h4>管理员界面上线</h4>
                <p>新增用户管理、积分管理等功能</p>
              </el-card>
            </el-timeline-item>
            <el-timeline-item timestamp="2026-03-20" placement="top">
              <el-card>
                <h4>垃圾分类识别优化</h4>
                <p>接入阿里云 AI 识别接口，提升识别准确率</p>
              </el-card>
            </el-timeline-item>
            <el-timeline-item timestamp="2026-03-15" placement="top">
              <el-card>
                <h4>积分系统上线</h4>
                <p>用户可以通过垃圾分类获得积分奖励</p>
              </el-card>
            </el-timeline-item>
          </el-timeline>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
export default {
  layout: 'admin',
  middleware: ['admin-auth'],
  
  data() {
    return {
      stats: {
        userCount: 0,
        totalPoints: 0,
        garbageCount: 0,
        activityCount: 0
      },
      userList: [],
      loading: false,
      currentTime: '',
      adminInfo: {
        username: '',
        nickname: '',
        avatar: ''
      }
    }
  },

  created() {
    this.loadAdminInfo()
    this.loadStats()
    this.loadRecentUsers()
    this.updateTime()
    
    // 每秒更新时间
    setInterval(() => {
      this.updateTime()
    }, 1000)
  },

  methods: {
    loadAdminInfo() {
      const userInfo = localStorage.getItem('adminUserInfo')
      if (userInfo) {
        try {
          this.adminInfo = JSON.parse(userInfo)
        } catch (e) {
          console.error('解析用户信息失败', e)
        }
      }
    },

    async loadStats() {
      try {
        // 调用管理后台统计接口
        const response = await this.$axios.get('/api/admin/dashboard/stats')
        
        if (response && response.code === 200) {
          const statsData = response.data
          this.stats.userCount = statsData.userCount || 0
          this.stats.totalPoints = statsData.totalPoints || 0
          this.stats.garbageCount = statsData.garbageCount || 0
          this.stats.activityCount = statsData.activityCount || 0
          
          console.log('管理后台统计数据:', statsData)
        }
      } catch (error) {
        console.error('加载统计数据失败', error)
        // 如果统计接口失败，使用默认值
        this.stats.userCount = 0
        this.stats.totalPoints = 0
        this.stats.garbageCount = 0
        this.stats.activityCount = 0
      }
    },

    async loadRecentUsers() {
      this.loading = true
      
      try {
        const response = await this.$axios.get('/api/user/list', {
          params: { pageNum: 1, pageSize: 10 }
        })
        
        if (response.data && response.data.code === 200) {
          this.userList = response.data.data.records || []
        }
      } catch (error) {
        console.error('加载用户列表失败', error)
      } finally {
        this.loading = false
      }
    },

    updateTime() {
      const now = new Date()
      this.currentTime = now.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      })
    }
  }
}
</script>

<style scoped>
.admin-index {
  padding: 20px;
}

.stats-cards {
  margin-bottom: 20px;
}

.stat-card {
  margin-bottom: 20px;
}

.stat-content {
  display: flex;
  align-items: center;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30px;
  color: #fff;
  margin-right: 15px;
}

.user-icon {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.points-icon {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.garbage-icon {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.activity-icon {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #333;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 13px;
  color: #666;
}

.quick-actions {
  margin-bottom: 20px;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s;
  border-radius: 8px;
  background-color: #f5f7fa;
}

.action-item:hover {
  background-color: #ecf5ff;
  transform: translateY(-3px);
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.15);
}

.action-item i {
  font-size: 32px;
  color: #409EFF;
  margin-bottom: 10px;
}

.action-item span {
  font-size: 14px;
  color: #606266;
}

.user-table {
  margin-bottom: 20px;
}
</style>
