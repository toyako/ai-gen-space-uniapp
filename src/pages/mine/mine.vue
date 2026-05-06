<template>
  <view class="page-container">
    <!-- 用户信息区 -->
    <view class="user-section">
      <view class="user-bg"></view>
      <view class="user-content">
        <view class="avatar-wrapper">
          <view class="avatar-ring"></view>
          <image
            class="avatar"
            :src="userInfo.avatar || '/static/default-avatar.png'"
            mode="aspectFill"
          />
          <view class="vip-badge" v-if="userInfo.role === 'admin'">VIP</view>
        </view>
        <view class="user-info">
          <view class="username">{{ userInfo.nickname || userInfo.username || '未登录' }}</view>
          <view class="user-desc" v-if="userInfo.role">
            <text class="role-tag">{{ getRoleLabel(userInfo.role) }}</text>
          </view>
        </view>
        <view class="login-btn pressable" v-if="!isLoggedIn" @click="goLogin">
          <text>登录</text>
        </view>
      </view>
    </view>

    <!-- 统计数据 -->
    <view class="stats-section">
      <view class="stat-item" v-for="(stat, index) in statsList" :key="index">
        <view class="stat-value">{{ stat.value }}</view>
        <view class="stat-label">{{ stat.label }}</view>
      </view>
    </view>

    <!-- 功能列表 -->
    <view class="menu-section" v-for="(section, sIndex) in menuSections" :key="sIndex">
      <view class="menu-title">{{ section.title }}</view>
      <view class="menu-list">
        <view
          class="menu-item pressable"
          v-for="(item, index) in section.items"
          :key="index"
          :style="{ animationDelay: (sIndex * 4 + index) * 0.05 + 's' }"
          @click="item.action"
        >
          <view class="item-left">
            <text class="item-icon">{{ item.icon }}</text>
            <text class="item-text">{{ item.text }}</text>
          </view>
          <view class="item-right">
            <view v-if="item.badge" class="badge">{{ item.badge }}</view>
            <view class="item-arrow">›</view>
          </view>
        </view>
      </view>
    </view>

    <!-- 退出登录 -->
    <view class="logout-section" v-if="isLoggedIn">
      <view class="logout-btn pressable" @click="handleLogout">
        <text>退出登录</text>
      </view>
    </view>

    <!-- 版本号 -->
    <view class="version-info">
      <text>AI 灵感·奇幻工坊 v1.0.0</text>
    </view>
  </view>
  <custom-tabbar />
</template>

<script setup>
import CustomTabbar from "../../components/custom-tabbar/custom-tabbar.vue";
import { ref, computed, onMounted } from 'vue'

const isLoggedIn = ref(false)
const userInfo = ref({
  username: '',
  nickname: '',
  avatar: '',
  role: ''
})

const stats = ref({
  works: 0,
  likes: 0,
  collections: 0
})

const statsList = computed(() => [
  { label: '作品', value: stats.value.works },
  { label: '获赞', value: stats.value.likes },
  { label: '收藏', value: stats.value.collections }
])

const menuSections = computed(() => [
  {
    title: '创作管理',
    items: [
      {
        icon: '🎨',
        text: '我的作品',
        badge: 0,
        action: () => goPage('/pages/history/history')
      },
      {
        icon: '❤️',
        text: '我的收藏',
        badge: 0,
        action: () => goPage('/pages/history/history')
      },
      {
        icon: '📥',
        text: '下载历史',
        badge: 0,
        action: () => showTip('下载历史')
      }
    ]
  },
  {
    title: '其他功能',
    items: [
      {
        icon: '🔔',
        text: '消息通知',
        badge: 3,
        action: () => showTip('消息通知')
      },
      {
        icon: '⚙️',
        text: '设置',
        badge: 0,
        action: () => showTip('设置')
      },
      {
        icon: 'ℹ️',
        text: '关于我们',
        badge: 0,
        action: () => showTip('关于我们')
      },
      {
        icon: '💬',
        text: '帮助与反馈',
        badge: 0,
        action: () => showTip('帮助与反馈')
      }
    ]
  }
])

const getRoleLabel = (role) => {
  const map = {
    admin: '管理员',
    editor: '创作者',
    viewer: '体验者'
  }
  return map[role] || '用户'
}

const goLogin = () => {
  uni.navigateTo({
    url: '/pages/login/login'
  })
}

const goPage = (url) => {
  if (url.includes('switchTab')) {
    uni.switchTab({ url })
  } else {
    uni.navigateTo({ url })
  }
}

const showTip = (feature) => {
  uni.showToast({
    title: `${feature}功能开发中`,
    icon: 'none'
  })
}

const handleLogout = () => {
  uni.showModal({
    title: '确认退出',
    content: '确定要退出登录吗？',
    success: (res) => {
      if (res.confirm) {
        uni.removeStorageSync('token')
        uni.removeStorageSync('userInfo')
        isLoggedIn.value = false
        userInfo.value = {}
        uni.showToast({ title: '已退出', icon: 'success' })
      }
    }
  })
}

onMounted(() => {
  const token = uni.getStorageSync('token')
  const storedUser = uni.getStorageSync('userInfo')

  if (token && storedUser) {
    isLoggedIn.value = true
    try {
      userInfo.value = typeof storedUser === 'string' ? JSON.parse(storedUser) : storedUser
    } catch {
      userInfo.value = storedUser
    }
  }
})
</script>

