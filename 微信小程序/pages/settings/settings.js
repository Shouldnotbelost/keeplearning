// pages/settings/settings.js
const app = getApp()

Page({
  data: {
    cacheSize: '0KB',
    notificationEnabled: true,
    version: '1.0.0',
    darkModeEnabled: false,
    fontSize: 'medium',
    fontSizeText: '中等',
    currentLanguage: '简体中文',
    languages: ['简体中文', 'English', '繁体中文']
  },

  onLoad() {
    // 获取缓存大小
    this.calculateCacheSize()
    // 从本地存储获取设置
    const notificationEnabled = wx.getStorageSync('notificationEnabled')
    const darkModeEnabled = wx.getStorageSync('darkModeEnabled')
    const fontSize = wx.getStorageSync('fontSize') || 'medium'
    const currentLanguage = wx.getStorageSync('currentLanguage') || '简体中文'
    
    // 初始化设置状态
    const settings = {}
    if (notificationEnabled !== null && notificationEnabled !== undefined) {
      settings.notificationEnabled = notificationEnabled
    }
    if (darkModeEnabled !== null && darkModeEnabled !== undefined) {
      settings.darkModeEnabled = darkModeEnabled
    }
    
    settings.fontSize = fontSize
    settings.fontSizeText = this.getFontSizeText(fontSize)
    settings.currentLanguage = currentLanguage
    
    this.setData(settings)
    
    // 应用深色模式设置
    if (darkModeEnabled) {
      this.applyDarkMode(true)
    }
  },
  
  // 获取字体大小文本
  getFontSizeText(fontSize) {
    const fontSizeMap = {
      'small': '小',
      'medium': '中等',
      'large': '大',
      'largest': '超大'
    }
    return fontSizeMap[fontSize] || '中等'
  },
  
  // 应用深色模式
  applyDarkMode(enabled) {
    // 这里只做模拟，实际需要在app.wxss中定义深色模式样式
    if (enabled) {
      wx.setNavigationBarColor({
        frontColor: '#ffffff',
        backgroundColor: '#333333'
      })
    } else {
      wx.setNavigationBarColor({
        frontColor: '#000000',
        backgroundColor: '#ffffff'
      })
    }
  },

  // 计算缓存大小
  calculateCacheSize() {
    try {
      wx.getStorageInfo({}
      ).then(res => {
        // 计算缓存大小（单位：KB）
        let size = res.currentSize / 1024
        let cacheSize = ''
        if (size < 1) {
          cacheSize = '0KB'
        } else if (size < 1024) {
          cacheSize = size.toFixed(1) + 'KB'
        } else {
          cacheSize = (size / 1024).toFixed(1) + 'MB'
        }
        this.setData({
          cacheSize
        })
      })
    } catch (error) {
      console.error('计算缓存大小失败:', error)
      this.setData({
        cacheSize: '0KB'
      })
    }
  },

  // 切换通知设置
  onNotificationToggle(e) {
    const notificationEnabled = e.detail.value
    this.setData({
      notificationEnabled
    })
    // 保存到本地存储
    wx.setStorageSync('notificationEnabled', notificationEnabled)
    
    if (notificationEnabled) {
      wx.showToast({
        title: '已开启通知',
        icon: 'success'
      })
    } else {
      wx.showToast({
        title: '已关闭通知',
        icon: 'success'
      })
    }
  },

  // 清除缓存
  onClearCache() {
    wx.showModal({
      title: '清除缓存',
      content: '确定要清除所有缓存吗？',
      success: (res) => {
        if (res.confirm) {
          try {
            wx.clearStorageSync()
            // 重新获取用户信息（如果存在）
            const userInfo = wx.getStorageSync('userInfo')
            if (userInfo) {
              wx.setStorageSync('userInfo', userInfo)
            }
            // 重新获取通知设置
            const notificationEnabled = this.data.notificationEnabled
            wx.setStorageSync('notificationEnabled', notificationEnabled)
            
            this.setData({
              cacheSize: '0KB'
            })
            
            wx.showToast({
              title: '缓存已清除',
              icon: 'success'
            })
          } catch (error) {
            console.error('清除缓存失败:', error)
            wx.showToast({
              title: '清除缓存失败',
              icon: 'none'
            })
          }
        }
      }
    })
  },

  // 跳转到关于我们
  onAboutTap() {
    wx.navigateTo({
      url: '/pages/about/about'
    })
  },

  // 跳转到隐私政策
  onPrivacyTap() {
    wx.navigateTo({
      url: '/pages/privacy/privacy'
    })
  },

  // 个人资料编辑
  onEditProfileTap() {
    wx.showToast({
      title: '编辑个人资料功能待实现',
      icon: 'none'
    })
  },
  
  // 切换深色模式
  onDarkModeToggle(e) {
    const darkModeEnabled = e.detail.value
    this.setData({
      darkModeEnabled
    })
    // 保存到本地存储
    wx.setStorageSync('darkModeEnabled', darkModeEnabled)
    // 应用深色模式
    this.applyDarkMode(darkModeEnabled)
    
    wx.showToast({
      title: darkModeEnabled ? '已开启深色模式' : '已关闭深色模式',
      icon: 'success'
    })
  },
  
  // 字体大小设置
  onFontSizeTap() {
    const fontSizeOptions = [
      { id: 'small', name: '小' },
      { id: 'medium', name: '中等' },
      { id: 'large', name: '大' },
      { id: 'largest', name: '超大' }
    ]
    
    const options = fontSizeOptions.map(option => option.name)
    const currentIndex = fontSizeOptions.findIndex(option => option.id === this.data.fontSize)
    
    wx.showActionSheet({
      itemList: options,
      success: (res) => {
        const selectedFontSize = fontSizeOptions[res.tapIndex].id
        const fontSizeText = fontSizeOptions[res.tapIndex].name
        
        this.setData({
          fontSize: selectedFontSize,
          fontSizeText: fontSizeText
        })
        
        // 保存到本地存储
        wx.setStorageSync('fontSize', selectedFontSize)
        
        // 应用字体大小设置
        // 实际应用中需要在app.js中设置全局字体大小变量
        wx.showToast({
          title: '字体大小已设置',
          icon: 'success'
        })
      }
    })
  },
  
  // 语言设置
  onLanguageTap() {
    wx.showActionSheet({
      itemList: this.data.languages,
      success: (res) => {
        const selectedLanguage = this.data.languages[res.tapIndex]
        this.setData({
          currentLanguage: selectedLanguage
        })
        
        // 保存到本地存储
        wx.setStorageSync('currentLanguage', selectedLanguage)
        
        wx.showToast({
          title: '语言已设置',
          icon: 'success'
        })
      }
    })
  },
  
  // 清理聊天记录
  onClearChatHistory() {
    wx.showModal({
      title: '清理聊天记录',
      content: '确定要清理所有聊天记录吗？此操作不可恢复。',
      success: (res) => {
        if (res.confirm) {
          try {
            // 模拟清理聊天记录
            // 实际应用中需要根据实际存储方式清理对应的聊天数据
            setTimeout(() => {
              wx.showToast({
                title: '聊天记录已清理',
                icon: 'success'
              })
            }, 500)
          } catch (error) {
            console.error('清理聊天记录失败:', error)
            wx.showToast({
              title: '清理失败',
              icon: 'none'
            })
          }
        }
      }
    })
  },
  
  // 返回上一页
  navigateBack() {
    wx.navigateBack()
  },
  
  // 退出登录
  onLogout() {
    wx.showModal({
      title: '退出登录',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          try {
            // 清除用户信息
            wx.removeStorageSync('userInfo')
            // 返回首页
            wx.switchTab({
              url: '/pages/index/index'
            })
            wx.showToast({
              title: '已退出登录',
              icon: 'success'
            })
          } catch (error) {
            console.error('退出登录失败:', error)
            wx.showToast({
              title: '退出登录失败',
              icon: 'none'
            })
          }
        }
      }
    })
  }
})