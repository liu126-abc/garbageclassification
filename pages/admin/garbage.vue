<template>
  <div class="garbage-management">
    <el-card shadow="never">
      <div slot="header">
        <span>垃圾分类管理</span>
      </div>
      
      <el-table :data="garbageList" stripe style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="ID" width="80"></el-table-column>
        <el-table-column prop="name" label="垃圾名称"></el-table-column>
        <el-table-column prop="category" label="分类" width="120">
          <template slot-scope="scope">
            <el-tag :type="getCategoryType(scope.row.category)" size="small">
              {{ scope.row.category }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" min-width="200"></el-table-column>
        <el-table-column prop="imageUrl" label="图片" width="100">
          <template slot-scope="scope">
            <el-image 
              v-if="scope.row.imageUrl"
              :src="scope.row.imageUrl" 
              :preview-src-list="[scope.row.imageUrl]"
              fit="cover"
              style="width: 60px; height: 60px; cursor: pointer;"
            ></el-image>
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="180">
          <template slot-scope="scope">
            <el-button type="primary" size="small" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button type="danger" size="small" @click="handleDelete(scope.row)">删除</el-button>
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
      garbageList: [],
      loading: false,
      pagination: {
        pageNum: 1,
        pageSize: 10,
        total: 0
      }
    }
  },

  created() {
    this.loadGarbageList()
  },

  methods: {
    async loadGarbageList() {
      this.loading = true
      
      try {
        // TODO: 调用后端接口获取垃圾分类列表
        this.garbageList = [
          {
            id: 1,
            name: '塑料瓶',
            category: '可回收物',
            description: '各种塑料饮料瓶、洗发水瓶等',
            imageUrl: ''
          },
          {
            id: 2,
            name: '电池',
            category: '有害垃圾',
            description: '废充电电池、纽扣电池等',
            imageUrl: ''
          }
        ]
        this.pagination.total = this.garbageList.length
      } catch (error) {
        console.error('加载垃圾分类失败', error)
      } finally {
        this.loading = false
      }
    },

    getCategoryType(category) {
      const typeMap = {
        '可回收物': 'success',
        '有害垃圾': 'danger',
        '厨余垃圾': 'warning',
        '其他垃圾': 'info'
      }
      return typeMap[category] || 'info'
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
    },

    handleSizeChange(size) {
      this.pagination.pageSize = size
      this.pagination.pageNum = 1
      this.loadGarbageList()
    },

    handleCurrentChange(page) {
      this.pagination.pageNum = page
      this.loadGarbageList()
    }
  }
}
</script>

<style scoped>
.garbage-management {
  padding: 20px;
}
</style>
