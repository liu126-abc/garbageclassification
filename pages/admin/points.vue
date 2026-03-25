<template>
  <div class="points-management">
    <!-- 积分统计卡片 -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon total-icon">
              <i class="el-icon-wallet"></i>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.totalPoints }}</div>
              <div class="stat-label">平台积分总量</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon today-add-icon">
              <i class="el-icon-plus"></i>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.todayAdded }}</div>
              <div class="stat-label">今日发放</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon today-reduce-icon">
              <i class="el-icon-minus"></i>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.todayReduced }}</div>
              <div class="stat-label">今日扣除</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon users-icon">
              <i class="el-icon-user"></i>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.usersWithPoints }}</div>
              <div class="stat-label">有积分用户数</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 批量操作 -->
    <el-card shadow="never" class="batch-operations">
      <div slot="header">
        <span>批量操作</span>
      </div>
      <el-form :inline="true" :model="batchForm" class="batch-form">
        <el-form-item label="操作类型">
          <el-select v-model="batchForm.type" placeholder="请选择操作类型">
            <el-option label="增加积分" value="add"></el-option>
            <el-option label="减少积分" value="reduce"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="积分数量">
          <el-input-number v-model="batchForm.points" :min="1" :max="10000"></el-input-number>
        </el-form-item>
        <el-form-item label="操作原因">
          <el-input v-model="batchForm.reason" placeholder="请输入操作原因" style="width: 300px;"></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleBatchOperation" :disabled="selectedUsers.length === 0">
            执行批量操作
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 积分记录表格 -->
    <el-card shadow="never" class="points-table">
      <div slot="header">
        <span>积分变动记录</span>
        <el-button type="primary" icon="el-icon-download" style="float: right;" @click="exportRecords">
          导出记录
        </el-button>
      </div>

      <!-- 筛选条件 -->
      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="用户名">
          <el-input v-model="filterForm.username" placeholder="请输入用户名" clearable></el-input>
        </el-form-item>
        <el-form-item label="操作类型">
          <el-select v-model="filterForm.type" placeholder="请选择操作类型" clearable>
            <el-option label="增加" value="add"></el-option>
            <el-option label="减少" value="reduce"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="yyyy-MM-dd"
          ></el-date-picker>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadPointsLogs">查询</el-button>
          <el-button @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table 
        :data="pointsLogs" 
        stripe 
        style="width: 100%" 
        v-loading="loading"
      >
        <el-table-column prop="id" label="ID" width="80"></el-table-column>
        <el-table-column prop="username" label="用户名" width="150"></el-table-column>
        <el-table-column prop="type" label="类型" width="100">
          <template slot-scope="scope">
            <el-tag :type="scope.row.type === 'add' ? 'success' : 'danger'" size="small">
              {{ scope.row.type === 'add' ? '增加' : '减少' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="points" label="积分数量" width="100">
          <template slot-scope="scope">
            <span :class="scope.row.type === 'add' ? 'text-success' : 'text-danger'">
              {{ scope.row.type === 'add' ? '+' : '-' }}{{ scope.row.points }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="balanceAfter" label="操作后余额" width="100"></el-table-column>
        <el-table-column prop="reason" label="操作原因" min-width="200"></el-table-column>
        <el-table-column prop="operator" label="操作人" width="120"></el-table-column>
        <el-table-column prop="createdAt" label="操作时间" width="180"></el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="pagination.pageNum"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="pagination.pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="pagination.total"
        style="margin-top: 20px; text-align: right;"
      >
      </el-pagination>
    </el-card>
  </div>
</template>

<script>
export default {
  layout: 'admin',
  middleware: ['admin-auth'],
  
  data() {
    return {
      stats: {
        totalPoints: 0,
        todayAdded: 0,
        todayReduced: 0,
        usersWithPoints: 0
      },
      batchForm: {
        type: '',
        points: 10,
        reason: ''
      },
      filterForm: {
        username: '',
        type: '',
        dateRange: []
      },
      pointsLogs: [],
      loading: false,
      pagination: {
        pageNum: 1,
        pageSize: 10,
        total: 0
      },
      selectedUsers: []
    }
  },

  created() {
    this.loadStats()
    this.loadPointsLogs()
  },

  methods: {
    async loadStats() {
      try {
        // TODO: 调用后端统计接口
        this.stats.totalPoints = 50000
        this.stats.todayAdded = 1200
        this.stats.todayReduced = 300
        this.stats.usersWithPoints = 156
      } catch (error) {
        console.error('加载统计数据失败', error)
      }
    },

    async loadPointsLogs() {
      this.loading = true
      
      try {
        // TODO: 调用后端积分记录接口
        // 模拟数据
        this.pointsLogs = [
          {
            id: 1,
            username: 'zhangsan',
            type: 'add',
            points: 50,
            balanceAfter: 500,
            reason: '垃圾分类奖励',
            operator: '系统',
            createdAt: '2026-03-25 10:30:00'
          },
          {
            id: 2,
            username: 'lisi',
            type: 'reduce',
            points: 100,
            balanceAfter: 900,
            reason: '兑换礼品',
            operator: 'admin',
            createdAt: '2026-03-25 09:20:00'
          }
        ]
        this.pagination.total = this.pointsLogs.length
      } catch (error) {
        console.error('加载积分记录失败', error)
        this.$message.error('加载积分记录失败')
      } finally {
        this.loading = false
      }
    },

    resetFilter() {
      this.filterForm = {
        username: '',
        type: '',
        dateRange: []
      }
      this.pagination.pageNum = 1
      this.loadPointsLogs()
    },

    handleSelectionChange(selection) {
      this.selectedUsers = selection
    },

    handleBatchOperation() {
      if (!this.batchForm.type || !this.batchForm.reason) {
        this.$message.warning('请选择操作类型和填写操作原因')
        return
      }

      this.$confirm(`确定要对选中的 ${this.selectedUsers.length} 个用户进行${this.batchForm.type === 'add' ? '增加' : '减少'} ${this.batchForm.points} 积分的操作吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        // TODO: 实现批量操作接口
        this.$message.success('批量操作成功')
        this.loadPointsLogs()
      }).catch(() => {})
    },

    exportRecords() {
      this.$message.info('导出功能开发中...')
    },

    handleSizeChange(size) {
      this.pagination.pageSize = size
      this.pagination.pageNum = 1
      this.loadPointsLogs()
    },

    handleCurrentChange(page) {
      this.pagination.pageNum = page
      this.loadPointsLogs()
    }
  }
}
</script>

<style scoped>
.points-management {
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

.total-icon {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.today-add-icon {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.today-reduce-icon {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.users-icon {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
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

.batch-operations {
  margin-bottom: 20px;
}

.batch-form {
  margin-bottom: 0;
}

.text-success {
  color: #67C23A;
  font-weight: bold;
}

.text-danger {
  color: #F56C6C;
  font-weight: bold;
}
</style>
