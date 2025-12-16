// pages/privacy/privacy.js

Page({
  /**
   * 页面的初始数据
   */
  data: {
    version: '1.0.0',
    updateDate: '2024-04-01'
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad() {
    // 可以在这里从服务器加载最新的隐私政策内容
  },

  /**
   * 导航返回
   */
  navigateBack() {
    wx.navigateBack();
  },

  /**
   * 用户点击同意隐私政策
   */
  onAgreePrivacy() {
    wx.setStorageSync('privacy_agreed', true);
    wx.navigateBack();
  },

  /**
   * 用户点击拒绝隐私政策
   */
  onRefusePrivacy() {
    wx.navigateBack();
  }
})