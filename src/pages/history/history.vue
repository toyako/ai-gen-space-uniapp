<template>
  <view class="page-container">
    <view class="header">
      <view class="title">创作历史</view>
      <view class="subtitle">记录每一次灵感</view>
    </view>

    <!-- 筛选标签 -->
    <view class="filter-tabs">
      <view
        class="filter-item"
        :class="{ active: currentFilter === 'all' }"
        @click="currentFilter = 'all'"
      >
        全部
      </view>
      <view
        class="filter-item"
        :class="{ active: currentFilter === 'image' }"
        @click="currentFilter = 'image'"
      >
        🎨 绘画
      </view>
      <view
        class="filter-item"
        :class="{ active: currentFilter === 'music' }"
        @click="currentFilter = 'music'"
      >
        🎵 音乐
      </view>
    </view>

    <!-- 历史列表 -->
    <scroll-view scroll-y class="history-scroll" @scrolltolower="loadMore" :show-scrollbar="false">
      <!-- 骨架屏 -->
      <view v-if="loading && list.length === 0" class="history-list">
        <view class="history-card skeleton-card" v-for="i in 3" :key="i">
          <view class="card-header">
            <view class="skeleton-text" style="width:120rpx;height:32rpx;"></view>
            <view class="skeleton-text" style="width:80rpx;height:24rpx;"></view>
          </view>
          <view class="skeleton" style="width:100%;height:240rpx;margin:16rpx 0;"></view>
          <view style="padding:0 24rpx 20rpx;">
            <view class="skeleton-text" style="width:60%;height:28rpx;margin-bottom:12rpx;"></view>
            <view class="skeleton-text" style="width:30%;height:22rpx;"></view>
          </view>
        </view>
      </view>

      <!-- 真实数据 -->
      <view v-else class="history-list">
        <view
          class="history-card pressable"
          v-for="(item, index) in filteredList"
          :key="item._id"
          :style="{ animationDelay: index * 0.06 + 's' }"
          @click="goDetail(item)"
        >
          <view class="card-header">
            <view class="card-type">
              <text class="type-icon">{{ item.type === 'image' ? '🎨' : '🎵' }}</text>
              <text class="type-text">{{ item.type === 'image' ? '绘画' : '音乐' }}</text>
            </view>
            <view class="card-time">{{ formatTime(item.create_time) }}</view>
          </view>

          <view v-if="item.type === 'image'" class="card-preview">
            <image
              class="preview-image"
              :src="item.image_url || item.url"
              mode="aspectFill"
            />
          </view>

          <view class="card-info">
            <view class="card-title">{{ item.title || '未命名作品' }}</view>
            <view class="card-style" v-if="item.style">{{ item.style }}</view>
          </view>

          <view class="card-actions">
            <view class="action-btn" @click.stop="handleShare(item)">
              <text class="action-icon">↗️</text>
              <text>分享</text>
            </view>
            <view class="action-divider"></view>
            <view class="action-btn" @click.stop="handleDownload(item)">
              <text class="action-icon">💾</text>
              <text>保存</text>
            </view>
            <view class="action-divider"></view>
            <view class="action-btn delete" @click.stop="handleDelete(item)">
              <text class="action-icon">🗑️</text>
              <text>删除</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 底部状态 -->
      <view v-if="loading && list.length > 0" class="bottom-tip">
        <view class="loading-dots">
          <view class="dot"></view>
          <view class="dot"></view>
          <view class="dot"></view>
        </view>
      </view>
      <view v-else-if="filteredList.length === 0 && !loading" class="empty-tip">
        <text class="empty-icon">📭</text>
        <text class="empty-text">暂无{{ currentFilter === 'all' ? '' : currentFilter === 'image' ? '绘画' : '音乐' }}记录</text>
      </view>
    </scroll-view>
  </view>
  <custom-tabbar />
</template>

<script setup>
import CustomTabbar from "../../components/custom-tabbar/custom-tabbar.vue";
import { ref, computed } from 'vue'
import { getMediaHistory } from '../../api/index.js'

const currentFilter = ref('all')
const loading = ref(false)
const page = ref(1)
const list = ref([])

const filteredList = computed(() => {
  if (currentFilter.value === 'all') return list.value
  return list.value.filter(item => item.type === currentFilter.value)
})

const loadData = async () => {
  if (loading.value) return
  loading.value = true
  try {
    const res = await getMediaHistory(page.value, 20)
    const items = res.data?.list || []
    list.value = [...list.value, ...items]
    page.value++
  } catch (e) {
    console.error('加载历史失败:', e)
  } finally {
    loading.value = false
  }
}

const loadMore = () => loadData()

