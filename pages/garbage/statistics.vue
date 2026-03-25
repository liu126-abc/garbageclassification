<template>
  <div class="container">
    <el-card class="box-card">
      <div slot="header" class="clearfix">
        <span> 数据统计</span>
        <el-button 
          style="float: right; padding: 3px 0" 
          type="text"
          @click="goBack"
        >
          返回主页
        </el-button>
      </div>

      <!-- 数据概览 -->
      <div class="data-overview">
        <el-row :gutter="20">
          <el-col :span="6">
            <div class="data-card">
              <div class="data-icon" style="background: #409EFF">👥</div>
              <div class="data-info">
                <div class="data-label">参与人数</div>
                <div class="data-value">{{ overview.participants }}</div>
                <div class="data-trend">
                  <el-tag size="mini" type="success">+12%</el-tag>
                </div>
              </div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="data-card">
              <div class="data-icon" style="background: #67C23A">✓</div>
              <div class="data-info">
                <div class="data-label">识别总数</div>
                <div class="data-value">{{ overview.totalRecognitions }}</div>
                <div class="data-trend">
                  <el-tag size="mini" type="success">+8%</el-tag>
                </div>
              </div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="data-card">
              <div class="data-icon" style="background: #E6A23C"></div>
              <div class="data-info">
                <div class="data-label">平均正确率</div>
                <div class="data-value">{{ overview.accuracyRate }}%</div>
                <div class="data-trend">
                  <el-tag size="mini" type="success">+3%</el-tag>
                </div>
              </div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="data-card">
              <div class="data-icon" style="background: #F56C6C"></div>
              <div class="data-info">
                <div class="data-label">活动参与率</div>
                <div class="data-value">{{ overview.activityRate }}%</div>
                <div class="data-trend">
                  <el-tag size="mini" type="success">+15%</el-tag>
                </div>
              </div>
            </div>
          </el-col>
        </el-row>
      </div>

      <el-tabs v-model="activeTab">
        <!-- 垃圾分类统计 -->
        <el-tab-pane label="垃圾分类统计" name="classification">
          <el-row :gutter="20">
            <el-col :span="12">
              <div class="chart-card">
                <h4>垃圾分类类型分布</h4>
                <div ref="pieChart" class="chart"></div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="chart-card">
                <h4>月度识别趋势</h4>
                <div ref="lineChart" class="chart"></div>
              </div>
            </el-col>
          </el-row>

          <el-row :gutter="20" style="margin-top: 20px;">
            <el-col :span="24">
              <div class="chart-card">
                <h4>垃圾分类正确率对比</h4>
                <div ref="barChart" class="chart"></div>
              </div>
            </el-col>
          </el-row>
        </el-tab-pane>

        <!-- 用户统计 -->
        <el-tab-pane label="用户统计" name="user">
          <el-row :gutter="20">
            <el-col :span="12">
              <div class="chart-card">
                <h4>用户活跃度排行</h4>
                <el-table :data="userRanking" style="width: 100%" height="400px">
                  <el-table-column type="index" label="排名" width="60" />
                  <el-table-column prop="username" label="用户名" />
                  <el-table-column prop="points" label="总积分" sortable />
                  <el-table-column prop="recognitions" label="识别次数" sortable />
                  <el-table-column prop="activities" label="活动参与" sortable />
                </el-table>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="chart-card">
                <h4>用户增长趋势</h4>
                <div ref="userGrowthChart" class="chart"></div>
              </div>
            </el-col>
          </el-row>
        </el-tab-pane>

        <!-- 活动统计 -->
        <el-tab-pane label="活动统计" name="activity">
          <el-row :gutter="20">
            <el-col :span="12">
              <div class="chart-card">
                <h4>活动类型分布</h4>
                <div ref="activityPieChart" class="chart"></div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="chart-card">
                <h4>活动参与人数趋势</h4>
                <div ref="activityLineChart" class="chart"></div>
              </div>
            </el-col>
          </el-row>

          <div class="activity-stats" style="margin-top: 20px;">
            <h4>活动详情统计</h4>
            <el-table :data="activityStats" style="width: 100%">
              <el-table-column prop="name" label="活动名称" />
              <el-table-column prop="type" label="活动类型" />
              <el-table-column prop="participants" label="参与人数" sortable />
              <el-table-column prop="satisfaction" label="满意度" sortable>
                <template slot-scope="scope">
                  <el-rate v-model="scope.row.satisfaction" disabled />
                </template>
              </el-table-column>
              <el-table-column prop="date" label="举办日期" />
            </el-table>
          </div>
        </el-tab-pane>

        <!-- 积分统计 -->
        <el-tab-pane label="积分统计" name="points">
          <el-row :gutter="20">
            <el-col :span="12">
              <div class="chart-card">
                <h4>积分获取方式分布</h4>
                <div ref="pointsPieChart" class="chart"></div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="chart-card">
                <h4>积分兑换趋势</h4>
                <div ref="pointsLineChart" class="chart"></div>
              </div>
            </el-col>
          </el-row>

          <div class="points-stats" style="margin-top: 20px;">
            <h4>热门兑换商品 TOP5</h4>
            <el-table :data="popularGoods" style="width: 100%">
              <el-table-column type="index" label="排名" width="60" />
              <el-table-column prop="name" label="商品名称" />
              <el-table-column prop="points" label="所需积分" />
              <el-table-column prop="exchanges" label="兑换次数" sortable />
            </el-table>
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
      activeTab: 'classification',
      overview: {
        participants: 1234,
        totalRecognitions: 5678,
        accuracyRate: 92.5,
        activityRate: 78.3
      },
      userRanking: [
        { username: '张三', points: 2580, recognitions: 156, activities: 12 },
        { username: '李四', points: 2350, recognitions: 142, activities: 10 },
        { username: '王五', points: 2180, recognitions: 138, activities: 11 },
        { username: '赵六', points: 1980, recognitions: 125, activities: 9 },
        { username: '钱七', points: 1850, recognitions: 118, activities: 8 }
      ],
      activityStats: [
        { name: '校园垃圾分类宣传活动', type: '讲座', participants: 200, satisfaction: 4.8, date: '2024-01-20' },
        { name: '环保手工制作工作坊', type: '实践', participants: 50, satisfaction: 4.9, date: '2024-01-22' },
        { name: '社区垃圾分类志愿服务', type: '志愿', participants: 30, satisfaction: 4.7, date: '2024-01-25' }
      ],
      popularGoods: [
        { name: '环保购物袋', points: 150, exchanges: 89 },
        { name: '便携水杯', points: 300, exchanges: 67 },
        { name: '环保笔记本', points: 200, exchanges: 56 },
        { name: '多肉植物', points: 400, exchanges: 45 },
        { name: '文具套装', points: 500, exchanges: 34 }
      ]
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.initCharts()
    })
  },
  methods: {
    goBack() {
      this.$router.push('/')
    },
    
    initCharts() {
      // 这里使用 ECharts 初始化图表
      // 由于项目未安装 echarts，这里仅做示例
      console.log('初始化图表...')
      
      // 实际使用时需要安装 echarts: npm install echarts --save
      // 然后导入并使用
      // import * as echarts from 'echarts'
      
      this.initPieChart()
      this.initLineChart()
      this.initBarChart()
      this.initUserGrowthChart()
      this.initActivityPieChart()
      this.initActivityLineChart()
      this.initPointsPieChart()
      this.initPointsLineChart()
    },

    initPieChart() {
      // 垃圾分类类型分布饼图
      // 实际代码示例:
      /*
      const chart = echarts.init(this.$refs.pieChart)
      chart.setOption({
        tooltip: { trigger: 'item' },
        series: [{
          type: 'pie',
          radius: '50%',
          data: [
            { value: 1048, name: '可回收物' },
            { value: 735, name: '厨余垃圾' },
            { value: 580, name: '有害垃圾' },
            { value: 484, name: '其他垃圾' }
          ]
        }]
      })
      */
    },

    initLineChart() {
      // 月度识别趋势折线图
    },

    initBarChart() {
      // 垃圾分类正确率对比柱状图
    },

    initUserGrowthChart() {
      // 用户增长趋势图
    },

    initActivityPieChart() {
      // 活动类型分布饼图
    },

    initActivityLineChart() {
      // 活动参与人数趋势图
    },

    initPointsPieChart() {
      // 积分获取方式分布饼图
    },

    initPointsLineChart() {
      // 积分兑换趋势图
    }
  }
}
</script>

<style scoped>
.container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

.data-overview {
  margin-bottom: 30px;
}

.data-card {
  display: flex;
  align-items: center;
  padding: 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s;
}

.data-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.data-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30px;
  margin-right: 15px;
  color: white;
}

.data-info {
  flex: 1;
}

.data-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 5px;
}

.data-value {
  font-size: 28px;
  font-weight: bold;
  color: #333;
  margin-bottom: 5px;
}

.data-trend {
  font-size: 12px;
}

.chart-card {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.chart-card h4 {
  margin: 0 0 20px;
  color: #333;
  font-size: 16px;
}

.chart {
  height: 300px;
  width: 100%;
}

.activity-stats, .points-stats {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.activity-stats h4, .points-stats h4 {
  margin: 0 0 15px;
  color: #333;
}
</style>
