<template>
  <div class="order-management">
    <el-card shadow="never">
      <div slot="header">
        <span>订单管理</span>
      </div>
      
      <el-table :data="orderList" stripe style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="订单 ID" width="120"></el-table-column>
        <el-table-column prop="username" label="用户名" width="150"></el-table-column>
        <el-table-column prop="giftName" label="礼品名称" width="150"></el-table-column>
        <el-table-column prop="points" label="消耗积分" width="100"></el-table-column>
        <el-table-column prop="status" label="订单状态" width="100">
          <template slot-scope="scope">
            <el-tag :type="getStatusType(scope.row.status)" size="small">
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="orderTime" label="下单时间" width="180"></el-table-column>
        <el-table-column prop="handleTime" label="处理时间" width="180"></el-table-column>
        <el-table-column label="操作" fixed="right" width="180">
          <template slot-scope="scope">
            <el-button type="primary" size="small" @click="handleProcess(scope.row)">处理</el-button>
            <el-button type="danger" size="small" @click="handleCancel(scope.row)">取消</el-button>
          </template>
        </el-table-column>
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
      orderList: [],
      loading: false,
      pagination: {
        pageNum: 1,
        pageSize: 10,
        total: 0
      }
    }
  },

  created() {
    this.loadOrderList()
  },

  methods: {
    async loadOrderList() {
      this.loading = true
      
      try {
        // TODO: 调用后端接口获取订单列表
        this.orderList = []
        this.pagination.total = this.orderList.length
      } catch (error) {
        console.error('加载订单列表失败', error)
      } finally {
        this.loading = false
      }
    },

    getStatusType(status) {
      const typeMap = {
        '待处理': 'warning',
        '已完成': 'success',
        '已取消': 'danger'
      }
      return typeMap[status] || 'info'
    },

    handleProcess(row) {
      this.$confirm(`确定要处理订单 #${row.id} 吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$message.success('订单处理成功')
      }).catch(() => {})
    },

    handleCancel(row) {
      this.$confirm(`确定要取消订单 #${row.id} 吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$message.success('订单取消成功')
      }).catch(() => {})
    },

    handleSizeChange(size) {
      this.pagination.pageSize = size
      this.pagination.pageNum = 1
      this.loadOrderList()
    },

    handleCurrentChange(page) {
      this.pagination.pageNum = page
      this.loadOrderList()
    }
  }
}
</script>

<style scoped>
.order-management {
  padding: 20px;
}
</style>