<style lang="scss" scoped>
.page-container {
  min-height: 100vh;
  padding-bottom: calc(110rpx + env(safe-area-inset-bottom));
  background: #0a0b10;
  color: #fff;
}

/* 用户信息区 */
.user-section {
  position: relative;
  padding: 80rpx 40rpx 50rpx;
  overflow: hidden;
}

.user-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 100%;
  background: linear-gradient(135deg, rgba(161, 107, 253, 0.15), rgba(110, 193, 255, 0.08));
}

.user-content {
  position: relative;
  display: flex;
  align-items: center;
  gap: 24rpx;
}

.avatar-wrapper {
  position: relative;
  flex-shrink: 0;
}

.avatar-ring {
  position: absolute;
  inset: -6rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #a16bfd, #6ec1ff);
  animation: ringPulse 3s ease-in-out infinite;
}

@keyframes ringPulse {
  0%, 100% { opacity: 0.5; }
  50% { opacity: 1; }
}

.avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  position: relative;
  z-index: 1;
  border: 4rpx solid #0a0b10;
}

.vip-badge {
  position: absolute;
  bottom: 0;
  right: -4rpx;
  background: linear-gradient(135deg, #f56c6c, #e6a23c);
  color: #fff;
  font-size: 18rpx;
  padding: 4rpx 12rpx;
  border-radius: 20rpx;
  z-index: 2;
  font-weight: 700;
  box-shadow: 0 2rpx 8rpx rgba(245, 108, 108, 0.4);
}

.user-info {
  flex: 1;
}

.username {
  font-size: 34rpx;
  font-weight: 800;
  margin-bottom: 8rpx;
  letter-spacing: 1rpx;
}

.role-tag {
  font-size: 22rpx;
  color: #a16bfd;
  background: rgba(161, 107, 253, 0.15);
  padding: 4rpx 16rpx;
  border-radius: 20rpx;
  border: 1rpx solid rgba(161, 107, 253, 0.2);
}

.login-btn {
  padding: 16rpx 40rpx;
  background: linear-gradient(135deg, #a16bfd, #6ec1ff);
  border-radius: 40rpx;
  font-size: 26rpx;
  font-weight: 600;
  box-shadow: 0 4rpx 16rpx rgba(161, 107, 253, 0.3);
}

/* 统计数据 */
.stats-section {
  display: flex;
  padding: 32rpx 20rpx;
  background: rgba(255, 255, 255, 0.03);
  margin: -20rpx 24rpx 0;
  border-radius: 20rpx;
  position: relative;
  z-index: 1;
  border: 1rpx solid rgba(255, 255, 255, 0.04);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.stat-item {
  flex: 1;
  text-align: center;
  position: relative;
}

.stat-item:not(:last-child)::after {
  content: "";
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 1rpx;
  height: 40rpx;
  background: rgba(255, 255, 255, 0.06);
}

.stat-value {
  font-size: 38rpx;
  font-weight: 800;
  background: linear-gradient(135deg, #a16bfd, #6ec1ff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.stat-label {
  font-size: 22rpx;
  color: #6b7280;
  margin-top: 6rpx;
}

/* 功能列表 */
.menu-section {
  margin: 28rpx 24rpx;
}

.menu-title {
  font-size: 24rpx;
  color: #6b7280;
  margin-bottom: 14rpx;
  padding-left: 10rpx;
  letter-spacing: 1rpx;
}

.menu-list {
  background: rgba(255, 255, 255, 0.03);
  border-radius: 20rpx;
  overflow: hidden;
  border: 1rpx solid rgba(255, 255, 255, 0.04);
}

.menu-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 28rpx 28rpx;
  border-bottom: 1rpx solid rgba(255, 255, 255, 0.03);
  animation: fadeInUp 0.4s ease both;
  transition: background 0.15s;
}

.menu-item:active {
  background: rgba(255, 255, 255, 0.06);
}

.menu-item:last-child {
  border-bottom: none;
}

.item-left {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.item-icon {
  font-size: 34rpx;
}

.item-text {
  font-size: 28rpx;
  color: #e2e8f0;
}

.item-right {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.badge {
  background: linear-gradient(135deg, #f56c6c, #e6a23c);
  color: #fff;
  font-size: 20rpx;
  padding: 2rpx 12rpx;
  border-radius: 20rpx;
  font-weight: 700;
  min-width: 32rpx;
  text-align: center;
}

.item-arrow {
  font-size: 32rpx;
  color: #4a4f60;
}

/* 退出登录 */
.logout-section {
  padding: 30rpx 24rpx;
}

.logout-btn {
  text-align: center;
  padding: 24rpx;
  background: rgba(245, 108, 108, 0.1);
  color: #f56c6c;
  border-radius: 40rpx;
  font-size: 28rpx;
  font-weight: 600;
  border: 1rpx solid rgba(245, 108, 108, 0.15);
  transition: all 0.15s;
}

.logout-btn:active {
  background: rgba(245, 108, 108, 0.2);
}

/* 版本信息 */
.version-info {
  text-align: center;
  padding: 20rpx 0 40rpx;
  font-size: 20rpx;
  color: #3a3f50;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(12rpx);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
