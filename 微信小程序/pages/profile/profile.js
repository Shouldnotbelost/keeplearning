// pages/profile/profile.js
const app = getApp()

Page({
  data: {
    userInfo: null,
    userStats: {
      posts: 0,
      likes: 0,
      comments: 0
    },
    myPosts: [],
    activeTime: '0:15:26' // 模拟活跃时长
  },

  onLoad() {
    // 从本地存储获取用户信息
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo) {
      this.setData({
        userInfo
      });
    }
    this.loadUserData()
  },

  onShow() {
    // 刷新用户信息
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo) {
      this.setData({
        userInfo
      });
    }
    this.loadUserData()
  },

  // 用户登录
  onLogin() {
    app.getUserInfo().then(userInfo => {
      this.setData({
        userInfo
      });
      this.loadUserData();
    }).catch(err => {
      wx.showToast({
        title: '授权失败',
        icon: 'none'
      });
    });
  },

  // 加载用户数据
  loadUserData() {
    const posts = app.getPosts() || [];
    const username = this.data.userInfo ? this.data.userInfo.nickName : '微信用户';
    
    // 计算用户统计数据
    const userStats = {
      posts: posts.filter(post => post.author === username).length || 0,
      likes: posts.reduce((sum, post) => sum + (post.likes || 0), 0),
      comments: posts.reduce((sum, post) => sum + (post.comments || 0), 0)
    }

    // 获取用户发布的帖子
    const myPosts = posts
      .filter(post => post.author === username)
      .slice(0, 5) // 只显示前5个
      .map(post => ({
        ...post,
        time: this.formatTime(post.createTime || Date.now())
      }))

    // 模拟活跃时长
    const activeTime = this.formatActiveTime();

    this.setData({
      userStats,
      myPosts,
      activeTime
    })
  },
  
  // 格式化时间
  formatTime(timestamp) {
    const now = Date.now();
    const diff = now - timestamp;
    const minute = 60 * 1000;
    const hour = 60 * minute;
    const day = 24 * hour;
    
    if (diff < minute) {
      return '刚刚';
    } else if (diff < hour) {
      return Math.floor(diff / minute) + '分钟前';
    } else if (diff < day) {
      return Math.floor(diff / hour) + '小时前';
    } else {
      return Math.floor(diff / day) + '天前';
    }
  },
  
  // 格式化活跃时长
  formatActiveTime() {
    // 模拟随机活跃时长
    const hours = Math.floor(Math.random() * 10);
    const minutes = Math.floor(Math.random() * 60);
    const seconds = Math.floor(Math.random() * 60);
    
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  },

  // 查看我的分享
  onMyPostsTap() {
    wx.showToast({
      title: '查看我的分享',
      icon: 'none'
    })
  },

  // 查看我的点赞
  onLikedPostsTap() {
    wx.showToast({
      title: '查看我的点赞',
      icon: 'none'
    })
  },
  
  // 查看我的评论
  onMyCommentsTap() {
    wx.showToast({
      title: '查看我的评论',
      icon: 'none'
    })
  },
  
  // 查看我的收藏
  onMyCollectionsTap() {
    wx.showToast({
      title: '查看我的收藏',
      icon: 'none'
    })
  },

  // 设置
  onSettingsTap() {
    wx.showToast({
      title: '设置功能',
      icon: 'none'
    })
  },

  // 关于我们
  onAboutTap() {
    wx.showModal({
      title: '关于我们',
      content: '生活分享社区 - 分享生活中的美好瞬间\n\n版本: 1.0.0\n轻量级社区分享小程序',
      showCancel: false,
      confirmText: '知道了'
    })
  },

  // 隐私政策
  onPrivacyTap() {
    wx.navigateTo({
      url: '/pages/privacy/privacy'
    })
  },

  // 点击帖子
  onPostTap(e) {
    const postId = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/detail/detail?id=${postId}`
    })
  },

  // 去发布
  onPublishTap() {
    wx.navigateTo({
      url: '/pages/publish/publish'
    })
  }
})
