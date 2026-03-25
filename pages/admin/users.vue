<template>
  <div class="user-management">
    <el-card shadow="never">
      <div slot="header" class="card-header">
        <span>用户管理</span>
        <el-button type="primary" icon="el-icon-plus" @click="handleAdd">添加用户</el-button>
      </div>

      <!-- 搜索栏 -->
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="用户名">
          <el-input v-model="searchForm.username" placeholder="请输入用户名" clearable></el-input>
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="searchForm.role" placeholder="请选择角色" clearable>
            <el-option label="管理员" value="admin"></el-option>
            <el-option label="普通用户" value="student"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadUsers">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 用户表格 -->
      <el-table 
        :data="userList" 
        stripe 
        style="width: 100%" 
        v-loading="loading"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55"></el-table-column>
        <el-table-column prop="id" label="ID" width="80"></el-table-column>
        <el-table-column prop="username" label="用户名" width="150"></el-table-column>
        <el-table-column prop="nickname" label="昵称" width="120"></el-table-column>
        <el-table-column prop="avatar" label="头像" width="80">
          <template slot-scope="scope">
            <el-avatar :size="40" :src="scope.row.avatar || ''"></el-avatar>
          </template>
        </el-table-column>
        <el-table-column prop="role" label="角色" width="100">
          <template slot-scope="scope">
            <el-tag :type="scope.row.role === 'admin' ? 'danger' : 'primary'" size="small">
              {{ scope.row.role === 'admin' ? '管理员' : '普通用户' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="pointsBalance" label="积分余额" width="100"></el-table-column>
        <el-table-column prop="createdAt" label="注册时间" width="180"></el-table-column>
        <el-table-column label="操作" fixed="right" width="280">
          <template slot-scope="scope">
            <el-button
              type="primary"
              size="small"
              @click="handleEdit(scope.row)"
            >
              编辑
            </el-button>
            <el-button
              type="success"
              size="small"
              @click="handlePoints(scope.row)"
            >
              积分
            </el-button>
            <el-button
              type="danger"
              size="small"
              @click="handleDelete(scope.row)"
            >
              删除
            </el-button>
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

    <!-- 编辑用户对话框 -->
    <el-dialog
      title="编辑用户"
      :visible.sync="editDialogVisible"
      width="500px"
    >
      <el-form :model="editForm" :rules="editRules" ref="editForm" label-width="80px">
        <el-form-item label="用户名">
          <el-input v-model="editForm.username" disabled></el-input>
        </el-form-item>
        <el-form-item label="昵称" prop="nickname">
          <el-input v-model="editForm.nickname" placeholder="请输入昵称"></el-input>
        </el-form-item>
        <el-form-item label="角色">
          <el-radio-group v-model="editForm.role">
            <el-radio label="student">普通用户</el-radio>
            <el-radio label="admin">管理员</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="积分余额">
          <el-input-number v-model="editForm.pointsBalance" :min="0" :step="10"></el-input-number>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="editDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="saveEdit">确 定</el-button>
      </span>
    </el-dialog>

    <!-- 积分操作对话框 -->
    <el-dialog
      title="积分操作"
      :visible.sync="pointsDialogVisible"
      width="500px"
    >
      <el-form :model="pointsForm" :rules="pointsRules" ref="pointsForm" label-width="80px">
        <el-form-item label="用户名">
          <el-input v-model="pointsForm.username" disabled></el-input>
        </el-form-item>
        <el-form-item label="当前积分">
          <el-input v-model="pointsForm.currentPoints" disabled></el-input>
        </el-form-item>
        <el-form-item label="操作类型" prop="type">
          <el-radio-group v-model="pointsForm.type">
            <el-radio label="add">增加积分</el-radio>
            <el-radio label="reduce">减少积分</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="积分数量" prop="points">
          <el-input-number v-model="pointsForm.points" :min="1" :max="10000"></el-input-number>
        </el-form-item>
        <el-form-item label="操作原因" prop="reason">
          <el-input 
            v-model="pointsForm.reason" 
            type="textarea" 
            :rows="3"
            placeholder="请输入操作原因"
          ></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="pointsDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="savePoints">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  layout: 'admin',
  middleware: ['admin-auth'],
  
  data() {
    return {
      searchForm: {
        username: '',
        role: ''
      },
      userList: [],
      loading: false,
      pagination: {
        pageNum: 1,
        pageSize: 10,
        total: 0
      },
      editDialogVisible: false,
      pointsDialogVisible: false,
      editForm: {
        id: null,
        username: '',
        nickname: '',
        role: '',
        pointsBalance: 0
      },
      editRules: {
        nickname: [
          { required: true, message: '请输入昵称', trigger: 'blur' }
        ]
      },
      pointsForm: {
        userId: null,
        username: '',
        currentPoints: 0,
        type: 'add',
        points: 0,
        reason: ''
      },
      pointsRules: {
        type: [
          { required: true, message: '请选择操作类型', trigger: 'change' }
        ],
        points: [
          { required: true, message: '请输入积分数量', trigger: 'blur' }
        ],
        reason: [
          { required: true, message: '请输入操作原因', trigger: 'blur' }
        ]
      },
      selectedUsers: []
    }
  },

  created() {
    this.loadUsers()
  },

  methods: {
    async loadUsers() {
      this.loading = true
      
      try {
        console.log('开始请求用户列表...')
        const response = await this.$axios.get('/api/user/list', {
          params: {
            pageNum: this.pagination.pageNum,
            pageSize: this.pagination.pageSize,
            role: this.searchForm.role
          }
        })
        
        console.log('收到响应:', response)
        console.log('response.data:', response.data)
        console.log('response.data 的完整 JSON:', JSON.stringify(response.data, null, 2))
        
        // 后端直接返回 Page 对象，没有 code 包装
        if (response.data && response.data.records) {
          console.log('响应成功，提取数据')
          console.log('records:', response.data.records)
          console.log('total:', response.data.total)
          this.userList = response.data.records || []
          this.pagination.total = response.data.total || 0
          console.log('用户列表:', this.userList)
        } else {
          console.error('响应数据结构异常:', response.data)
          this.$message.error('加载用户列表失败：数据格式异常')
        }
      } catch (error) {
        console.error('加载用户列表失败，错误详情:', error)
        console.error('error.response:', error.response)
        this.$message.error('加载用户列表失败')
      } finally {
        this.loading = false
      }
    },

    resetSearch() {
      this.searchForm = {
        username: '',
        role: ''
      }
      this.pagination.pageNum = 1
      this.loadUsers()
    },

    handleSelectionChange(selection) {
      this.selectedUsers = selection
    },

    handleAdd() {
      this.$message.info('添加用户功能开发中...')
    },

    handleEdit(row) {
      this.editForm = {
        id: row.id,
        username: row.username,
        nickname: row.nickname || '',
        role: row.role,
        pointsBalance: row.pointsBalance || 0
      }
      this.editDialogVisible = true
    },

    async saveEdit() {
      try {
        await this.$refs.editForm.validate()
        
        const response = await this.$axios.put(`/api/user/${this.editForm.id}`, {
          nickname: this.editForm.nickname,
          role: this.editForm.role,
          pointsBalance: this.editForm.pointsBalance
        })
        
        if (response.data && response.data.code === 200) {
          this.$message.success('更新成功')
          this.editDialogVisible = false
          this.loadUsers()
        } else {
          this.$message.error(response.data?.message || '更新失败')
        }
      } catch (error) {
        if (error !== 'validate') {
          console.error('更新用户失败', error)
          this.$message.error('更新失败')
        }
      }
    },

    handlePoints(row) {
      this.pointsForm = {
        userId: row.id,
        username: row.username,
        currentPoints: row.pointsBalance || 0,
        type: 'add',
        points: 0,
        reason: ''
      }
      this.pointsDialogVisible = true
    },

    async savePoints() {
      try {
        await this.$refs.pointsForm.validate()
        
        let url = `/api/user/${this.pointsForm.userId}/points/${this.pointsForm.type}`
        const params = {
          points: this.pointsForm.points,
          reason: this.pointsForm.reason
        }
        
        const response = await this.$axios.post(url, null, { params })
        
        if (response.data && response.data.code === 200) {
          this.$message.success('积分操作成功')
          this.pointsDialogVisible = false
          this.loadUsers()
        } else {
          this.$message.error(response.data?.message || '积分操作失败')
        }
      } catch (error) {
        if (error !== 'validate') {
          console.error('积分操作失败', error)
          this.$message.error('积分操作失败')
        }
      }
    },

    handleDelete(row) {
      this.$confirm(`确定要删除用户 "${row.username}" 吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        // TODO: 实现删除接口
        this.$message.success('删除成功')
      }).catch(() => {})
    },

    handleSizeChange(size) {
      this.pagination.pageSize = size
      this.pagination.pageNum = 1
      this.loadUsers()
    },

    handleCurrentChange(page) {
      this.pagination.pageNum = page
      this.loadUsers()
    }
  }
}
</script>

<style scoped>
.user-management {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-form {
  margin-bottom: 20px;
}
</style>
