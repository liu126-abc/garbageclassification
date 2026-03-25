<template>
  <div class="admin-layout">
    <!-- 侧边栏 -->
    <aside class="sidebar" :class="{ 'collapse': isCollapse }">
      <div class="logo">
        <h2 v-if="!isCollapse">🗑️ 垃圾分类管理</h2>
        <h2 v-else>🗑️</h2>
      </div>
      
      <el-menu
        :default-active="activeMenu"
        background-color="#304156"
        text-color="#bfcbd9"
        active-text-color="#409EFF"
        :collapse="isCollapse"
        :unique-opened="false"
        router
      >
        <el-menu-item index="/admin/users">
          <i class="el-icon-user"></i>
          <span slot="title">用户管理</span>
        </el-menu-item>
        
        <el-menu-item index="/admin/points">
          <i class="el-icon-wallet"></i>
          <span slot="title">积分管理</span>
        </el-menu-item>
        
        <el-menu-item index="/admin/garbage">
          <i class="el-icon-delete"></i>
          <span slot="title">垃圾管理</span>
        </el-menu-item>
        
        <el-menu-item index="/admin/activity">
          <i class="el-icon-date"></i>
          <span slot="title">活动管理</span>
        </el-menu-item>
        
        <el-menu-item index="/admin/article">
          <i class="el-icon-document"></i>
          <span slot="title">文章管理</span>
        </el-menu-item>
        
        <el-menu-item index="/admin/gift">
          <i class="el-icon-present"></i>
          <span slot="title">礼品管理</span>
        </el-menu-item>
        
        <el-menu-item index="/admin/order">
          <i class="el-icon-shopping-bag"></i>
          <span slot="title">订单管理</span>
        </el-menu-item>
      </el-menu>
    </aside>

    <!-- 主内容区 -->
    <div class="main-container" :class="{ 'collapse': isCollapse }">
      <!-- 顶部导航栏 -->
      <header class="header">
        <div class="header-left">
          <i class="el-icon-s-fold collapse-icon" @click="toggleCollapse"></i>
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/admin' }">管理后台</el-breadcrumb-item>
            <el-breadcrumb-item v-if="currentBreadcrumb">{{ currentBreadcrumb }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        
        <div class="header-right">
          <div class="user-info">
            <el-dropdown @command="handleCommand">
              <span class="el-dropdown-link">
                <el-avatar :size="32" :src="adminInfo.avatar || ''" style="margin-right: 8px;"></el-avatar>
                {{ adminInfo.nickname || adminInfo.username }}
                <i class="el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item command="profile">个人信息</el-dropdown-item>
                <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </div>
        </div>
      </header>

      <!-- 内容区域 -->
      <main class="content">
        <nuxt />
      </main>

      <!-- 底部 -->
      <footer class="footer">
        <p>© 2024-2026 校园智能垃圾分类管理平台 版权所有</p>
      </footer>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      isCollapse: false,
      activeMenu: '/admin/users',
      adminInfo: {
        username: '',
        nickname: '',
        avatar: ''
      }
    }
  },
  
  computed: {
    currentBreadcrumb() {
      const routeMap = {
        '/admin': '管理后台',
        '/admin/users': '用户管理',
        '/admin/points': '积分管理',
        '/admin/garbage': '垃圾管理',
        '/admin/activity': '活动管理',
        '/admin/article': '文章管理',
        '/admin/gift': '礼品管理',
        '/admin/order': '订单管理'
      }
      return routeMap[this.$route.path] || ''
    }
  },
  
  created() {
    // 只在客户端加载管理员信息（服务端没有 localStorage）
    if (process.client) {
      this.loadAdminInfo()
    }
    
    // 监听路由变化
    this.$watch('$route', (to) => {
      this.activeMenu = to.path
    })
  },
  
  methods: {
    loadAdminInfo() {
      // 确保只在客户端执行
      if (!process.client) {
        return
      }
      
      const userInfo = localStorage.getItem('adminUserInfo')
      if (userInfo) {
        try {
          this.adminInfo = JSON.parse(userInfo)
        } catch (e) {
          console.error('解析用户信息失败', e)
        }
      }
    },
    
    toggleCollapse() {
      this.isCollapse = !this.isCollapse
    },
    
    handleCommand(command) {
      if (command === 'logout') {
        this.handleLogout()
      } else if (command === 'profile') {
        this.$message.info('个人信息功能开发中...')
      }
    },
    
    handleLogout() {
      this.$confirm('确定要退出登录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        // 清除本地存储
        localStorage.removeItem('adminToken')
        localStorage.removeItem('adminUserInfo')
        
        // 跳转到登录页
        this.$router.push('/admin/login')
        
        this.$message.success('已退出登录')
      }).catch(() => {})
    }
  }
}
</script>

<style scoped>
.admin-layout {
  display: flex;
  height: 100vh;
  background-color: #f0f2f5;
}

.sidebar {
  width: 240px;
  background-color: #304156;
  transition: width 0.3s;
  overflow-y: auto;
}

.sidebar.collapse {
  width: 64px;
}

.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #2b3a4b;
  color: #fff;
  font-size: 18px;
}

.logo h2 {
  margin: 0;
  font-size: 18px;
  white-space: nowrap;
}

.sidebar.collapse .logo h2 {
  display: none;
}

.main-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transition: margin-left 0.3s;
}

.header {
  height: 60px;
  background-color: #fff;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
}

.header-left {
  display: flex;
  align-items: center;
}

.collapse-icon {
  font-size: 20px;
  cursor: pointer;
  margin-right: 20px;
  transition: transform 0.3s;
}

.collapse-icon:hover {
  transform: scale(1.1);
}

.header-right {
  display: flex;
  align-items: center;
}

.user-info {
  cursor: pointer;
}

.content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

.footer {
  height: 40px;
  background-color: #fff;
  border-top: 1px solid #e8e8e8;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
  font-size: 12px;
}

.footer p {
  margin: 0;
}

/* 滚动条样式 */
.sidebar::-webkit-scrollbar {
  width: 6px;
}

.sidebar::-webkit-scrollbar-thumb {
  background-color: rgba(255, 255, 255, 0.3);
  border-radius: 3px;
}

.sidebar::-webkit-scrollbar-track {
  background-color: transparent;
}
</style>
