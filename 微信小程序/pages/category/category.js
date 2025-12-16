// pages/category/category.js
const app = getApp()

Page({
  data: {
    categories: [
      { type: 'all', name: '全部', icon: '📱' },
      { type: 'food', name: '美食', icon: '🍔' },
      { type: 'fashion', name: '穿搭', icon: '👗' },
      { type: 'nails', name: '美甲', icon: '💅' },
      { type: 'beauty', name: '美妆', icon: '💄' },
      { type: 'life', name: '生活', icon: '🏠' }
    ],
    currentCategory: 'all',
    currentCategoryName: '全部',
    filteredPosts: [],
    allPosts: []
  },

  onLoad() {
    this.loadPosts()
  },

  onShow() {
    // 页面显示时重新加载数据
    this.loadPosts()
  },

  // 加载帖子数据
  loadPosts() {
    const posts = app.getPosts()
    this.setData({
      allPosts: posts,
      filteredPosts: this.filterPostsByCategory(posts, this.data.currentCategory)
    })
  },

  // 根据分类过滤帖子
  filterPostsByCategory(posts, category) {
    if (category === 'all') {
      return posts
    }
    return posts.filter(post => post.type === category)
  },

  // 分类切换
  onCategoryChange(e) {
    const categoryType = e.currentTarget.dataset.type
    const category = this.data.categories.find(c => c.type === categoryType)
    
    this.setData({
      currentCategory: categoryType,
      currentCategoryName: category.name,
      filteredPosts: this.filterPostsByCategory(this.data.allPosts, categoryType)
    })
  },

  // 点击帖子项
  onItemTap(e) {
    const postId = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/detail/detail?id=${postId}`
    })
  },

  // 跳转到发布页面
  onPublishTap() {
    wx.navigateTo({
      url: '/pages/publish/publish'
    })
  }
})
