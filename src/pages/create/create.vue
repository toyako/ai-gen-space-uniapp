<template>
  <view class="page-container">
    <view class="header">
      <view class="title">创作</view>
      <view class="subtitle">选择创作类型</view>
    </view>

    <!-- 创作类型卡片 -->
    <view class="create-grid">
      <view
        class="create-card pressable"
        v-for="(item, index) in createOptions"
        :key="item.type"
        :style="{ animationDelay: index * 0.1 + 's' }"
        @click="item.action"
      >
        <view class="card-icon" :style="{ background: item.gradient }">
          <text class="icon-text">{{ item.icon }}</text>
        </view>
        <view class="card-info">
          <view class="card-title">{{ item.title }}</view>
          <view class="card-desc">{{ item.desc }}</view>
        </view>
        <view class="card-arrow">›</view>
      </view>
    </view>

    <!-- 最近创作 -->
    <view class="section-title">
      <text class="title-icon">⚡</text>
      <text>最近创作</text>
    </view>

    <scroll-view scroll-y class="recent-scroll" :show-scrollbar="false">
      <!-- 骨架屏 -->
      <view v-if="loading && recentList.length === 0" class="recent-list">
        <view class="recent-item skeleton-card" v-for="i in 3" :key="i">
          <view class="skeleton" style="width:120rpx;height:120rpx;border-radius:12rpx;flex-shrink:0;"></view>
          <view style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:12rpx;">
            <view class="skeleton-text" style="width:60%;height:28rpx;"></view>
            <view class="skeleton-text" style="width:40%;height:22rpx;"></view>
          </view>
        </view>
      </view>

      <!-- 真实数据 -->
      <view v-else class="recent-list">
        <view
          class="recent-item pressable"
          v-for="(item, index) in recentList"
          :key="item._id"
          :style="{ animationDelay: index * 0.06 + 's' }"
          @click="goDetail(item)"
        >
          <image
            class="recent-image"
            :src="item.image_url || item.url"
            mode="aspectFill"
          />
          <view class="recent-info">
            <view class="recent-title">{{ item.title || '未命名' }}</view>
            <view class="recent-meta">
              <text class="recent-type">{{ item.type === 'image' ? '🎨 绘画' : '🎵 音乐' }}</text>
              <text class="recent-time">{{ formatTime(item.create_time) }}</text>
            </view>
          </view>
        </view>
      </view>

      <view v-if="recentList.length === 0 && !loading" class="empty-tip">
        <text class="empty-icon">✨</text>
        <text class="empty-text">还没有创作记录</text>
        <text class="empty-hint">开始你的第一次创作吧</text>
      </view>
    </scroll-view>
  </view>
  <custom-tabbar />
</template>

<script setup>
import CustomTabbar from "../../components/custom-tabbar/custom-tabbar.vue";
import { ref, onMounted } from 'vue'
import { getMediaHistory } from '../../api/index.js'

const loading = ref(false)
const recentList = ref([])

const createOptions = [
  {
    type: 'image',
    icon: '🎨',
    title: 'AI 绘画',
    desc: '上传图片，选择风格，一键生成艺术作品',
    gradient: 'linear-gradient(135deg, #a16bfd, #6ec1ff)',
    action: () => goCreate('image')
  },
  {
    type: 'music',
    icon: '🎵',
    title: 'AI 音乐',
    desc: '输入描述，AI为你创作独特的旋律',
    gradient: 'linear-gradient(135deg, #ff6b9d, #e6a23c)',
    action: () => goCreate('music')
  },
  {
    type: 'upload',
    icon: '📤',
    title: '上传素材',
    desc: '上传你的作品到素材库',
    gradient: 'linear-gradient(135deg, #67c23a, #409eff)',
    action: () => goUpload()
  }
]

const loadRecent = async () => {
  loading.value = true
  try {
    const res = await getMediaHistory(1, 10)
    recentList.value = res.data?.list || []
  } catch (e) {
    console.error('获取最近创作失败:', e)
  } finally {
    loading.value = false
  }
}

