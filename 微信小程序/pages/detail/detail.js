// pages/detail/detail.js
const app = getApp()

Page({
  data: {
    post: null,
    comments: [],
    commentText: '',
    loading: true, // 加载状态
    submittingComment: false, // 提交评论状态
    maxCommentLength: 200, // 评论最大长度
    errorMsg: '' // 错误信息
  },

  onLoad(options) {
    try {
      if (!options || options.id === undefined) {
        console.error('缺少帖子ID参数')
        this.handleError('参数错误')
        return
      }
      
      // 安全地转换postId
      const postId = this.safeParseInt(options.id)
      if (isNaN(postId) || postId <= 0) {
        console.error('无效的帖子ID:', options.id)
        this.handleError('无效的帖子ID')
        return
      }
      
      this.loadPostDetail(postId)
    } catch (error) {
      console.error('页面加载失败:', error)
      this.handleError('页面加载失败')
    }
  },

  // 安全地解析整数
  safeParseInt(value) {
    if (typeof value === 'number') return value
    if (typeof value === 'string') return parseInt(value, 10)
    return NaN
  },

  // 处理错误
  handleError(message) {
    this.setData({
      loading: false,
      errorMsg: message
    })
    
    wx.showToast({
      title: message,
      icon: 'none',
      duration: 2000
    })
    
    // 延迟返回
    setTimeout(() => {
      wx.navigateBack({
        delta: 1,
        fail: (err) => {
          console.error('返回上一页失败:', err)
          wx.switchTab({ url: '/pages/index/index' })
        }
      })
    }, 2000)
  },

  // 加载帖子详情
  loadPostDetail(postId) {
    try {
      this.setData({ loading: true })
      
      // 获取帖子列表
      const posts = app.getPosts()
      
      // 确保posts是数组
      if (!Array.isArray(posts)) {
        console.error('获取帖子列表格式错误')
        this.handleError('数据加载失败')
        return
      }
      
      const post = posts.find(p => p && p.id === postId)
      
      if (!post) {
        console.error('帖子不存在:', postId)
        this.handleError('帖子不存在')
        return
      }

      // 确保必要字段存在
      const safePost = {
        ...post,
        likes: post.likes || 0,
        comments: post.comments || 0,
        images: Array.isArray(post.images) ? post.images : [],
        author: post.author || '匿名用户',
        avatar: post.avatar || '/images/avatar/default.png',
        title: post.title || '未命名帖子'
      }

      // 尝试从真实数据加载评论，如果没有则生成示例评论
      let comments = []
      try {
        // 尝试获取实际的评论数据
        const actualComments = app.getCommentsForPost(postId)
        if (Array.isArray(actualComments) && actualComments.length > 0) {
          comments = actualComments
        } else {
          // 生成示例评论
          comments = this.generateSampleComments()
        }
      } catch (e) {
        console.warn('获取实际评论失败，使用示例数据:', e)
        comments = this.generateSampleComments()
      }

      this.setData({
        post: safePost,
        comments: Array.isArray(comments) ? comments : [],
        loading: false,
        errorMsg: ''
      })
    } catch (error) {
      console.error('加载帖子详情失败:', error)
      this.handleError('加载失败')
    }
  },

  // 生成示例评论数据
  generateSampleComments() {
    try {
      return [
        {
          id: Date.now() + 1,
          author: '热心网友',
          avatar: '/images/avatar/default.png',
          content: '看起来很不错！学到了新知识！',
          timestamp: new Date().getTime() - 1800000 // 30分钟前
        },
        {
          id: Date.now() + 2,
          author: '美食爱好者',
          avatar: '/images/avatar/default.png',
          content: '这个做法太棒了，明天就试试！',
          timestamp: new Date().getTime() - 3600000 // 1小时前
        }
      ]
    } catch (error) {
      console.error('生成示例评论失败:', error)
      return []
    }
  },

  // 格式化时间显示
  formatTime(timestamp) {
    try {
      if (!timestamp || typeof timestamp !== 'number') {
        return ''
      }
      
      const now = new Date().getTime()
      const diff = now - timestamp
      const minute = 60 * 1000
      const hour = 60 * minute
      const day = 24 * hour

      if (diff < minute) {
        return '刚刚'
      } else if (diff < hour) {
        return Math.floor(diff / minute) + '分钟前'
      } else if (diff < day) {
        return Math.floor(diff / hour) + '小时前'
      } else {
        const date = new Date(timestamp)
        return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`
      }
    } catch (error) {
      console.error('时间格式化失败:', error)
      return ''
    }
  },

  // 点赞功能
  onLikeTap() {
    try {
      const { post } = this.data
      
      if (!post || !post.id) {
        console.error('点赞失败：帖子信息错误')
        app.showError('操作失败')
        return
      }

      const liked = !post.liked
      const likes = liked ? (post.likes || 0) + 1 : Math.max(0, (post.likes || 0) - 1)
      
      // 更新本地数据
      try {
        app.likePost(post.id)
      } catch (e) {
        console.error('调用likePost失败:', e)
        // 即使失败也更新UI，但显示警告
        wx.showToast({
          title: '网络延迟，请稍后刷新',
          icon: 'none'
        })
      }
      
      this.setData({
        post: { ...post, liked, likes }
      })
      
      wx.showToast({
        title: liked ? '点赞成功' : '取消点赞',
        icon: 'none',
        duration: 1000
      })
    } catch (error) {
      console.error('点赞操作失败:', error)
      app.showError('操作失败')
    }
  },

  // 评论功能（聚焦输入框）
  onCommentTap() {
    try {
      // 自动聚焦到评论输入框
      // 注意：微信小程序中不能直接聚焦，这里显示提示
      wx.showToast({
        title: '请在下方输入评论',
        icon: 'none'
      })
    } catch (error) {
      console.error('评论点击操作失败:', error)
    }
  },

  // 分享功能
  onShareTap() {
    try {
      const { post } = this.data
      
      if (!post || !post.title) {
        app.showError('分享信息错误')
        return
      }
    
      wx.showActionSheet({
        itemList: ['分享给好友', '分享到朋友圈', '复制链接'],
        success: (res) => {
          try {
            const tapIndex = res.tapIndex
            switch (tapIndex) {
              case 0:
                wx.showToast({ title: '已分享给好友', icon: 'success' })
                break
              case 1:
                wx.showToast({ title: '已分享到朋友圈', icon: 'success' })
                break
              case 2:
                wx.setClipboardData({
                  data: `我正在看「${post.title}」`,
                  success: () => {
                    wx.showToast({ title: '链接已复制', icon: 'success' })
                  },
                  fail: (err) => {
                    console.error('复制失败:', err)
                    wx.showToast({ title: '复制失败', icon: 'none' })
                  }
                })
                break
            }
          } catch (e) {
            console.error('处理分享操作失败:', e)
            app.showError('分享失败')
          }
        },
        fail: (err) => {
          // 用户取消操作不需要提示
          if (!err.errMsg || !err.errMsg.includes('cancel')) {
            console.error('显示分享菜单失败:', err)
          }
        }
      })
    } catch (error) {
      console.error('分享操作失败:', error)
      app.showError('操作失败')
    }
  },

  // 图片预览
  previewImage(e) {
    try {
      if (!e || !e.currentTarget || !e.currentTarget.dataset) {
        console.error('预览图片参数错误')
        app.showError('操作失败')
        return
      }
      
      const images = e.currentTarget.dataset.images
      const current = e.currentTarget.dataset.current
      
      if (!Array.isArray(images) || images.length === 0) {
        console.error('没有可预览的图片')
        return
      }
      
      if (!current || !images.includes(current)) {
        console.error('无效的当前图片')
        return
      }
      
      wx.previewImage({
        urls: images,
        current: current,
        fail: (err) => {
          console.error('预览图片失败:', err)
          app.showError('预览失败')
        }
      })
    } catch (error) {
      console.error('图片预览操作失败:', error)
      app.showError('操作失败')
    }
  },

  // 评论输入
  onCommentInput(e) {
    try {
      if (!e || !e.detail) {
        console.error('评论输入参数错误')
        return
      }
      
      let content = e.detail.value || ''
      
      // 限制评论长度
      if (content.length > this.data.maxCommentLength) {
        content = content.substring(0, this.data.maxCommentLength)
        app.showError(`评论不能超过${this.data.maxCommentLength}个字符`)
      }
      
      this.setData({
        commentText: content
      })
    } catch (error) {
      console.error('评论输入处理失败:', error)
    }
  },

  // 表单验证
  validateComment() {
    const { commentText } = this.data
    
    if (!commentText || commentText.trim().length === 0) {
      app.showError('请输入评论内容')
      return false
    }
    
    if (commentText.trim().length > this.data.maxCommentLength) {
      app.showError(`评论不能超过${this.data.maxCommentLength}个字符`)
      return false
    }
    
    return true
  },

  // 提交评论
  onSubmitComment() {
    try {
      const { post, comments } = this.data
      
      // 防止重复提交
      if (this.data.submittingComment) {
        return
      }
      
      // 检查帖子是否存在
      if (!post || !post.id) {
        app.showError('帖子信息错误')
        return
      }
      
      // 验证评论内容
      if (!this.validateComment()) {
        return
      }

      const { commentText } = this.data
      
      // 显示加载中
      this.setData({ submittingComment: true })
      wx.showLoading({
        title: '提交中...',
      })

      // 模拟评论提交过程
      setTimeout(() => {
        try {
          const userInfo = app.globalData.userInfo
          const newComment = {
            id: Date.now(),
            author: userInfo ? userInfo.nickName || '当前用户' : '匿名用户',
            avatar: userInfo && userInfo.avatarUrl ? userInfo.avatarUrl : '/images/avatar/default.png',
            content: commentText.trim(),
            timestamp: new Date().getTime()
          }

          const updatedComments = [newComment, ...(Array.isArray(comments) ? comments : [])]
          
          // 更新评论数量
          const updatedPost = { 
            ...post, 
            comments: (post.comments || 0) + 1 
          }
          
          // 添加评论到存储
          try {
            app.addComment(post.id, newComment)
          } catch (e) {
            console.error('调用addComment失败:', e)
            // 即使失败也继续更新UI
          }

          this.setData({
            comments: updatedComments,
            post: updatedPost,
            commentText: '',
            submittingComment: false
          })

          wx.hideLoading()
          wx.showToast({
            title: '评论成功',
            icon: 'success'
          })
        } catch (error) {
          console.error('提交评论失败:', error)
          wx.hideLoading()
          app.showError('评论失败，请稍后重试')
          this.setData({ submittingComment: false })
        }
      }, 1000)
    } catch (error) {
      console.error('评论操作失败:', error)
      wx.hideLoading()
      app.showError('操作失败')
      this.setData({ submittingComment: false })
    }
  },

  // 分享到朋友圈
  onShareAppMessage() {
    try {
      const { post } = this.data
      
      if (!post || !post.id || !post.title) {
        return {
          title: '发现一个好应用',
          path: '/pages/index/index'
        }
      }
      
      return {
        title: post.title,
        path: `/pages/detail/detail?id=${post.id}`,
        imageUrl: post.images && Array.isArray(post.images) && post.images.length > 0 ? post.images[0] : ''
      }
    } catch (error) {
      console.error('分享配置失败:', error)
      // 返回默认分享配置
      return {
        title: '发现一个好应用',
        path: '/pages/index/index'
      }
    }
  },

  // 返回上一页
  onBackPress() {
    wx.navigateBack({
      delta: 1,
      fail: (err) => {
        console.error('返回失败:', err)
        wx.switchTab({ url: '/pages/index/index' })
      }
    })
  }
})
