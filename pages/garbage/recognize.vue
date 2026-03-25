<template>
  <div class="container">
    <el-card class="box-card">
      <div slot="header" class="clearfix">
        <span> 垃圾识别</span>
        <el-button 
          style="float: right; padding: 3px 0" 
          type="text"
          @click="goBack"
        >
          返回主页
        </el-button>
      </div>

      <el-row :gutter="20">
        <!-- 图片上传区域 -->
        <el-col :span="12">
          <div class="upload-section">
            <h3>上传图片</h3>
            <div 
              class="upload-dragger" 
              @click="$refs.fileInput.click()"
              @dragover.prevent
              @drop.prevent="handleDrop"
              style="cursor: pointer; border: 2px dashed #d9d9d9; border-radius: 6px; padding: 20px; text-align: center;"
            >
              <input 
                type="file" 
                ref="fileInput"
                @change="handleFileChange"
                accept="image/*"
                style="display: none;"
              />
              <i class="el-icon-upload" style="font-size: 67px; color: #8c939d;"></i>
              <div class="el-upload__text">
                将图片拖到此处，或<em>点击上传</em>
              </div>
              <div class="el-upload__tip">
                只能上传 jpg/png 文件，且不超过 5MB
              </div>
            </div>

            <!-- 预览区域 -->
            <div v-if="imageUrl" class="preview-section">
              <h4>图片预览</h4>
              <img :src="imageUrl" alt="预览图片" class="preview-image" />
            </div>
          </div>
        </el-col>

        <!-- 识别结果区域 -->
        <el-col :span="12">
          <div class="result-section">
            <h3>识别结果</h3>
            
            <div v-if="loading" class="loading">
              <i class="el-icon-loading"></i>
              <p>正在识别中...</p>
            </div>

            <div v-if="result" class="result-content">
              <el-alert
                :title="result.garbageType"
                :type="getTypeColor(result.garbageType)"
                :closable="false"
                show-icon
                class="result-type"
              />

              <div class="result-detail">
                <h4>置信度</h4>
                <el-progress 
                  :percentage="parseFloat(result.confidence) || 0" 
                  :color="getTypeColor(result.garbageType)"
                  :status="result.confidence >= 80 ? 'success' : undefined"
                />

                <h4>投放建议</h4>
                <p class="suggestion">{{ result.suggestion }}</p>

                <h4>详细说明</h4>
                <p class="description">{{ result.description }}</p>
              </div>

              <!-- 识别历史记录 -->
              <div class="history-section">
                <h4>我的识别记录</h4>
                <el-timeline>
                  <el-timeline-item 
                    v-for="(item, index) in history" 
                    :key="index"
                    :timestamp="item.time"
                    placement="top"
                  >
                    <el-card>
                      <p>{{ item.garbageType }}</p>
                      <p class="time">{{ item.time }}</p>
                    </el-card>
                  </el-timeline-item>
                </el-timeline>
              </div>
            </div>

            <el-empty v-if="!loading && !result" description="请上传图片进行识别" />
          </div>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script>
export default {
  data() {
    return {
      imageUrl: '',
      loading: false,
      result: null,
      history: [
        {
          garbageType: '可回收物',
          time: '2024-01-15 10:30:00'
        },
        {
          garbageType: '厨余垃圾',
          time: '2024-01-14 15:20:00'
        }
      ]
    }
  },
  methods: {
    goBack() {
      this.$router.push('/')
    },
    
    beforeUpload(file) {
      const isImage = file.type.startsWith('image/')
      const isLt5M = file.size / 1024 / 1024 < 5
      
      if (!isImage) {
        this.$message.error('只能上传图片文件!')
        return false
      }
      if (!isLt5M) {
        this.$message.error('图片大小不能超过 5MB!')
        return false
      }
      return true
    },

    // 处理文件变化
    handleFileChange(event) {
      const file = event.target.files[0]
      if (file && this.beforeUpload(file)) {
        this.handleUpload({ raw: file })
      }
      // 清空 input
      event.target.value = ''
    },

    // 处理拖拽
    handleDrop(event) {
      const file = event.dataTransfer.files[0]
      if (file && this.beforeUpload(file)) {
        this.handleUpload({ raw: file })
      }
    },

    async handleUpload(file) {
      console.log('开始上传垃圾识别图片:', file)
      
      this.imageUrl = URL.createObjectURL(file.raw)
      this.loading = true
      this.result = null

      try {
        const formData = new FormData()
        formData.append('file', file.raw)
        
        const response = await this.$axios.post('/api/ai/garbage/recognize', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        })
        
        console.log('垃圾识别响应:', response)
        
        // ✅ 兼容多种响应码
        // 注意：axios 拦截器已经返回了 response.data，所以这里直接用 response
        const respCode = response.code
        if (respCode === 20000 || respCode === 200 || respCode === '200') {
          const data = response.data
          console.log('识别数据:', data)
          
          // 解析识别结果
          this.result = {
            garbageType: data.garbageType || data.category,
            confidence: (parseFloat(data.score || data.confidence) || 0) * 100, // 转换为百分比数值 (0-100)
            suggestion: data.suggestion,
            description: data.description
          }

          this.$message.success('识别成功！')
          
          // 添加到历史记录
          this.history.unshift({
            garbageType: this.result.garbageType,
            time: this.formatTime(new Date())
          })
        } else {
          this.$message.error(response.message || '识别失败')
        }

      } catch (error) {
        console.error('识别错误:', error)
        this.$message.error('识别失败，请重试')
      } finally {
        this.loading = false
      }
    },

    getTypeColor(type) {
      const colorMap = {
        '可回收物': '#409EFF',
        '有害垃圾': '#F56C6C',
        '厨余垃圾': '#67C23A',
        '其他垃圾': '#909399'
      }
      return colorMap[type] || '#409EFF'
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

.upload-section, .result-section {
  padding: 20px;
}

h3 {
  margin-bottom: 20px;
  color: #333;
}

h4 {
  margin: 15px 0 10px;
  color: #666;
  font-size: 16px;
}

.preview-section {
  margin-top: 20px;
}

.preview-image {
  max-width: 100%;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.result-content {
  animation: fadeIn 0.5s;
}

.loading {
  text-align: center;
  padding: 40px;
  color: #666;
}

.loading i {
  font-size: 40px;
  color: #409EFF;
}

.result-type {
  margin-bottom: 20px;
}

.suggestion {
  background: #f0f9eb;
  padding: 15px;
  border-radius: 4px;
  color: #67C23A;
  line-height: 1.6;
}

.description {
  color: #666;
  line-height: 1.8;
  text-align: justify;
}

.history-section {
  margin-top: 30px;
  border-top: 1px solid #eee;
  padding-top: 20px;
}

.time {
  font-size: 12px;
  color: #999;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
