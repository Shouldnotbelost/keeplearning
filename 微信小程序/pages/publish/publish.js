// pages/publish/publish.js
const app = getApp()

Page({
  data: {
    categories: [
      { type: 'food', name: '美食', icon: '🍔' },
      { type: 'fashion', name: '穿搭', icon: '👗' },
      { type: 'nails', name: '美甲', icon: '💅' },
      { type: 'beauty', name: '美妆', icon: '💄' },
      { type: 'life', name: '生活', icon: '🏠' }
    ],
    formData: {
      type: 'food',
      title: '',
      content: '',
      images: []
    },
    canPublish: false,
    publishing: false, // 防止重复发布
    maxTitleLength: 50, // 标题最大长度
    maxContentLength: 1000 // 内容最大长度
  },

  onLoad() {
    try {
      // 初始化表单数据
      this.checkPublishStatus()
    } catch (error) {
      console.error('初始化发布页面失败:', error)
      app.showError('页面初始化失败')
    }
  },

  // 检查是否可以发布
  checkPublishStatus() {
    try {
      const { type, title, content } = this.data.formData
      const canPublish = type && 
                        title && title.trim().length > 0 && title.trim().length <= this.data.maxTitleLength &&
                        content && content.trim().length > 0 && content.trim().length <= this.data.maxContentLength
      this.setData({ canPublish })
    } catch (error) {
      console.error('检查发布状态失败:', error)
      this.setData({ canPublish: false })
    }
  },

  // 分类选择
  onCategorySelect(e) {
    try {
      if (!e || !e.currentTarget || !e.currentTarget.dataset) {
        console.error('分类选择参数错误')
        return
      }
      
      const type = e.currentTarget.dataset.type
      if (!type) {
        console.error('无效的分类类型')
        return
      }
      
      // 验证分类是否存在
      const categoryExists = this.data.categories.some(cat => cat.type === type)
      if (!categoryExists) {
        console.error('选择的分类不存在')
        app.showError('分类选择错误')
        return
      }
      
      this.setData({
        'formData.type': type
      }, () => {
        this.checkPublishStatus()
      })
    } catch (error) {
      console.error('分类选择失败:', error)
      app.showError('操作失败')
    }
  },

  // 标题输入
  onTitleInput(e) {
    try {
      if (!e || !e.detail) {
        console.error('标题输入参数错误')
        return
      }
      
      let title = e.detail.value || ''
      
      // 限制标题长度
      if (title.length > this.data.maxTitleLength) {
        title = title.substring(0, this.data.maxTitleLength)
        app.showError(`标题不能超过${this.data.maxTitleLength}个字符`)
      }
      
      this.setData({
        'formData.title': title
      }, () => {
        this.checkPublishStatus()
      })
    } catch (error) {
      console.error('标题输入处理失败:', error)
    }
  },

  // 内容输入
  onContentInput(e) {
    try {
      if (!e || !e.detail) {
        console.error('内容输入参数错误')
        return
      }
      
      let content = e.detail.value || ''
      
      // 限制内容长度
      if (content.length > this.data.maxContentLength) {
        content = content.substring(0, this.data.maxContentLength)
        app.showError(`内容不能超过${this.data.maxContentLength}个字符`)
      }
      
      this.setData({
        'formData.content': content
      }, () => {
        this.checkPublishStatus()
      })
    } catch (error) {
      console.error('内容输入处理失败:', error)
    }
  },

  // 选择图片
  onChooseImage() {
    try {
      const { images } = this.data.formData
      
      // 确保images是数组
      if (!Array.isArray(images)) {
        console.error('图片数组格式错误')
        this.setData({ 'formData.images': [] })
        return
      }
      
      if (images.length >= 9) {
        wx.showToast({
          title: '最多只能上传9张图片',
          icon: 'none'
        })
        return
      }

      wx.chooseMedia({
        count: 9 - images.length,
        mediaType: ['image'],
        sourceType: ['album', 'camera'],
        maxDuration: 30,
        camera: 'back',
        success: (res) => {
          try {
            if (!res || !res.tempFiles || !Array.isArray(res.tempFiles)) {
              console.error('选择图片返回格式错误')
              app.showError('获取图片失败')
              return
            }
            
            const tempFiles = res.tempFiles
            const newImages = tempFiles.map(file => file.tempFilePath).filter(path => path) // 过滤无效路径
            
            // 再次检查数量限制
            if (images.length + newImages.length > 9) {
              console.error('图片数量超过限制')
              app.showError('图片数量超过限制')
              return
            }
            
            this.setData({
              'formData.images': [...images, ...newImages]
            })
          } catch (error) {
            console.error('处理选择的图片失败:', error)
            app.showError('处理图片失败')
          }
        },
        fail: (err) => {
          // 用户取消选择不需要提示
          if (err.errMsg && err.errMsg.includes('cancel')) {
            return
          }
          console.error('选择图片失败:', err)
          app.showError('选择图片失败')
        }
      })
    } catch (error) {
      console.error('选择图片操作失败:', error)
      app.showError('操作失败')
    }
  },

  // 删除图片
  onDeleteImage(e) {
    try {
      if (!e || !e.currentTarget || !e.currentTarget.dataset) {
        console.error('删除图片参数错误')
        return
      }
      
      const index = e.currentTarget.dataset.index
      if (typeof index !== 'number' || index < 0) {
        console.error('无效的图片索引')
        return
      }
      
      const images = [...(this.data.formData.images || [])]
      
      // 检查索引是否有效
      if (index >= images.length) {
        console.error('图片索引超出范围')
        return
      }
      
      images.splice(index, 1)
      
      this.setData({
        'formData.images': images
      })
    } catch (error) {
      console.error('删除图片失败:', error)
      app.showError('删除失败')
    }
  },

  // 表单验证
  validateForm() {
    const { type, title, content } = this.data.formData
    
    // 检查必填项
    if (!type) {
      app.showError('请选择分类')
      return false
    }
    
    if (!title || title.trim().length === 0) {
      app.showError('请输入标题')
      return false
    }
    
    if (title.trim().length > this.data.maxTitleLength) {
      app.showError(`标题不能超过${this.data.maxTitleLength}个字符`)
      return false
    }
    
    if (!content || content.trim().length === 0) {
      app.showError('请输入内容')
      return false
    }
    
    if (content.trim().length > this.data.maxContentLength) {
      app.showError(`内容不能超过${this.data.maxContentLength}个字符`)
      return false
    }
    
    return true
  },

  // 发布分享
  onPublish() {
    try {
      // 防止重复发布
      if (this.data.publishing) {
        return
      }
      
      // 重新验证表单
      if (!this.validateForm()) {
        return
      }

      const { type, title, content, images } = this.data.formData
      
      // 显示加载中
      this.setData({ publishing: true })
      wx.showLoading({
        title: '发布中...',
      })

      // 模拟发布过程
      setTimeout(() => {
        try {
          const userInfo = app.globalData.userInfo
          const newPost = {
            type,
            title: title.trim(),
            content: content.trim(),
            images: Array.isArray(images) ? images : [],
            author: userInfo ? userInfo.nickName || '当前用户' : '匿名用户',
            avatar: userInfo && userInfo.avatarUrl ? userInfo.avatarUrl : '/images/avatar/default.png',
            likes: 0,
            comments: 0,
            liked: false
          }

          // 添加到数据存储
          const result = app.addPost(newPost)

          wx.hideLoading()
          wx.showToast({
            title: '发布成功',
            icon: 'success',
            duration: 1500
          })

          // 延迟跳转回首页
          setTimeout(() => {
            wx.switchTab({
              url: '/pages/index/index',
              success: () => {
                // 重置表单
                this.setData({
                  formData: {
                    type: 'food',
                    title: '',
                    content: '',
                    images: []
                  },
                  canPublish: false,
                  publishing: false
                })
              },
              fail: (err) => {
                console.error('跳转到首页失败:', err)
                this.setData({ publishing: false })
              }
            })
          }, 1500)
        } catch (error) {
          console.error('创建帖子失败:', error)
          wx.hideLoading()
          app.showError('发布失败，请稍后重试')
          this.setData({ publishing: false })
        }
      }, 1000)
    } catch (error) {
      console.error('发布操作失败:', error)
      wx.hideLoading()
      app.showError('操作失败')
      this.setData({ publishing: false })
    }
  }
})
