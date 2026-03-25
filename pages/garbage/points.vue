<template>
  <div class="container">
    <el-card class="box-card">
      <div slot="header" class="clearfix">
        <span> 积分兑换</span>
        <el-button 
          style="float: right; padding: 3px 0" 
          type="text"
          @click="goBack"
        >
          返回主页
        </el-button>
      </div>

      <!-- 用户积分信息 -->
      <div class="user-points">
        <el-row :gutter="20">
          <el-col :span="12">
            <div class="points-card">
              <div class="points-icon"></div>
              <div class="points-info">
                <div class="points-label">我的积分</div>
                <div class="points-value">{{ userPoints }}</div>
              </div>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="points-card">
              <div class="points-icon">📊</div>
              <div class="points-info">
                <div class="points-label">累计获得</div>
                <div class="points-value">{{ totalPoints }}</div>
              </div>
            </div>
          </el-col>
        </el-row>
      </div>

      <el-tabs v-model="activeTab">
        <!-- 兑换商城 -->
        <el-tab-pane label="兑换商城" name="mall">
          <div class="goods-grid">
            <el-card 
              v-for="goods in goodsList" 
              :key="goods.id"
              class="goods-card"
              shadow="hover"
            >
              <img :src="goods.image" :alt="goods.name" class="goods-image" />
              <div class="goods-info">
                <h4>{{ goods.name }}</h4>
                <p class="goods-desc">{{ goods.description }}</p>
                <div class="goods-footer">
                  <span class="goods-points">{{ goods.points }}积分</span>
                  <el-button 
                    type="primary" 
                    size="small"
                    :disabled="userPoints < goods.points"
                    @click="exchange(goods)"
                  >
                    {{ userPoints < goods.points ? '积分不足' : '立即兑换' }}
                  </el-button>
                </div>
              </div>
            </el-card>
          </div>
        </el-tab-pane>

        <!-- 积分任务 -->
        <el-tab-pane label="积分任务" name="tasks">
          <div class="tasks-list">
            <el-card 
              v-for="task in tasksList" 
              :key="task.id"
              class="task-card"
            >
              <div class="task-header">
                <div class="task-info">
                  <h4>{{ task.name }}</h4>
                  <p>{{ task.description }}</p>
                </div>
                <div class="task-points">+{{ task.points }}积分</div>
              </div>
              
              <div class="task-progress" v-if="task.progress !== undefined">
                <el-progress 
                  :percentage="task.progress" 
                  :status="task.progress === 100 ? 'success' : ''"
                />
              </div>

              <div class="task-action">
                <el-button 
                  v-if="!task.completed"
                  type="primary" 
                  size="small"
                  @click="completeTask(task)"
                >
                  {{ task.buttonText || '去完成' }}
                </el-button>
                <el-tag v-else type="success" size="small">已完成</el-tag>
              </div>
            </el-card>
          </div>
        </el-tab-pane>

        <!-- 兑换记录 -->
        <el-tab-pane label="兑换记录" name="records">
          <el-table :data="exchangeRecords" style="width: 100%">
            <el-table-column prop="goodsName" label="商品名称" />
            <el-table-column prop="points" label="消耗积分" />
            <el-table-column prop="exchangeTime" label="兑换时间" />
            <el-table-column prop="status" label="状态">
              <template slot-scope="scope">
                <el-tag :type="scope.row.status === '已完成' ? 'success' : 'warning'">
                  {{ scope.row.status }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script>
export default {
  data() {
    return {
      activeTab: 'mall',
      userPoints: 580,
      totalPoints: 1200,
      goodsList: [
        {
          id: 1,
          name: '环保笔记本',
          description: '再生纸制作，环保实用',
          points: 200,
          image: 'https://via.placeholder.com/200x200?text=Notebook'
        },
        {
          id: 2,
          name: '便携水杯',
          description: '可重复使用，减少塑料垃圾',
          points: 300,
          image: 'https://via.placeholder.com/200x200?text=Cup'
        },
        {
          id: 3,
          name: '环保购物袋',
          description: '折叠便携，绿色出行',
          points: 150,
          image: 'https://via.placeholder.com/200x200?text=Bag'
        },
        {
          id: 4,
          name: '多肉植物',
          description: '绿色盆栽，美化环境',
          points: 400,
          image: 'https://via.placeholder.com/200x200?text=Plant'
        },
        {
          id: 5,
          name: '文具套装',
          description: '环保材质，学习必备',
          points: 500,
          image: 'https://via.placeholder.com/200x200?text=Stationery'
        },
        {
          id: 6,
          name: '定制 T 恤',
          description: '有机棉材质，舒适透气',
          points: 600,
          image: 'https://via.placeholder.com/200x200?text=T-Shirt'
        }
      ],
      tasksList: [
        {
          id: 1,
          name: '每日签到',
          description: '每天登录平台即可获取积分',
          points: 10,
          completed: true,
          progress: 100
        },
        {
          id: 2,
          name: '垃圾分类答题',
          description: '完成一次垃圾分类知识答题',
          points: 20,
          completed: false,
          buttonText: '开始答题'
        },
        {
          id: 3,
          name: '上传识别垃圾',
          description: '使用 AI 识别功能上传垃圾图片',
          points: 15,
          completed: false,
          progress: 60
        },
        {
          id: 4,
          name: '分享环保知识',
          description: '分享垃圾分类知识给好友',
          points: 25,
          completed: false,
          buttonText: '去分享'
        },
        {
          id: 5,
          name: '参与环保活动',
          description: '报名参加线下垃圾分类宣传活动',
          points: 50,
          completed: false,
          buttonText: '查看活动'
        }
      ],
      exchangeRecords: [
        {
          goodsName: '环保笔记本',
          points: 200,
          exchangeTime: '2024-01-10 14:30:00',
          status: '已完成'
        },
        {
          goodsName: '便携水杯',
          points: 300,
          exchangeTime: '2024-01-05 09:15:00',
          status: '配送中'
        }
      ]
    }
  },
  methods: {
    goBack() {
      this.$router.push('/')
    },
    
    exchange(goods) {
      this.$confirm(`确定使用${goods.points}积分兑换"${goods.name}"吗？`, '兑换确认', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        // 调用兑换 API
        this.userPoints -= goods.points
        
        // 添加到兑换记录
        this.exchangeRecords.unshift({
          goodsName: goods.name,
          points: goods.points,
          exchangeTime: this.formatTime(new Date()),
          status: '配送中'
        })
        
        this.$message.success('兑换成功!')
      }).catch(() => {})
    },

    completeTask(task) {
      // 调用任务完成 API
      task.completed = true
      task.progress = 100
      this.userPoints += task.points
      this.totalPoints += task.points
      
      this.$message.success(`任务完成！获得${task.points}积分`)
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

.user-points {
  margin-bottom: 30px;
}

.points-card {
  display: flex;
  align-items: center;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 8px;
  color: white;
}

.points-icon {
  font-size: 50px;
  margin-right: 20px;
}

.points-info {
  flex: 1;
}

.points-label {
  font-size: 14px;
  opacity: 0.9;
}

.points-value {
  font-size: 36px;
  font-weight: bold;
  margin-top: 5px;
}

.goods-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.goods-card {
  transition: all 0.3s;
}

.goods-card:hover {
  transform: translateY(-5px);
}

.goods-image {
  width: 100%;
  height: 200px;
  object-fit: cover;
  border-radius: 4px;
}

.goods-info {
  padding: 15px 0;
}

.goods-info h4 {
  margin: 0 0 10px;
  color: #333;
}

.goods-desc {
  color: #666;
  font-size: 14px;
  margin-bottom: 15px;
  line-height: 1.6;
}

.goods-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.goods-points {
  color: #f56c6c;
  font-size: 18px;
  font-weight: bold;
}

.tasks-list {
  max-width: 800px;
}

.task-card {
  margin-bottom: 15px;
}

.task-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 15px;
}

.task-info h4 {
  margin: 0 0 5px;
  color: #333;
}

.task-info p {
  margin: 0;
  color: #666;
  font-size: 14px;
}

.task-points {
  color: #f56c6c;
  font-weight: bold;
  font-size: 18px;
}

.task-progress {
  margin-bottom: 15px;
}

.task-action {
  text-align: right;
}
</style>
