<template>
  <div class="gift-management">
    <el-card shadow="never">
      <div slot="header">
        <span>礼品管理</span>
        <el-button type="primary" icon="el-icon-plus" style="float: right;">添加礼品</el-button>
      </div>
      
      <el-table :data="giftList" stripe style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="ID" width="80"></el-table-column>
        <el-table-column prop="name" label="礼品名称" min-width="150"></el-table-column>
        <el-table-column prop="image" label="图片" width="100">
          <template slot-scope="scope">
            <el-image 
              v-if="scope.row.image"
              :src="scope.row.image" 
              :preview-src-list="[scope.row.image]"
              fit="cover"
              style="width: 60px; height: 60px; cursor: pointer;"
            ></el-image>
          </template>
        </el-table-column>
        <el-table-column prop="points" label="所需积分" width="100"></el-table-column>
        <el-table-column prop="stock" label="库存" width="100"></el-table-column>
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
      giftList: [],
      loading: false
    }
  },

  created() {
    this.loadGiftList()
  },

  methods: {
    async loadGiftList() {
      this.loading = true
      
      try {
        // TODO: 调用后端接口获取礼品列表
        this.giftList = []
      } catch (error) {
        console.error('加载礼品列表失败', error)
      } finally {
        this.loading = false
      }
    },

    getStatusType(status) {
      const typeMap = {
        '上架': 'success',
        '下架': 'danger',
        '缺货': 'warning'
      }
      return typeMap[status] || 'info'
    },

    handleEdit(row) {
      this.$message.info('编辑功能开发中...')
    },

    handleDelete(row) {
      this.$confirm(`确定要删除 "${row.name}" 吗？`, '提示', {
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
.gift-management {
  padding: 20px;
}
</style>
