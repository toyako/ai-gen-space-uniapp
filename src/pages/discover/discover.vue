<template>
  <view class="page-container">
    <view class="header">
      <view class="title">发现</view>
      <view class="subtitle">探索社区创作灵感</view>
    </view>

    <!-- 搜索栏 -->
    <view class="search-bar">
      <view class="search-inner">
        <text class="search-icon">🔍</text>
        <input
          class="search-input"
          v-model="keyword"
          placeholder="搜索风格、作品..."
          placeholder-style="color: #4a4f60"
          @confirm="handleSearch"
        />
      </view>
    </view>

    <!-- 分类标签 -->
    <scroll-view scroll-x class="category-scroll" :show-scrollbar="false">
      <view class="category-list">
        <view
          class="category-item"
          :class="{ active: currentCategory === index }"
          v-for="(cat, index) in categories"
          :key="cat.id"
          @click="switchCategory(index)"
        >
          {{ cat.name }}
        </view>
      </view>
    </scroll-view>

    <!-- 瀑布流 -->
    <scroll-view
      scroll-y
      class="content-scroll"
      @scrolltolower="loadMore"
      :show-scrollbar="false"
    >
      <!-- 骨架屏 -->
      <view v-if="loading && list.length === 0" class="waterfall">
        <view class="waterfall-left">
          <view class="art-card skeleton-card" v-for="i in 3" :key="i">
            <view class="skeleton" style="width:100%;height:300rpx;"></view>
            <view style="padding:16rpx;">
              <view class="skeleton-text" style="width:70%;margin-bottom:12rpx;"></view>
              <view class="skeleton-text-sm" style="width:40%;"></view>
            </view>
          </view>
        </view>
        <view class="waterfall-right">
          <view class="art-card skeleton-card" v-for="i in 3" :key="i">
            <view class="skeleton" style="width:100%;height:240rpx;"></view>
            <view style="padding:16rpx;">
              <view class="skeleton-text" style="width:60%;margin-bottom:12rpx;"></view>
              <view class="skeleton-text-sm" style="width:35%;"></view>
            </view>
          </view>
        </view>
      </view>

      <!-- 真实数据 -->
      <view v-else class="waterfall">
        <view class="waterfall-left">
          <view
            class="art-card pressable"
            v-for="(item, index) in leftList"
            :key="item._id"
            :style="{ animationDelay: index * 0.08 + 's' }"
            @click="goDetail(item)"
          >
            <image class="art-image" :src="item.image_url || item.url" mode="widthFix" />
            <view class="art-info">
              <view class="art-title">{{ item.title || '未命名' }}</view>
              <view class="art-meta">
                <text class="art-style" v-if="item.style">{{ item.style }}</text>
                <text class="art-time">{{ formatTime(item.create_time) }}</text>
              </view>
            </view>
          </view>
        </view>
        <view class="waterfall-right">
          <view
            class="art-card pressable"
            v-for="(item, index) in rightList"
            :key="item._id"
            :style="{ animationDelay: (index + leftList.length) * 0.08 + 's' }"
            @click="goDetail(item)"
          >
            <image class="art-image" :src="item.image_url || item.url" mode="widthFix" />
            <view class="art-info">
              <view class="art-title">{{ item.title || '未命名' }}</view>
              <view class="art-meta">
                <text class="art-style" v-if="item.style">{{ item.style }}</text>
                <text class="art-time">{{ formatTime(item.create_time) }}</text>
              </view>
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
      <view v-else-if="noMore && list.length > 0" class="bottom-tip">
        <text class="tip-line"></text>
        <text class="tip-text">已经到底啦</text>
        <text class="tip-line"></text>
      </view>
      <view v-else-if="list.length === 0 && !loading" class="empty-tip">
        <text class="empty-icon">🔍</text>
        <text class="empty-text">暂无作品</text>
      </view>
    </scroll-view>
  </view>
  <custom-tabbar />
</template>

<script setup>
import CustomTabbar from "../../components/custom-tabbar/custom-tabbar.vue";
import { ref, computed } from 'vue'
import { getDiscover } from '../../api/index.js'

const keyword = ref('')
const currentCategory = ref(0)
const loading = ref(false)
const noMore = ref(false)
const page = ref(1)
const list = ref([])

