<template>
  <div class="activity-management">
    <el-card shadow="never">
      <div slot="header">
        <span>活动管理</span>
        <el-button type="primary" icon="el-icon-plus" style="float: right;">发布活动</el-button>
      </div>
      
      <el-table :data="activityList" stripe style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="ID" width="80"></el-table-column>
        <el-table-column prop="title" label="活动标题" min-width="200"></el-table-column>
        <el-table-column prop="type" label="活动类型" width="120"></el-table-column>
        <el-table-column prop="startDate" label="开始时间" width="180"></el-table-column>
        <el-table-column prop="endDate" label="结束时间" width="180"></el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template slot-scope="scope">
            <el-tag :type="getStatusType(scope.row.status)" size="small">
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="180">
          <template slot-scope="scope">
            <el-button type="primary" size="small" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button type="danger" size="small" @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script>
export default {
  layout: 'admin',
  middleware: ['admin-auth'],
  
  data() {
    return {
      activityList: [],
      loading: false
    }
  },

  created() {
    this.loadActivityList()
  },

  methods: {
    async loadActivityList() {
      this.loading = true
      
      try {
        // TODO: 调用后端接口获取活动列表
        this.activityList = []
      } catch (error) {
        console.error('加载活动列表失败', error)
      } finally {
        this.loading = false
      }
    },

    getStatusType(status) {
      const typeMap = {
        '未开始': 'info',
        '进行中': 'success',
        '已结束': 'danger'
      }
      return typeMap[status] || 'info'
    },

    handleEdit(row) {
      this.$message.info('编辑功能开发中...')
    },

    handleDelete(row) {
      this.$confirm(`确定要删除 "${row.title}" 吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$message.success('删除成功')
      }).catch(() => {})
    }
  }
}
</script>

<style scoped>
.activity-management {
  padding: 20px;
}
</style>