const goDetail = (item) => {
  uni.navigateTo({
    url: `/pages/detail/detail?id=${item._id}&type=${item.type}`
  })
}

const handleShare = (item) => {
  uni.showToast({ title: '分享功能开发中', icon: 'none' })
}

const handleDownload = (item) => {
  uni.showToast({ title: '保存功能开发中', icon: 'none' })
}

const handleDelete = (item) => {
  uni.showModal({
    title: '确认删除',
    content: '确定要删除这条记录吗？',
    success: (res) => {
      if (res.confirm) {
        list.value = list.value.filter(i => i._id !== item._id)
        uni.showToast({ title: '已删除', icon: 'success' })
      }
    }
  })
}

const formatTime = (timestamp) => {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  return `${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`
}

loadData()
</script>

<style lang="scss" scoped>
.page-container {
  min-height: 100vh;
  background: #0a0b10;
  color: #fff;
  padding: 0 20rpx;
  padding-bottom: calc(110rpx + env(safe-area-inset-bottom));
}

.header {
  padding: 50rpx 20rpx 16rpx;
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

.filter-tabs {
  display: flex;
  gap: 12rpx;
  margin: 16rpx 0 20rpx;
  padding: 0 10rpx;
}

.filter-item {
  padding: 12rpx 28rpx;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 30rpx;
  font-size: 24rpx;
  color: #888;
  transition: all 0.25s ease;
  border: 1rpx solid transparent;
}

.filter-item.active {
  background: rgba(161, 107, 253, 0.2);
  color: #a16bfd;
  border-color: rgba(161, 107, 253, 0.3);
}

.history-scroll {
  height: calc(100vh - 280rpx);
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  padding-bottom: 20rpx;
}

.history-card {
  background: rgba(255, 255, 255, 0.04);
  border-radius: 20rpx;
  overflow: hidden;
  border: 1rpx solid rgba(255, 255, 255, 0.04);
  animation: fadeInUp 0.5s ease both;
  transition: border-color 0.25s;
}

.history-card:active {
  border-color: rgba(161, 107, 253, 0.2);
}

.skeleton-card {
  animation: none;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 24rpx;
}

.card-type {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.type-icon {
  font-size: 28rpx;
}

.type-text {
  font-size: 24rpx;
  color: #a16bfd;
  font-weight: 600;
}

.card-time {
  font-size: 22rpx;
  color: #6b7280;
}

.card-preview {
  width: 100%;
  height: 300rpx;
}

.preview-image {
  width: 100%;
  height: 100%;
}

.card-info {
  padding: 16rpx 24rpx;
}

.card-title {
  font-size: 28rpx;
  font-weight: 600;
  margin-bottom: 10rpx;
  color: #e2e8f0;
}

.card-style {
  font-size: 22rpx;
  color: #a16bfd;
  background: rgba(161, 107, 253, 0.12);
  display: inline-block;
  padding: 4rpx 16rpx;
  border-radius: 20rpx;
}

.card-actions {
  display: flex;
  border-top: 1rpx solid rgba(255, 255, 255, 0.04);
  align-items: center;
}

.action-divider {
  width: 1rpx;
  height: 24rpx;
  background: rgba(255, 255, 255, 0.06);
}

.action-btn {
  flex: 1;
  text-align: center;
  padding: 20rpx;
  font-size: 22rpx;
  color: #888;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6rpx;
  transition: background 0.15s;
}

.action-btn:active {
  background: rgba(255, 255, 255, 0.06);
}

.action-icon {
  font-size: 22rpx;
}

.action-btn.delete {
  color: #f56c6c;
}

/* 加载动画 */
.loading-dots {
  display: flex;
  gap: 8rpx;
  justify-content: center;
}

.dot {
  width: 8rpx;
  height: 8rpx;
  background: #a16bfd;
  border-radius: 50%;
  animation: dotPulse 1.2s infinite;
}

.dot:nth-child(2) { animation-delay: 0.2s; }
.dot:nth-child(3) { animation-delay: 0.4s; }

@keyframes dotPulse {
  0%, 100% { opacity: 0.3; transform: scale(0.8); }
  50% { opacity: 1; transform: scale(1.2); }
}

.bottom-tip {
  padding: 30rpx 0;
}

.empty-tip {
  text-align: center;
  padding: 80rpx 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
}

.empty-icon {
  font-size: 60rpx;
  opacity: 0.4;
}

.empty-text {
  color: #555;
  font-size: 24rpx;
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
  border-radius: 8rpx;
}

.skeleton-text {
  @extend .skeleton;
  height: 24rpx;
  border-radius: 6rpx;
}

@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(16rpx);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
