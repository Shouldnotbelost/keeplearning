// pages/about/about.js

Page({
  data: {
    version: '1.0.0',
    appName: '生活分享社区',
    description: '分享生活中的美好瞬间',
    features: [
      '简单便捷的生活分享',
      '记录精彩瞬间',
      '与朋友互动交流',
      '发现身边的美好'
    ]
  },

  onLoad() {
    // 可以在这里获取应用配置信息
  },

  // 导航返回
  navigateBack() {
    wx.navigateBack()
  }
})