// app.js
App({
  onLaunch() {
    try {
      // 检查隐私政策
      this.checkPrivacyPolicy();
      // 初始化本地数据存储
      this.initLocalData();
      // 初始化用户信息
      this.initUserInfo();
    } catch (error) {
      console.error('小程序初始化失败:', error);
      wx.showToast({
        title: '小程序初始化失败，请重启小程序',
        icon: 'none'
      });
    }
  },
  
  // 全局错误处理方法
  showError(title, duration = 2000) {
    wx.showToast({
      title: title || '操作失败，请稍后重试',
      icon: 'none',
      duration: duration
    });
  },
  
  // 检查隐私政策
  checkPrivacyPolicy() {
    try {
      const privacyAgreed = wx.getStorageSync('privacy_agreed');
      if (!privacyAgreed) {
        // 延迟跳转，确保小程序加载完成
        setTimeout(() => {
          wx.navigateTo({
            url: '/pages/privacy/privacy'
          });
        }, 1000);
      }
    } catch (error) {
      console.error('检查隐私政策失败:', error);
      // 即使失败也要尝试跳转到隐私政策页面
      setTimeout(() => {
        wx.navigateTo({
          url: '/pages/privacy/privacy'
        });
      }, 1000);
    }
  },
  
  // 初始化用户信息
  initUserInfo() {
    try {
      const userInfo = wx.getStorageSync('userInfo');
      if (userInfo) {
        this.globalData.userInfo = userInfo;
      }
    } catch (error) {
      console.error('初始化用户信息失败:', error);
    }
  },
  
  // 获取用户信息
  getUserInfo() {
    return new Promise((resolve, reject) => {
      try {
        wx.getUserProfile({
          desc: '用于完善会员资料',
          success: (res) => {
            try {
              this.globalData.userInfo = res.userInfo;
              wx.setStorageSync('userInfo', res.userInfo);
              resolve(res.userInfo);
            } catch (storageError) {
              console.error('存储用户信息失败:', storageError);
              this.showError('保存用户信息失败');
              // 即使存储失败也返回用户信息
              resolve(res.userInfo);
            }
          },
          fail: (err) => {
            console.error('获取用户信息失败:', err);
            // 判断是否是用户拒绝授权
            if (err.errMsg && err.errMsg.includes('auth deny')) {
              this.showError('需要授权才能使用完整功能');
            } else {
              this.showError('获取用户信息失败');
            }
            reject(err);
          }
        });
      } catch (error) {
        console.error('调用getUserProfile失败:', error);
        this.showError('系统版本过低，请升级微信');
        reject(error);
      }
    });
  },

  globalData: {
    userInfo: null,
    posts: [] // 存储所有分享内容
  },

  // 初始化本地数据
  initLocalData() {
    try {
      let posts = wx.getStorageSync('community_posts');
      
      // 检查数据是否存在或格式是否正确
      if (!posts || !Array.isArray(posts)) {
        // 初始化一些示例数据，不包含图片资源
        const samplePosts = [
          {
            id: 1,
            type: 'food',
            title: '超简单的家常菜教程',
            content: '今天分享一道超级简单的番茄炒蛋，新手也能轻松上手！',
            images: [], // 空数组，不包含图片
            author: '美食达人',
            avatar: '', // 使用空字符串，避免图片资源
            likes: 23,
            comments: 5,
            timestamp: new Date().getTime() - 3600000,
            liked: false
          },
          {
            id: 2,
            type: 'fashion',
            title: '春季穿搭分享',
            content: '这套春季穿搭真的太适合上班族了，简约又时尚！',
            images: [], // 空数组，不包含图片
            author: '时尚博主',
            avatar: '', // 使用空字符串，避免图片资源
            likes: 45,
            comments: 12,
            timestamp: new Date().getTime() - 7200000,
            liked: false
          },
          {
            id: 3,
            type: 'nails',
            title: '春日美甲灵感',
            content: '最近做的这款春日美甲，粉嫩色系太适合春天了！',
            images: [], // 空数组，不包含图片
            author: '美甲师',
            avatar: '', // 使用空字符串，避免图片资源
            likes: 67,
            comments: 8,
            timestamp: new Date().getTime() - 10800000,
            liked: false
          }
        ];
        wx.setStorageSync('community_posts', samplePosts);
      }
    } catch (error) {
      console.error('初始化本地数据失败:', error);
      this.showError('数据初始化失败');
    }
  },

  // 获取所有帖子
  getPosts() {
    try {
      const posts = wx.getStorageSync('community_posts');
      // 确保返回的是数组
      return Array.isArray(posts) ? posts : [];
    } catch (error) {
      console.error('获取帖子数据失败:', error);
      return [];
    }
  },

  // 添加新帖子
  addPost(post) {
    try {
      const posts = this.getPosts();
      
      // 验证帖子数据完整性
      if (!post || !post.title || !post.content) {
        throw new Error('帖子数据不完整');
      }
      
      // 生成唯一ID
      post.id = posts.length > 0 ? Math.max(...posts.map(p => parseInt(p.id) || 0)) + 1 : 1;
      post.timestamp = new Date().getTime();
      post.likes = post.likes || 0;
      post.comments = post.comments || 0;
      post.liked = false;
      
      // 确保images字段存在
      if (!post.images) {
        post.images = [];
      }
      
      // 确保author和avatar字段存在
      if (!post.author) {
        post.author = '匿名用户';
      }
      
      if (!post.avatar) {
        post.avatar = '/images/avatar/default.png';
      }
      
      posts.unshift(post);
      wx.setStorageSync('community_posts', posts);
      return post;
    } catch (error) {
      console.error('添加帖子失败:', error);
      this.showError('发布失败，请稍后重试');
      throw error;
    }
  },

  // 点赞帖子
  likePost(postId) {
    try {
      const posts = this.getPosts();
      const postIndex = posts.findIndex(p => p.id === postId);
      
      if (postIndex !== -1) {
        // 切换点赞状态而不是简单增加
        posts[postIndex].liked = !posts[postIndex].liked;
        posts[postIndex].likes += posts[postIndex].liked ? 1 : -1;
        wx.setStorageSync('community_posts', posts);
        return posts[postIndex].liked;
      }
      return false;
    } catch (error) {
      console.error('点赞操作失败:', error);
      this.showError('操作失败，请稍后重试');
      return false;
    }
  },

  // 添加评论
  addComment(postId, comment) {
    try {
      const posts = this.getPosts();
      const postIndex = posts.findIndex(p => p.id === postId);
      
      if (postIndex !== -1) {
        posts[postIndex].comments += 1;
        wx.setStorageSync('community_posts', posts);
        return true;
      }
      return false;
    } catch (error) {
      console.error('添加评论失败:', error);
      this.showError('评论失败，请稍后重试');
      return false;
    }
  }
});