const goCreate = (type) => {
  uni.switchTab({
    url: '/pages/index/index'
  })
}

const goUpload = () => {
  uni.switchTab({
    url: '/pages/index/index'
  })
}

const goDetail = (item) => {
  uni.navigateTo({
    url: `/pages/detail/detail?id=${item._id}&type=${item.type}`
  })
}

const formatTime = (timestamp) => {
  if (!timestamp) return ''
  return new Date(timestamp).toLocaleDateString('zh-CN')
}

onMounted(() => {
  loadRecent()
})
</script>

<style lang="scss" scoped>
.page-container {
  min-height: 100vh;
  background: #0a0b10;
  color: #fff;
  padding: 0 30rpx;
  padding-bottom: calc(110rpx + env(safe-area-inset-bottom));
}

.header {
  padding: 50rpx 20rpx 24rpx;
}

.title {
  font-size: 38rpx;
  font-weight: 900;
  background: linear-gradient(135deg, #a16bfd, #6ec1ff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.subtitle {
  font-size: 24rpx;
  color: #6b7280;
  margin-top: 6rpx;
  letter-spacing: 1rpx;
}

.create-grid {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  margin-bottom: 36rpx;
}

.create-card {
  display: flex;
  align-items: center;
  padding: 28rpx;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 20rpx;
  gap: 24rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.04);
  animation: fadeInUp 0.5s ease both;
  transition: all 0.2s;
}

.create-card:active {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(161, 107, 253, 0.15);
}

.card-icon {
  width: 96rpx;
  height: 96rpx;
  border-radius: 22rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.2);
}

.icon-text {
  font-size: 44rpx;
}

.card-info {
  flex: 1;
}

.card-title {
  font-size: 30rpx;
  font-weight: 700;
  margin-bottom: 6rpx;
  color: #e2e8f0;
}

.card-desc {
  font-size: 24rpx;
  color: #6b7280;
  line-height: 1.4;
}

.card-arrow {
  font-size: 36rpx;
  color: #4a4f60;
  flex-shrink: 0;
}

.section-title {
  font-size: 28rpx;
  font-weight: 700;
  margin-bottom: 20rpx;
  padding-left: 10rpx;
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.title-icon {
  font-size: 26rpx;
}

.recent-scroll {
  max-height: calc(100vh - 600rpx);
}

.recent-list {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  padding-bottom: 20rpx;
}

.recent-item {
  display: flex;
  gap: 20rpx;
  padding: 20rpx;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 16rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.04);
  animation: fadeInUp 0.4s ease both;
  transition: all 0.15s;
}

.recent-item:active {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(161, 107, 253, 0.15);
}

.skeleton-card {
  animation: none;
}

.recent-image {
  width: 110rpx;
  height: 110rpx;
  border-radius: 14rpx;
  flex-shrink: 0;
  background: rgba(255, 255, 255, 0.04);
}

.recent-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  overflow: hidden;
}

.recent-title {
  font-size: 28rpx;
  font-weight: 600;
  margin-bottom: 10rpx;
  color: #e2e8f0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.recent-meta {
  display: flex;
  align-items: center;
  gap: 16rpx;
  font-size: 22rpx;
  color: #6b7280;
}

.recent-type {
  font-size: 22rpx;
}

.recent-time {
  font-size: 22rpx;
}

.empty-tip {
  text-align: center;
  padding: 60rpx 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
}

.empty-icon {
  font-size: 56rpx;
  opacity: 0.4;
}

.empty-text {
  color: #555;
  font-size: 26rpx;
}

.empty-hint {
  color: #3a3f50;
  font-size: 22rpx;
}

/* 骨架屏 */
.skeleton {
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0.04) 25%,
    rgba(255, 255, 255, 0.08) 50%,
    rgba(255, 255, 255, 0.04) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.8s infinite;
}

.skeleton-text {
  @extend .skeleton;
  border-radius: 6rpx;
}

@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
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
