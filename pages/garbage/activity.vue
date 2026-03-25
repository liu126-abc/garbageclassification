<template>
  <div class="container">
    <el-card class="box-card">
      <div slot="header" class="clearfix">
        <span> 活动报名</span>
        <el-button 
          style="float: right; padding: 3px 0" 
          type="text"
          @click="goBack"
        >
          返回主页
        </el-button>
      </div>

      <el-tabs v-model="activeTab">
        <!-- 活动列表 -->
        <el-tab-pane label="活动列表" name="list">
          <div class="activities-list">
            <el-card 
              v-for="activity in activitiesList" 
              :key="activity.id"
              class="activity-card"
              shadow="hover"
            >
              <el-row :gutter="20">
                <el-col :span="8">
                  <img :src="activity.poster" :alt="activity.title" class="activity-poster" />
                </el-col>
                <el-col :span="16">
                  <div class="activity-info">
                    <div class="activity-header">
                      <h3>{{ activity.title }}</h3>
                      <el-tag :type="activity.status === '报名中' ? 'success' : 'info'">
                        {{ activity.status }}
                      </el-tag>
                    </div>
                    
                    <div class="activity-detail">
                      <p><i class="el-icon-time"></i> 活动时间：{{ activity.time }}</p>
                      <p><i class="el-icon-location"></i> 地点：{{ activity.location }}</p>
                      <p><i class="el-icon-user"></i> 已报名：{{ activity.registered }}/{{ activity.maxPeople }}</p>
                      <p><i class="el-icon-document"></i> 活动内容：{{ activity.description }}</p>
                    </div>

                    <div class="activity-footer">
                      <div class="progress-info">
                        <span>报名进度</span>
                        <span>{{ Math.round((activity.registered / activity.maxPeople) * 100) }}%</span>
                      </div>
                      <el-progress 
                        :percentage="Math.round((activity.registered / activity.maxPeople) * 100)"
                        :status="activity.status === '已结束' ? '' : 'success'"
                      />
                      
                      <el-button 
                        v-if="activity.status === '报名中'"
                        type="primary" 
                        size="medium"
                        :disabled="activity.registered >= activity.maxPeople"
                        @click="register(activity)"
                      >
                        {{ activity.registered >= activity.maxPeople ? '已满员' : '立即报名' }}
                      </el-button>
                      <el-tag v-else type="info">{{ activity.status }}</el-tag>
                    </div>
                  </div>
                </el-col>
              </el-row>
            </el-card>
          </div>
        </el-tab-pane>

        <!-- 我的报名 -->
        <el-tab-pane label="我的报名" name="my">
          <el-table :data="myActivities" style="width: 100%">
            <el-table-column prop="activityTitle" label="活动名称" />
            <el-table-column prop="activityTime" label="活动时间" />
            <el-table-column prop="location" label="活动地点" />
            <el-table-column prop="registerTime" label="报名时间" />
            <el-table-column prop="status" label="状态">
              <template slot-scope="scope">
                <el-tag :type="getStatusType(scope.row.status)">
                  {{ scope.row.status }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作">
              <template slot-scope="scope">
                <el-button 
                  v-if="scope.row.status === '已报名'"
                  type="danger" 
                  size="small"
                  @click="cancelRegister(scope.row)"
                >
                  取消报名
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <!-- 发布活动 -->
        <el-tab-pane label="发布活动" name="publish">
          <div class="publish-form">
            <el-form :model="publishForm" :rules="publishRules" ref="publishForm" label-width="100px">
              <el-form-item label="活动标题" prop="title">
                <el-input v-model="publishForm.title" placeholder="请输入活动标题" />
              </el-form-item>

              <el-form-item label="活动时间" prop="time">
                <el-date-picker
                  v-model="publishForm.time"
                  type="datetime"
                  placeholder="选择活动时间"
                  value-format="yyyy-MM-dd HH:mm:ss"
                />
              </el-form-item>

              <el-form-item label="活动地点" prop="location">
                <el-input v-model="publishForm.location" placeholder="请输入活动地点" />
              </el-form-item>

              <el-form-item label="人数限制" prop="maxPeople">
                <el-input-number v-model="publishForm.maxPeople" :min="1" :max="1000" />
              </el-form-item>

              <el-form-item label="活动海报" prop="poster">
                <div class="poster-uploader">
                  <input 
                    type="file" 
                    ref="posterInput"
                    @change="handlePosterChange"
                    accept="image/*"
                    style="display: none;"
                  />
                  <div 
                    class="poster-upload" 
                    @click="$refs.posterInput.click()"
                    style="cursor: pointer;"
                  >
                    <img v-if="publishForm.posterUrl" :src="publishForm.posterUrl" class="poster-preview" />
                    <div v-else>
                      <i class="el-icon-plus"></i>
                      <div>点击上传海报</div>
                    </div>
                  </div>
                </div>
              </el-form-item>

              <el-form-item label="活动描述" prop="description">
                <el-input 
                  v-model="publishForm.description"
                  type="textarea"
                  :rows="5"
                  placeholder="请输入活动详细描述"
                />
              </el-form-item>

              <el-form-item>
                <el-button type="primary" @click="submitPublish">发布活动</el-button>
                <el-button @click="resetPublish">重置</el-button>
              </el-form-item>
            </el-form>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script>
export default {
  data() {
    return {
      activeTab: 'list',
      activitiesList: [
        {
          id: 1,
          title: '校园垃圾分类宣传活动',
          time: '2024-01-20 14:00:00',
          location: '学校大礼堂',
          maxPeople: 200,
          registered: 156,
          status: '报名中',
          description: '通过互动游戏、知识讲座等形式，普及垃圾分类知识，提高环保意识。',
          poster: 'https://via.placeholder.com/300x200?text=Activity1'
        },
        {
          id: 2,
          title: '环保手工制作工作坊',
          time: '2024-01-22 10:00:00',
          location: '艺术中心 302',
          maxPeople: 50,
          registered: 50,
          status: '已满员',
          description: '利用废旧物品制作手工艺品，变废为宝，体验环保创作的乐趣。',
          poster: 'https://via.placeholder.com/300x200?text=Activity2'
        },
        {
          id: 3,
          title: '社区垃圾分类志愿服务',
          time: '2024-01-25 09:00:00',
          location: '阳光社区',
          maxPeople: 30,
          registered: 18,
          status: '报名中',
          description: '走进社区，协助居民正确分类垃圾，宣传环保理念。',
          poster: 'https://via.placeholder.com/300x200?text=Activity3'
        },
        {
          id: 4,
          title: '环保电影放映会',
          time: '2024-01-18 19:00:00',
          location: '多媒体教室',
          maxPeople: 100,
          registered: 100,
          status: '已结束',
          description: '观看环保主题纪录片，了解环境污染现状，思考我们的行动。',
          poster: 'https://via.placeholder.com/300x200?text=Activity4'
        }
      ],
      myActivities: [
        {
          activityTitle: '校园垃圾分类宣传活动',
          activityTime: '2024-01-20 14:00:00',
          location: '学校大礼堂',
          registerTime: '2024-01-15 10:30:00',
          status: '已报名'
        },
        {
          activityTitle: '环保电影放映会',
          activityTime: '2024-01-18 19:00:00',
          location: '多媒体教室',
          registerTime: '2024-01-14 16:20:00',
          status: '已完成'
        }
      ],
      publishForm: {
        title: '',
        time: '',
        location: '',
        maxPeople: 100,
        poster: null,
        posterUrl: '',
        description: ''
      },
      publishRules: {
        title: [
          { required: true, message: '请输入活动标题', trigger: 'blur' }
        ],
        time: [
          { required: true, message: '请选择活动时间', trigger: 'change' }
        ],
        location: [
          { required: true, message: '请输入活动地点', trigger: 'blur' }
        ]
      }
    }
  },
  methods: {
    goBack() {
      this.$router.push('/')
    },
    
    register(activity) {
      this.$confirm(`确定报名参加"${activity.title}"吗？`, '报名确认', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        // 调用报名 API
        activity.registered++
        
        // 添加到我的报名
        this.myActivities.unshift({
          activityTitle: activity.title,
          activityTime: activity.time,
          location: activity.location,
          registerTime: this.formatTime(new Date()),
          status: '已报名'
        })
        
        this.$message.success('报名成功!')
      }).catch(() => {})
    },

    cancelRegister(row) {
      this.$confirm('确定取消报名吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        // 调用取消报名 API
        row.status = '已取消'
        this.$message.success('已取消报名')
      }).catch(() => {})
    },

    // 处理文件变化
    handlePosterChange(event) {
      console.log('文件选择事件:', event)
      
      const file = event.target.files[0]
      console.log('选择的文件:', file)
      
      if (!file) {
        console.warn('没有选择文件')
        return
      }
      
      // 验证文件类型
      if (!file.type.startsWith('image/')) {
        this.$message.error('只能上传图片文件')
        return
      }
      
      // 验证文件大小（不超过 5MB）
      if (file.size > 5 * 1024 * 1024) {
        this.$message.error('图片大小不能超过 5MB')
        return
      }
      
      // 创建文件对象供 uploadPoster 使用
      const fileObj = {
        raw: file,
        name: file.name,
        size: file.size,
        type: file.type
      }
      
      // 调用上传方法
      this.uploadPoster(fileObj)
      
      // 清空 input，允许重复选择同一文件
      event.target.value = ''
    },

    uploadPoster(file) {
      console.log('开始上传海报:', file)
      
      if (!file || !file.raw) {
        this.$message.error('文件无效')
        return
      }
      
      // 显示预览
      const reader = new FileReader()
      reader.onload = (e) => {
        this.publishForm.posterUrl = e.target.result
      }
      reader.readAsDataURL(file.raw)
      
      const formData = new FormData()
      formData.append('file', file.raw)
        
      this.$axios.post('/api/file/upload/image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      }).then(response => {
        console.log('上传响应:', response)
        if (response.code === 200 && response.data && response.data.url) {
          this.publishForm.posterUrl = response.data.url
          this.$message.success('海报上传成功')
        } else {
          this.$message.error(response.message || '上传失败，请重试')
        }
      }).catch(error => {
        console.error('上传失败:', error)
        this.$message.error('上传失败：' + (error.response?.data?.message || error.message))
      })
    },

    submitPublish() {
      this.$refs.publishForm.validate((valid) => {
        if (valid) {
          // 调用发布活动 API
          this.$message.success('活动发布成功!')
          this.resetPublish()
        } else {
          return false
        }
      })
    },

    resetPublish() {
      this.publishForm = {
        title: '',
        time: '',
        location: '',
        maxPeople: 100,
        poster: null,
        posterUrl: '',
        description: ''
      }
    },

    getStatusType(status) {
      const typeMap = {
        '已报名': 'success',
        '已完成': 'info',
        '已取消': 'danger'
      }
      return typeMap[status] || 'info'
    },

    formatTime(date) {
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      const hours = String(date.getHours()).padStart(2, '0')
      const minutes = String(date.getMinutes()).padStart(2, '0')
      const seconds = String(date.getSeconds()).padStart(2, '0')
      
      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
    }
  }
}
</script>

<style scoped>
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.activities-list {
  max-width: 1000px;
}

.activity-card {
  margin-bottom: 20px;
  transition: all 0.3s;
}

.activity-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

.activity-poster {
  width: 100%;
  height: 200px;
  object-fit: cover;
  border-radius: 8px;
}

.activity-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.activity-header h3 {
  margin: 0;
  color: #333;
  font-size: 20px;
}

.activity-detail {
  margin-bottom: 20px;
}

.activity-detail p {
  margin: 8px 0;
  color: #666;
  font-size: 14px;
  line-height: 1.6;
}

.activity-detail i {
  margin-right: 8px;
  color: #999;
}

.activity-footer {
  border-top: 1px solid #eee;
  padding-top: 15px;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  color: #666;
  font-size: 14px;
}

.publish-form {
  max-width: 600px;
  margin: 0 auto;
}

.poster-preview {
  max-width: 100%;
  max-height: 200px;
  border-radius: 8px;
}

.poster-upload {
  border: 2px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  width: 200px;
  height: 150px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #8c8c8c;
}

.poster-upload:hover {
  border-color: #409EFF;
  color: #409EFF;
}

.poster-upload i {
  font-size: 40px;
  margin-bottom: 10px;
}
</style>