const categories = [
  { id: 0, name: '全部', style: '' },
  { id: 1, name: '霓虹秘境', style: '霓虹秘境' },
  { id: 2, name: '琉璃彩绘', style: '琉璃彩绘' },
  { id: 3, name: '古典油彩', style: '古典油彩' },
  { id: 4, name: '幻境水墨', style: '幻境水墨' },
  { id: 5, name: '音乐', style: '', type: 'music' }
]

// 瀑布流分列
const leftList = computed(() => list.value.filter((_, i) => i % 2 === 0))
const rightList = computed(() => list.value.filter((_, i) => i % 2 === 1))

const loadData = async () => {
  if (loading.value || noMore.value) return
  loading.value = true
  try {
    const cat = categories[currentCategory.value]
    const params = {
      page: page.value,
      limit: 20,
      keyword: keyword.value || undefined,
      style: cat.style || undefined,
      type: cat.type || undefined,
    }
    const res = await getDiscover(params)
    const items = res.data?.list || []
    if (items.length < 20) noMore.value = true
    list.value = [...list.value, ...items]
    page.value++
  } catch (e) {
    console.error('加载失败:', e)
  } finally {
    loading.value = false
  }
}

const loadMore = () => loadData()

const handleSearch = () => {
  list.value = []
  page.value = 1
  noMore.value = false
  loadData()
}

const switchCategory = (index) => {
  if (currentCategory.value === index) return
  currentCategory.value = index
  list.value = []
  page.value = 1
  noMore.value = false
  loadData()
}

const goDetail = (item) => {
  uni.navigateTo({
    url: `/pages/detail/detail?id=${item._id}&type=${item.type || 'image'}`
  })
}

const formatTime = (timestamp) => {
  if (!timestamp) return ''
  const date = new Date(Number(timestamp))
  const now = new Date()
  const diff = now - date
  if (diff < 86400000) return '今天'
  if (diff < 172800000) return '昨天'
  return date.toLocaleDateString('zh-CN')
}

// 首次加载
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

/* 搜索栏 */
.search-bar {
  margin: 16rpx 0 20rpx;
}

.search-inner {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.06);
  border-radius: 40rpx;
  padding: 0 24rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.06);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.search-icon {
  font-size: 28rpx;
  margin-right: 12rpx;
}

.search-input {
  flex: 1;
  padding: 18rpx 0;
  font-size: 26rpx;
  color: #fff;
}

/* 分类标签 */
.category-scroll {
  white-space: nowrap;
  margin-bottom: 16rpx;
}

.category-list {
  display: inline-flex;
  gap: 12rpx;
  padding: 6rpx 0;
}

.category-item {
  display: inline-block;
  padding: 12rpx 28rpx;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 30rpx;
  font-size: 24rpx;
  color: #888;
  transition: all 0.25s ease;
  border: 1rpx solid transparent;
}

.category-item.active {
  background: rgba(161, 107, 253, 0.2);
  color: #a16bfd;
  border-color: rgba(161, 107, 253, 0.3);
}

.content-scroll {
  height: calc(100vh - 380rpx);
}

.waterfall {
  display: flex;
  gap: 12rpx;
}

.waterfall-left,
.waterfall-right {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.art-card {
  background: rgba(255, 255, 255, 0.04);
  border-radius: 16rpx;
  overflow: hidden;
  border: 1rpx solid rgba(255, 255, 255, 0.04);
  animation: fadeInUp 0.5s ease both;
  transition: border-color 0.25s;
}

.art-card:active {
  border-color: rgba(161, 107, 253, 0.2);
}

.skeleton-card {
  animation: none;
}

.art-image {
  width: 100%;
  display: block;
}

.art-info {
  padding: 14rpx 16rpx;
}

.art-title {
  font-size: 24rpx;
  color: #e2e8f0;
  margin-bottom: 8rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.art-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 20rpx;
  color: #6b7280;
}

.art-style {
  background: rgba(161, 107, 253, 0.15);
  padding: 4rpx 12rpx;
  border-radius: 20rpx;
  color: #a16bfd;
  font-size: 20rpx;
}

.art-time {
  font-size: 20rpx;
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

/* 底部提示 */
.bottom-tip {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16rpx;
  padding: 30rpx 0;
}

.tip-line {
  width: 40rpx;
  height: 1rpx;
  background: rgba(255, 255, 255, 0.1);
}

.tip-text {
  font-size: 22rpx;
  color: #555;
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
  height: 24rpx;
  border-radius: 6rpx;
  @extend .skeleton;
}

.skeleton-text-sm {
  height: 18rpx;
  border-radius: 6rpx;
  @extend .skeleton;
}

@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
</style>
