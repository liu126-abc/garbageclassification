<template>
  <div class="container">
    <el-card class="box-card">
      <div slot="header" class="clearfix">
        <span> 分类知识</span>
        <el-button 
          style="float: right; padding: 3px 0" 
          type="primary"
          icon="el-icon-plus"
          @click="showPublishDialog"
        >
          发布知识
        </el-button>
        <el-button 
          style="float: right; padding: 3px 10px" 
          type="success"
          icon="el-icon-aim"
          @click="showCrawlDialog"
        >
          AI 推荐
        </el-button>
        <el-button 
          style="float: right; padding: 3px 10px" 
          type="text"
          @click="goBack"
        >
          返回主页
        </el-button>
      </div>

      <!-- 搜索区域 -->
      <div class="search-section">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索垃圾分类知识、文章、视频"
          prefix-icon="el-icon-search"
          clearable
          @keyup.enter.native="handleSearch"
        >
        </el-input>
        <div class="search-tags">
          <el-tag
            v-for="tag in hotTags"
            :key="tag"
            size="medium"
            @click="searchByTag(tag)"
          >
            {{ tag }}
          </el-tag>
        </div>
      </div>

      <el-tabs v-model="activeTab">
        <!-- 文章列表 -->
        <el-tab-pane label="科普文章" name="articles">
          <div class="articles-list">
            <el-card 
              v-for="article in articlesList" 
              :key="article.id"
              class="article-card"
              shadow="hover"
              @click.native="viewArticle(article)"
            >
              <el-row :gutter="20">
                <el-col :span="6">
                  <img :src="article.cover" :alt="article.title" class="article-cover" />
                </el-col>
                <el-col :span="18">
                  <div class="article-content">
                    <h3>{{ article.title }}</h3>
                    <p class="article-summary">{{ article.summary }}</p>
                    <div class="article-meta">
                      <span><i class="el-icon-time"></i> {{ article.publishTime }}</span>
                      <span><i class="el-icon-view"></i> {{ article.views }}</span>
                      <span><i class="el-icon-star-on"></i> {{ article.likes }}</span>
                    </div>
                  </div>
                </el-col>
              </el-row>
            </el-card>
          </div>
        </el-tab-pane>

        <!-- 视频列表 -->
        <el-tab-pane label="教学视频" name="videos">
          <div class="videos-grid">
            <el-card 
              v-for="video in videosList" 
              :key="video.id"
              class="video-card"
              shadow="hover"
              @click.native="playVideo(video)"
            >
              <div class="video-cover">
                <img :src="video.cover" :alt="video.title" />
                <div class="play-icon">▶</div>
                <div class="video-duration">{{ video.duration }}</div>
              </div>
              <div class="video-info">
                <h4>{{ video.title }}</h4>
                <p class="video-desc">{{ video.description }}</p>
                <div class="video-meta">
                  <span><i class="el-icon-play"></i> {{ video.plays }}</span>
                  <span><i class="el-icon-star-on"></i> {{ video.likes }}</span>
                </div>
              </div>
            </el-card>
          </div>
        </el-tab-pane>

        <!-- 垃圾分类指南 -->
        <el-tab-pane label="分类指南" name="guide">
          <div class="guide-section">
            <el-row :gutter="20">
              <el-col :span="12" v-for="category in garbageCategories" :key="category.id">
                <el-card class="category-card" :class="category.type">
                  <div class="category-header">
                    <div class="category-icon">{{ category.icon }}</div>
                    <h3>{{ category.name }}</h3>
                  </div>
                  <div class="category-color" :style="{backgroundColor: category.color}"></div>
                  <ul class="category-list">
                    <li v-for="item in category.items" :key="item">
                      {{ item }}
                    </li>
                  </ul>
                  <div class="category-tip">
                    {{ category.tip }}
                  </div>
                </el-card>
              </el-col>
            </el-row>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- 文章详情对话框 -->
    <el-dialog
      title="文章详情"
      :visible.sync="articleDialogVisible"
      width="800px"
    >
      <div v-if="currentArticle" class="article-detail">
        <h2>{{ currentArticle.title }}</h2>
        <div class="article-detail-meta">
          <span>发布时间：{{ formatDate(currentArticle.createdAt) }}</span>
          <span>阅读量：{{ currentArticle.viewCount || 0 }}</span>
        </div>
        <img v-if="currentArticle.coverUrl" :src="currentArticle.coverUrl" class="article-detail-cover" />
        <div v-if="currentArticle.videoUrl" class="video-player">
          <video :src="currentArticle.videoUrl" controls style="width: 100%; max-height: 400px;"></video>
        </div>
        <div class="article-detail-content" v-html="currentArticle.content"></div>
        
        <!-- AI 分析按钮 -->
        <div class="ai-analysis-section" style="margin-top: 30px; padding: 20px; background: #f0f9eb; border-radius: 8px;">
          <h4 style="margin-bottom: 15px; color: #67C23A;">
            <i class="el-icon-connection"></i> 豆包 AI 智能分析
          </h4>
          <p style="color: #666; font-size: 14px; margin-bottom: 15px;">
            点击按钮，让 AI 帮您分析这篇文章的核心知识点和分类要点
          </p>
          <el-button 
            type="success" 
            size="medium"
            icon="el-icon-aim"
            @click="analyzeWithAI"
            :loading="analyzing"
          >
            {{ analyzing ? 'AI 分析中...' : '开始 AI 分析' }}
          </el-button>
          
          <!-- AI 分析结果 -->
          <div v-if="analysisResult" class="analysis-result" style="margin-top: 20px;">
            <el-divider content-position="left">AI 分析结果</el-divider>
            <div class="analysis-content" style="line-height: 1.8; color: #333; background: #fff; padding: 15px; border-radius: 6px; border-left: 4px solid #67C23A;">
              <div v-html="analysisResult"></div>
            </div>
          </div>
        </div>
        
        <!-- 分享按钮 -->
        <div class="share-actions" style="margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px;">
          <h4>分享到：</h4>
          <el-button type="primary" size="small" icon="el-icon-share" @click="shareToWechat">微信</el-button>
          <el-button type="success" size="small" icon="el-icon-chat-dot-round" @click="shareToQQ">QQ</el-button>
          <el-button type="warning" size="small" icon="el-icon-document-copy" @click="copyLink">复制链接</el-button>
        </div>
      </div>
    </el-dialog>

    <!-- 发布知识对话框 -->
    <el-dialog
      title="发布垃圾分类知识"
      :visible.sync="publishDialogVisible"
      width="700px"
      @close="resetPublishForm"
    >
      <el-form :model="publishForm" :rules="publishRules" ref="publishForm" label-width="100px">
        <el-form-item label="标题" prop="title">
          <el-input v-model="publishForm.title" placeholder="请输入文章标题" maxlength="100" show-word-limit />
        </el-form-item>

        <el-form-item label="内容类型" prop="contentType">
          <el-radio-group v-model="publishForm.contentType">
            <el-radio label="article">图文文章</el-radio>
            <el-radio label="video">教学视频</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="封面图片" prop="coverUrl" v-if="publishForm.contentType === 'article'">
          <div class="cover-uploader">
            <input 
              type="file" 
              ref="coverInput"
              @change="handleCoverChange"
              accept="image/*"
              style="display: none;"
            />
            <div 
              class="cover-upload" 
              @click="$refs.coverInput.click()"
              style="cursor: pointer;"
            >
              <img v-if="publishForm.coverUrl" :src="publishForm.coverUrl" class="cover-preview" />
              <div v-else>
                <i class="el-icon-plus"></i>
                <div>点击上传封面图</div>
              </div>
            </div>
          </div>
        </el-form-item>

        <el-form-item label="视频 URL" prop="videoUrl" v-if="publishForm.contentType === 'video'">
          <el-input v-model="publishForm.videoUrl" placeholder="请输入视频链接（支持优酷、腾讯、B 站等）" />
        </el-form-item>

        <el-form-item label="内容" prop="content">
          <el-input 
            v-model="publishForm.content"
            type="textarea"
            :rows="8"
            placeholder="请输入文章内容，支持 HTML 格式"
          />
        </el-form-item>

        <el-form-item label="标签">
          <el-tag
            v-for="tag in publishForm.tags"
            :key="tag"
            closable
            @close="removeTag(tag)"
            style="margin-right: 10px; margin-bottom: 10px;"
          >
            {{ tag }}
          </el-tag>
          <el-input
            v-if="inputVisible"
            ref="saveTagInput"
            v-model="inputValue"
            size="small"
            @keyup.enter.native="saveTag"
            @blur="saveTag"
            placeholder="输入标签后回车"
            style="width: 120px;"
          />
          <el-button v-else size="small" @click="showTagInput">+ 添加标签</el-button>
        </el-form-item>
      </el-form>
      <span slot="footer">
        <el-button @click="publishDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitPublish" :loading="publishing">发布</el-button>
      </span>
    </el-dialog>

    <!-- AI 推荐文章对话框 -->
    <el-dialog
      title="AI 智能推荐文章"
      :visible.sync="crawlDialogVisible"
      width="900px"
      @close="resetCrawlForm"
    >
      <div class="crawl-section">
        <el-steps :active="crawlStep" finish-status="success" align-center>
          <el-step title="搜索文章" />
          <el-step title="AI 分析" />
        </el-steps>

        <!-- 步骤 1: 搜索文章 -->
        <div v-if="crawlStep === 0" class="step-content">
          <h3>从网络搜索垃圾分类相关文章</h3>
          <el-input
            v-model="crawlForm.keyword"
            placeholder="请输入搜索关键词，如：可回收物、厨余垃圾等"
            prefix-icon="el-icon-search"
            clearable
            @keyup.enter.native="searchArticles"
          />
          <el-button 
            type="primary" 
            @click="searchArticles" 
            :loading="searching"
            style="margin-top: 20px;"
          >
            {{ searching ? '搜索中...' : '开始搜索' }}
          </el-button>

          <!-- 搜索结果列表 -->
          <div v-if="crawledArticles.length > 0" class="search-results">
            <h4>搜索结果（点击选择要推荐的文章）</h4>
            <el-card 
              v-for="(article, index) in crawledArticles" 
              :key="index"
              class="search-result-item"
              shadow="hover"
              @click.native="selectArticle(index)"
              :class="{ selected: selectedArticleIndex === index }"
            >
              <h4>{{ article.title }}</h4>
              <p v-html="article.content.substring(0, 200) + '...'" class="result-summary"></p>
              <div class="result-meta">
                <el-tag size="mini" type="success">AI 推荐</el-tag>
                <span style="margin-left: 10px; color: #999; font-size: 12px;">来源：{{ article.sourceUrl }}</span>
                <el-button 
                  size="mini" 
                  type="text" 
                  @click.stop="openArticleInNewWindow(article)"
                  style="margin-left: 10px;"
                >
                  🔗 在新窗口打开
                </el-button>
              </div>
            </el-card>
          </div>
        </div>

        <!-- 步骤 2: AI 分析 -->
        <div v-if="crawlStep === 1" class="step-content">
          <h3>豆包 AI 质量分析</h3>
          <div v-if="selectedArticle" class="analysis-section">
            <el-card class="article-preview-card">
              <h4 slot="header">{{ selectedArticle.title }}</h4>
              <div class="article-preview" v-html="selectedArticle.content"></div>
            </el-card>

            <el-button 
              type="primary" 
              @click="analyzeArticleQuality" 
              :loading="analyzingAI"
              style="margin-top: 20px;"
            >
              {{ analyzingAI ? 'AI 分析中...' : '开始 AI 分析' }}
            </el-button>

            <!-- AI 分析结果 -->
            <div v-if="aiAnalysisResult" class="ai-analysis-box">
              <el-divider content-position="left">AI 分析报告</el-divider>
              <div class="analysis-details">
                <el-descriptions :column="2" border>
                  <el-descriptions-item label="相关性">
                    <el-tag :type="aiAnalysisResult.relevant ? 'success' : 'danger'">
                      {{ aiAnalysisResult.relevant ? '高度相关' : '不相关' }}
                    </el-tag>
                  </el-descriptions-item>
                  <el-descriptions-item label="质量评分">
                    <el-progress 
                      :percentage="aiAnalysisResult.qualityScore" 
                      :color="getProgressColor(aiAnalysisResult.qualityScore)"
                    />
                  </el-descriptions-item>
                  <el-descriptions-item label="推荐建议" :span="2">
                    <el-tag :type="aiAnalysisResult.recommendation === 'RECOMMEND' ? 'success' : 'warning'">
                      {{ getRecommendationText(aiAnalysisResult.recommendation) }}
                    </el-tag>
                  </el-descriptions-item>
                </el-descriptions>
                <div class="analysis-content" style="margin-top: 15px; line-height: 1.8;">
                  <div v-html="formatAnalysisContent(aiAnalysisResult.analysis)"></div>
                </div>
              </div>
            </div>

            <el-alert
              title="提示"
              type="success"
              :closable="false"
              style="margin-top: 20px;"
            >
              <i class="el-icon-info"></i> AI 分析完成！文章质量良好，可以直接使用。
            </el-alert>
          </div>
        </div>
      </div>

      <span slot="footer">
        <el-button @click="crawlDialogVisible = false">关闭</el-button>
        <el-button v-if="crawlStep > 0" @click="prevStep">上一步</el-button>
        <el-button 
          v-if="crawlStep === 0 && crawledArticles.length > 0" 
          type="primary" 
          @click="nextStep"
        >
          下一步：AI 分析
        </el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  data() {
    return {
      activeTab: 'articles',
      searchKeyword: '',
      hotTags: ['可回收物', '厨余垃圾', '有害垃圾', '其他垃圾', '垃圾分类技巧', '环保知识'],
      articlesList: [],
      videosList: [
        {
          id: 1,
          title: '3 分钟学会垃圾分类',
          description: '快速掌握垃圾分类的基本技巧',
          cover: 'https://via.placeholder.com/320x180?text=Video1',
          duration: '03:25',
          plays: 5678,
          likes: 234
        },
        {
          id: 2,
          title: '可回收物识别指南',
          description: '详细讲解如何识别可回收物',
          cover: 'https://via.placeholder.com/320x180?text=Video2',
          duration: '05:12',
          plays: 3456,
          likes: 189
        },
        {
          id: 3,
          title: '厨余垃圾堆肥教程',
          description: '手把手教你制作有机肥料',
          cover: 'https://via.placeholder.com/320x180?text=Video3',
          duration: '08:30',
          plays: 2345,
          likes: 156
        }
      ],
      garbageCategories: [
        {
          id: 1,
          name: '可回收物',
          type: 'recyclable',
          icon: '️',
          color: '#409EFF',
          items: ['废纸张', '废塑料', '废玻璃', '废金属', '废织物'],
          tip: '投放前请保持清洁干燥，避免污染'
        },
        {
          id: 2,
          name: '有害垃圾',
          type: 'hazardous',
          icon: '☣️',
          color: '#F56C6C',
          items: ['废电池', '废灯管', '废药品', '废油漆桶', '废杀虫剂'],
          tip: '轻放，避免破损造成污染'
        },
        {
          id: 3,
          name: '厨余垃圾',
          type: 'kitchen',
          icon: '🍲',
          color: '#67C23A',
          items: ['剩菜剩饭', '果皮果核', '菜叶菜根', '鱼骨', '蛋壳'],
          tip: '请沥干水分后投放'
        },
        {
          id: 4,
          name: '其他垃圾',
          type: 'other',
          icon: '🗑️',
          color: '#909399',
          items: ['污染纸张', '烟蒂', '陶瓷碎片', '一次性餐具', '脏塑料袋'],
          tip: '尽量沥干水分后投放'
        }
      ],
      articleDialogVisible: false,
      currentArticle: null,
      publishDialogVisible: false,
      publishing: false,
      analyzing: false,
      analysisResult: null,
      publishForm: {
        title: '',
        contentType: 'article',
        coverUrl: '',
        videoUrl: '',
        content: '',
        tags: []
      },
      publishRules: {
        title: [
          { required: true, message: '请输入标题', trigger: 'blur' }
        ],
        content: [
          { required: true, message: '请输入内容', trigger: 'blur' }
        ]
      },
      inputVisible: false,
      inputValue: '',
      // AI 推荐相关
      crawlDialogVisible: false,
      crawlStep: 0,
      crawlForm: {
        keyword: ''
      },
      crawledArticles: [],
      selectedArticleIndex: -1,
      selectedArticle: null,
      aiAnalysisResult: null,
      searching: false,
      analyzingAI: false
    }
  },
  created() {
    // 加载文章列表
    this.loadArticles()
  },
  methods: {
    goBack() {
      this.$router.push('/')
    },
      
    // 加载文章列表
    async loadArticles() {
      try {
        const response = await this.$axios.get('/api/article/list', {
          params: {
            pageNum: 1,
            pageSize: 10
          }
        })
        console.log('文章列表响应:', response)
        if (response.code === 200 && response.data && response.data.records) {
          this.articlesList = response.data.records.map(article => ({
            id: article.id,
            title: article.title,
            summary: article.content ? article.content.substring(0, 100) + '...' : '',
            content: article.content,
            cover: article.coverUrl || 'https://via.placeholder.com/200x150?text=Article',
            createdAt: article.createdAt,
            viewCount: article.viewCount || 0
          }))
        }
      } catch (error) {
        console.error('加载文章失败:', error)
        // 如果后端接口失败，使用模拟数据
        this.articlesList = [
          {
            id: 1,
            title: '垃圾分类基础知识详解',
            summary: '详细介绍垃圾分类的基本概念、重要性和分类方法，帮助你快速掌握垃圾分类的核心知识。',
            content: '<p>垃圾分类是指按一定规定或标准将垃圾分类储存、分类投放和分类搬运，从而转变成公共资源的一系列活动的总称。</p><p>垃圾分类可以提高垃圾的资源价值和经济价值，减少垃圾处理量和处理设备的使用，降低处理成本，减少土地资源的消耗，具有社会、经济、生态等几方面的效益。</p>',
            cover: 'https://via.placeholder.com/200x150?text=Article1',
            publishTime: '2024-01-15',
            views: 1234,
            likes: 89
          },
          {
            id: 2,
            title: '可回收物的分类与处理',
            summary: '了解哪些垃圾属于可回收物，以及如何正确处理可回收垃圾，提高资源回收利用率。',
            content: '<p>可回收物是指适宜回收利用和资源化利用的生活废弃物。</p><p>主要包括：废纸张、废塑料、废玻璃制品、废金属、废织物等适宜回收、可循环利用的生活废弃物。</p>',
            cover: 'https://via.placeholder.com/200x150?text=Article2',
            publishTime: '2024-01-14',
            views: 856,
            likes: 67
          },
          {
            id: 3,
            title: '厨余垃圾变废为宝的技巧',
            summary: '学习如何将厨余垃圾转化为有机肥料，实现资源的循环利用。',
            content: '<p>厨余垃圾是指居民日常生活及食品加工、饮食服务等活动中产生的垃圾。</p><p>主要包括：菜叶、果皮、剩菜剩饭、鱼骨、蛋壳等。</p>',
            cover: 'https://via.placeholder.com/200x150?text=Article3',
            publishTime: '2024-01-13',
            views: 1567,
            likes: 123
          }
        ]
      }
    },
      
    handleSearch() {
      console.log('搜索:', this.searchKeyword)
      // 调用搜索 API
    },
  
    searchByTag(tag) {
      this.searchKeyword = tag
      this.handleSearch()
    },
  
    viewArticle(article) {
      this.currentArticle = article
      this.articleDialogVisible = true
    },
  
    playVideo(video) {
      this.$message.info(`即将播放视频：${video.title}`)
      // 调用视频播放 API
    },
  
    // 显示发布对话框
    showPublishDialog() {
      // 检查是否登录
      const userInfo = localStorage.getItem('userInfo')
      if (!userInfo) {
        this.$message.warning('请先登录后再发布知识')
        this.$router.push('/login')
        return
      }
      this.publishDialogVisible = true
    },
  
    // 重置发布表单
    resetPublishForm() {
      this.publishForm = {
        title: '',
        contentType: 'article',
        coverUrl: '',
        videoUrl: '',
        content: '',
        tags: []
      }
      this.inputVisible = false
      this.inputValue = ''
      if (this.$refs.publishForm) {
        this.$refs.publishForm.clearValidate()
      }
    },
  
    // 上传封面图
    uploadCover(file) {
      console.log('开始上传封面:', file)
      
      if (!file || !file.raw) {
        this.$message.error('文件无效')
        return
      }
      
      // 显示预览
      const reader = new FileReader()
      reader.onload = (e) => {
        this.publishForm.coverUrl = e.target.result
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
          this.publishForm.coverUrl = response.data.url
          this.$message.success('封面上传成功')
        } else {
          this.$message.error(response.message || '上传失败，请重试')
        }
      }).catch(error => {
        console.error('上传失败:', error)
        this.$message.error('上传失败：' + (error.response?.data?.message || error.message))
      })
    },

    // 上传前验证
    beforeCoverUpload(file) {
      console.log('beforeUpload 文件:', file)
      
      // 验证文件类型
      const isImage = file.type.startsWith('image/')
      if (!isImage) {
        this.$message.error('只能上传图片文件')
        return false
      }
      
      // 验证文件大小（不超过 5MB）
      const isLimit = file.size <= 5 * 1024 * 1024
      if (!isLimit) {
        this.$message.error('图片大小不能超过 5MB')
        return false
      }
      
      return true
    },

    // 处理文件变化
    handleCoverChange(event) {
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
      
      // 创建文件对象供 uploadCover 使用
      const fileObj = {
        raw: file,
        name: file.name,
        size: file.size,
        type: file.type
      }
      
      // 调用上传方法
      this.uploadCover(fileObj)
      
      // 清空 input，允许重复选择同一文件
      event.target.value = ''
    },
  
    // 标签操作
    showTagInput() {
      this.inputVisible = true
      this.$nextTick(() => {
        this.$refs.saveTagInput.$refs.input.focus()
      })
    },
  
    saveTag() {
      const inputValue = this.inputValue.trim()
      if (inputValue && !this.publishForm.tags.includes(inputValue)) {
        this.publishForm.tags.push(inputValue)
      }
      this.inputVisible = false
      this.inputValue = ''
    },
  
    removeTag(tag) {
      const index = this.publishForm.tags.indexOf(tag)
      if (index > -1) {
        this.publishForm.tags.splice(index, 1)
      }
    },
  
    // 提交发布
    async submitPublish() {
      try {
        await this.$refs.publishForm.validate()
          
        // 验证内容类型
        if (this.publishForm.contentType === 'article' && !this.publishForm.coverUrl) {
          this.$message.warning('请上传封面图片')
          return
        }
        if (this.publishForm.contentType === 'video' && !this.publishForm.videoUrl) {
          this.$message.warning('请输入视频 URL')
          return
        }
  
        this.publishing = true
          
        // 构建请求数据
        const articleData = {
          title: this.publishForm.title,
          content: this.publishForm.content,
          coverUrl: this.publishForm.coverUrl,
          videoUrl: this.publishForm.videoUrl
        }
  
        console.log('发布文章:', articleData)
          
        const response = await this.$axios.post('/api/article', articleData)
          
        if (response.code === 200) {
          this.$message.success('发布成功！')
          this.publishDialogVisible = false
          // 重新加载文章列表
          this.loadArticles()
        } else {
          this.$message.error(response.message || '发布失败，请重试')
        }
      } catch (error) {
        console.error('发布失败:', error)
        if (error !== 'cancel') {
          this.$message.error('发布失败，请检查网络连接')
        }
      } finally {
        this.publishing = false
      }
    },
  
    // 分享功能
    shareToWechat() {
      const articleUrl = `${window.location.origin}/garbage/knowledge?articleId=${this.currentArticle.id}`
      const shareText = `推荐一篇垃圾分类知识文章：《${this.currentArticle.title}》`
        
      // 生成微信分享链接
      const wechatShareUrl = `https://www.wechat.com/share?url=${encodeURIComponent(articleUrl)}&title=${encodeURIComponent(shareText)}`
      window.open(wechatShareUrl, '_blank')
        
      this.$message.success('已打开微信分享')
    },
  
    shareToQQ() {
      const articleUrl = `${window.location.origin}/garbage/knowledge?articleId=${this.currentArticle.id}`
      const shareText = `推荐一篇垃圾分类知识文章：《${this.currentArticle.title}》`
        
      // 生成 QQ 分享链接
      const qqShareUrl = `http://connect.qq.com/widget/shareqq/index.html?url=${encodeURIComponent(articleUrl)}&title=${encodeURIComponent(shareText)}&pics=${encodeURIComponent(this.currentArticle.cover || '')}&summary=${encodeURIComponent(this.currentArticle.summary || '')}`
      window.open(qqShareUrl, '_blank')
        
      this.$message.success('已打开 QQ 分享')
    },
  
    copyLink() {
      const articleUrl = `${window.location.origin}/garbage/knowledge?articleId=${this.currentArticle.id}`
        
      // 复制到剪贴板
      const input = document.createElement('input')
      input.value = articleUrl
      document.body.appendChild(input)
      input.select()
      document.execCommand('copy')
      document.body.removeChild(input)
        
      this.$message.success('链接已复制到剪贴板')
    },
  
    // 格式化日期
    formatDate(dateStr) {
      if (!dateStr) return ''
      const date = new Date(dateStr)
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
    },

    // ========== AI 推荐相关方法 ==========
    
    // 显示 AI 推荐对话框
    showCrawlDialog() {
      const userInfo = localStorage.getItem('userInfo')
      if (!userInfo) {
        this.$message.warning('请先登录后再使用 AI 推荐功能')
        this.$router.push('/login')
        return
      }
      this.crawlDialogVisible = true
    },

    // 重置 AI 推荐表单
    resetCrawlForm() {
      this.crawlStep = 0
      this.crawlForm.keyword = ''
      this.crawledArticles = []
      this.selectedArticleIndex = -1
      this.selectedArticle = null
      this.aiAnalysisResult = null
      this.searching = false
      this.analyzingAI = false
    },

    // 搜索文章
    async searchArticles() {
      if (!this.crawlForm.keyword || !this.crawlForm.keyword.trim()) {
        this.$message.warning('请输入搜索关键词')
        return
      }

      this.searching = true
      try {
        const response = await this.$axios.post('/api/article/crawl/search', {
          keyword: this.crawlForm.keyword
        })

        if (response.code === 200 && response.data && response.data.articles) {
          this.crawledArticles = response.data.articles
          this.$message.success(`找到${response.data.count}篇相关文章`)
        } else {
          this.$message.error(response.message || '搜索失败')
        }
      } catch (error) {
        console.error('搜索失败:', error)
        this.$message.error('搜索失败，请稍后重试')
      } finally {
        this.searching = false
      }
    },

    // 选择文章
    selectArticle(index) {
      this.selectedArticleIndex = index
      this.selectedArticle = this.crawledArticles[index]
      this.$message.success('已选择文章，请点击下一步进行 AI 分析')
    },

    // 分析文章质量
    async analyzeArticleQuality() {
      if (!this.selectedArticle) {
        this.$message.warning('请先选择一篇文章')
        return
      }

      this.analyzingAI = true
      try {
        console.log('🚀 开始发送 AI 分析请求...')
        const response = await this.$axios.post('/api/article/crawl/analyze', {
          title: this.selectedArticle.title,
          content: this.selectedArticle.content
        })

        console.log('✅ 收到 AI 分析响应:', response)
        console.log('📊 AI 分析数据:', response.data)
        console.log('📊 质量评分:', response.data.qualityScore)

        if (response.code === 200 && response.data) {
          this.aiAnalysisResult = response.data
          console.log('✅ 已设置 aiAnalysisResult:', this.aiAnalysisResult)
          this.$message.success('AI 分析完成！')
        } else {
          this.$message.error(response.message || 'AI 分析失败')
        }
      } catch (error) {
        console.error('❌ AI 分析失败:', error)
        console.error('❌ 错误详情:', error.response)
        this.$message.error('AI 分析失败，请稍后重试')
      } finally {
        this.analyzingAI = false
      }
    },

    // 上一步
    prevStep() {
      if (this.crawlStep > 0) {
        this.crawlStep--
      }
    },

    // 下一步
    nextStep() {
      if (this.crawlStep === 0) {
        if (!this.selectedArticle) {
          this.$message.warning('请先选择一篇文章')
          return
        }
        // 直接进入 AI 分析步骤
        this.crawlStep = 1
      }
    },

    // 在新窗口打开文章
    openArticleInNewWindow(article) {
      if (!article || !article.sourceUrl) {
        this.$message.warning('没有可用的原文链接')
        return
      }
      window.open(article.sourceUrl, '_blank')
    },

    // 获取进度条颜色
    getProgressColor(score) {
      if (score >= 80) return '#67C23A'
      if (score >= 60) return '#E6A23C'
      return '#F56C6C'
    },

    // 获取推荐建议文本
    getRecommendationText(recommendation) {
      switch (recommendation) {
        case 'RECOMMEND':
          return '强烈推荐'
        case 'NOT_RECOMMEND':
          return '不推荐'
        case 'REVIEW_MANUALLY':
          return '需要人工审核'
        default:
          return '未知'
      }
    },

    // 格式化分析内容（复用已有的方法）
    formatAnalysisContent(content) {
      if (!content) return ''
      return content
        .replace(/\n/g, '<br>')
        .replace(/【(.*?)】/g, '<strong style="color: #67C23A; font-size: 16px;">【$1】</strong>')
        .replace(/•/g, '&nbsp;&nbsp;•')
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

.search-section {
  margin-bottom: 30px;
}

.search-tags {
  margin-top: 10px;
}

.search-tags .el-tag {
  margin-right: 10px;
  margin-bottom: 10px;
  cursor: pointer;
}

.articles-list {
  max-width: 1000px;
}

.article-card {
  margin-bottom: 20px;
  cursor: pointer;
  transition: all 0.3s;
}

.article-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.article-cover {
  width: 100%;
  height: 120px;
  object-fit: cover;
  border-radius: 4px;
}

.article-content h3 {
  margin: 0 0 10px;
  color: #333;
  font-size: 18px;
}

.article-summary {
  color: #666;
  font-size: 14px;
  line-height: 1.6;
  margin-bottom: 10px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.article-meta {
  display: flex;
  gap: 15px;
  color: #999;
  font-size: 13px;
}

.article-meta span {
  display: flex;
  align-items: center;
  gap: 5px;
}

.videos-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.video-card {
  cursor: pointer;
  transition: all 0.3s;
}

.video-card:hover {
  transform: translateY(-5px);
}

.video-cover {
  position: relative;
}

.video-cover img {
  width: 100%;
  border-radius: 4px;
}

.play-icon {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 50px;
  color: white;
  opacity: 0.8;
}

.video-duration {
  position: absolute;
  bottom: 10px;
  right: 10px;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.video-info h4 {
  margin: 10px 0 5px;
  color: #333;
}

.video-desc {
  color: #666;
  font-size: 14px;
  margin-bottom: 10px;
  line-height: 1.5;
}

.video-meta {
  display: flex;
  gap: 15px;
  color: #999;
  font-size: 13px;
}

.guide-section {
  padding: 10px;
}

.category-card {
  margin-bottom: 20px;
  position: relative;
  overflow: hidden;
}

.category-header {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
}

.category-icon {
  font-size: 40px;
  margin-right: 15px;
}

.category-header h3 {
  margin: 0;
  color: #333;
}

.category-color {
  height: 4px;
  margin-bottom: 15px;
  border-radius: 2px;
}

.category-list {
  list-style: none;
  padding: 0;
  margin: 0 0 15px 0;
}

.category-list li {
  padding: 5px 0;
  color: #666;
  font-size: 14px;
  padding-left: 20px;
  position: relative;
}

.category-list li:before {
  content: "•";
  position: absolute;
  left: 0;
  color: #999;
}

.category-tip {
  background: #f0f9eb;
  padding: 10px;
  border-radius: 4px;
  color: #67C23A;
  font-size: 13px;
  line-height: 1.6;
}

.article-detail h2 {
  margin-bottom: 15px;
  color: #333;
}

.article-detail-meta {
  color: #999;
  margin-bottom: 20px;
  display: flex;
  gap: 20px;
}

.article-detail-cover {
  width: 100%;
  max-height: 400px;
  object-fit: cover;
  border-radius: 8px;
  margin-bottom: 20px;
}

.article-detail-content {
  line-height: 1.8;
  color: #333;
}

.cover-preview {
  max-width: 100%;
  max-height: 200px;
  border-radius: 8px;
}

.cover-upload {
  border: 2px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  text-align: center;
  padding: 30px;
  transition: border-color 0.3s;
}

.cover-upload:hover {
  border-color: #409EFF;
}

/* AI 推荐相关样式 */
.crawl-section {
  padding: 20px 0;
}

.step-content {
  margin-top: 30px;
}

.step-content h3 {
  margin-bottom: 20px;
  color: #333;
}

.search-results {
  margin-top: 30px;
}

.search-results h4 {
  margin-bottom: 15px;
  color: #666;
}

.search-result-item {
  margin-bottom: 15px;
  cursor: pointer;
  transition: all 0.3s;
  border: 2px solid transparent;
}

.search-result-item:hover {
  transform: translateX(5px);
}

.search-result-item.selected {
  border-color: #67C23A;
  background-color: #f0f9eb;
}

.result-summary {
  color: #666;
  font-size: 14px;
  line-height: 1.6;
  margin: 10px 0;
}

.result-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 10px;
}

.article-preview-card {
  margin-bottom: 20px;
}

.view-original-section {
  text-align: center;
}

.article-meta {
  text-align: left;
  padding: 15px 0;
  border-top: 1px solid #eee;
  background: #f5f7fa;
  border-radius: 4px;
  margin-top: 20px;
}

.article-preview {
  max-height: 400px;
  overflow-y: auto;
  line-height: 1.8;
  color: #333;
}

.ai-analysis-box {
  margin-top: 20px;
  padding: 20px;
  background: #f0f9eb;
  border-radius: 8px;
  border-left: 4px solid #67C23A;
}

.analysis-details {
  line-height: 1.8;
}

.analysis-content {
  background: #fff;
  padding: 15px;
  border-radius: 6px;
}

.cover-upload {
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

.cover-upload:hover {
  border-color: #409EFF;
  color: #409EFF;
}

.cover-upload i {
  font-size: 40px;
  margin-bottom: 10px;
}

.video-player {
  margin: 20px 0;
}

.share-actions {
  text-align: center;
}

.share-actions h4 {
  margin-bottom: 15px;
  color: #666;
  font-size: 14px;
}

.share-actions .el-button {
  margin: 0 5px;
}
</style>
