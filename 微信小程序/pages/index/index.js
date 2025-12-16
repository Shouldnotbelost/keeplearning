// pages/index/index.js
const app = getApp()

Page({
  data: {
    posts: [],
    hasMore: true,
    page: 1,
    pageSize: 10,
    loading: false // 添加加载状态
  },

  onLoad() {
    this.loadPosts()
  },

  onShow() {
    // 页面显示时重新加载数据，确保新发布的帖子能显示
    this.loadPosts()
  },

  // 加载帖子数据
  loadPosts() {
    try {
      this.setData({ loading: true })
      const posts = app.getPosts() || []
      
      // 确保posts是数组并且处理空数据情况
      if (!Array.isArray(posts)) {
        console.error('帖子数据格式错误')
        this.setData({
          posts: [],
          hasMore: false,
          loading: false
        })
        // 如果没有数据，可以显示空状态提示
        if (this.data.posts.length === 0) {
          wx.showToast({
            title: '暂无内容，快去发布第一条分享吧！',
            icon: 'none',
            duration: 2000
          })
        }
        return
      }
      
      this.setData({
        posts: posts,
        hasMore: posts.length >= this.data.page * this.data.pageSize,
        loading: false
      })
      
      // 如果没有数据，可以显示空状态提示
      if (posts.length === 0) {
        wx.showToast({
          title: '暂无内容，快去发布第一条分享吧！',
          icon: 'none',
          duration: 2000
        })
      }
    } catch (error) {
      console.error('加载帖子失败:', error)
      this.setData({ 
        posts: [],
        hasMore: false,
        loading: false 
      })
      wx.showToast({
        title: '加载失败，请下拉刷新重试',
        icon: 'none',
        duration: 2000
      })
    }
  },

  // 格式化时间显示
  formatTime(timestamp) {
    try {
      // 验证时间戳有效性
      if (!timestamp || typeof timestamp !== 'number') {
        return '刚刚'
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
        return `${date.getMonth() + 1}-${date.getDate()}`
      }
    } catch (error) {
      console.error('时间格式化失败:', error)
      return '刚刚'
    }
  },

  // 点赞功能
  onLikeTap(e) {
    try {
      if (!e || !e.currentTarget || !e.currentTarget.dataset) {
        console.error('点赞参数错误')
        return
      }
      
      const postId = e.currentTarget.dataset.id
      if (!postId) {
        console.error('缺少帖子ID')
        return
      }
      
      // 更新UI显示
      const posts = [...this.data.posts]
      const postIndex = posts.findIndex(post => post.id === postId)
      
      if (postIndex !== -1) {
        // 乐观更新UI
        const liked = !posts[postIndex].liked
        const likes = liked ? (posts[postIndex].likes || 0) + 1 : (posts[postIndex].likes || 0) - 1
        posts[postIndex] = { ...posts[postIndex], liked, likes }
        
        this.setData({ posts })
        
        // 调用全局点赞方法
        const result = app.likePost(postId)
        
        // 显示点赞动画
        wx.showToast({
          title: liked ? '点赞成功' : '取消点赞',
          icon: 'none',
          duration: 1000
        })
      }
    } catch (error) {
      console.error('点赞失败:', error)
      app.showError('操作失败，请稍后重试')
      // 重新加载数据以恢复正确状态
      this.loadPosts()
    }
  },

  // 评论功能
  onCommentTap(e) {
    try {
      if (!e || !e.currentTarget || !e.currentTarget.dataset) {
        console.error('评论参数错误')
        return
      }
      
      const postId = e.currentTarget.dataset.id
      if (!postId) {
        console.error('缺少帖子ID')
        return
      }
      
      wx.navigateTo({
        url: `/pages/detail/detail?id=${postId}`,
        fail: (err) => {
          console.error('跳转到详情页失败:', err)
          app.showError('页面跳转失败')
        }
      })
    } catch (error) {
      console.error('评论操作失败:', error)
      app.showError('操作失败')
    }
  },

  // 分享功能
  onShareTap(e) {
    try {
      if (!e || !e.currentTarget || !e.currentTarget.dataset) {
        console.error('分享参数错误')
        return
      }
      
      const postId = e.currentTarget.dataset.id
      if (!postId) {
        console.error('缺少帖子ID')
        return
      }
      
      const post = this.data.posts.find(p => p.id === postId)
      if (!post) {
        console.error('找不到对应的帖子')
        return
      }
      
      wx.showActionSheet({
        itemList: ['分享给好友', '分享到朋友圈', '复制链接'],
        success: (res) => {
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
                data: `我正在看「${post.title || '分享内容'}」`,
                success: () => {
                  wx.showToast({ title: '链接已复制', icon: 'success' })
                },
                fail: (err) => {
                  console.error('复制失败:', err)
                  app.showError('复制失败')
                }
              })
              break
          }
        },
        fail: (err) => {
          // 用户取消操作不需要提示
          if (err.errMsg !== 'showActionSheet:fail cancel') {
            console.error('显示分享菜单失败:', err)
          }
        }
      })
    } catch (error) {
      console.error('分享操作失败:', error)
      // 分享失败不需要提示用户
    }
  },

  // 图片预览
  previewImage(e) {
    try {
      if (!e || !e.currentTarget || !e.currentTarget.dataset) {
        console.error('预览参数错误')
        return
      }
      
      let images = e.currentTarget.dataset.images
      const current = e.currentTarget.dataset.current
      
      // 验证图片数组
      if (!Array.isArray(images) || images.length === 0) {
        console.error('图片数据错误')
        app.showError('暂无图片可预览')
        return
      }
      
      // 过滤有效图片
      images = images.filter(img => img && typeof img === 'string')
      
      if (images.length === 0) {
        app.showError('图片数据无效')
        return
      }
      
      wx.previewImage({
        urls: images,
        current: current || images[0],
        fail: (err) => {
          console.error('预览图片失败:', err)
          app.showError('图片预览失败')
        }
      })
    } catch (error) {
      console.error('图片预览失败:', error)
      app.showError('操作失败')
    }
  },

  // 搜索功能
  onSearchTap() {
    try {
      wx.navigateTo({
        url: '/pages/category/category',
        fail: (err) => {
          console.error('跳转到分类页失败:', err)
          app.showError('页面跳转失败')
        }
      })
    } catch (error) {
      console.error('搜索操作失败:', error)
      app.showError('操作失败')
    }
  },

  // 发布功能
  onPublishTap() {
    try {
      wx.navigateTo({
        url: '/pages/publish/publish',
        fail: (err) => {
          console.error('跳转到发布页失败:', err)
          app.showError('页面跳转失败')
        }
      })
    } catch (error) {
      console.error('发布操作失败:', error)
      app.showError('操作失败')
    }
  },

  // 滚动到底部加载更多
  onReachBottom() {
    try {
      if (this.data.loading) return // 防止重复加载
      
      if (this.data.hasMore) {
        // 这里可以添加分页加载逻辑
        // 当前使用本地存储，直接显示所有数据
        this.setData({ hasMore: false })
      }
    } catch (error) {
      console.error('加载更多失败:', error)
    }
  },

  // 下拉刷新
  onPullDownRefresh() {
    try {
      this.loadPosts()
    } finally {
      // 无论成功失败都停止刷新
      wx.stopPullDownRefresh()
    }
  }
})
