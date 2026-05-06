<template>
  <view class="page-container">
    <!-- 顶部图片/播放器 -->
    <view class="media-section">
      <image
        v-if="type === 'image'"
        class="media-image"
        :src="detail.image_url || detail.url"
        mode="aspectFit"
        @click="previewImage"
      />
      <view v-else class="music-player">
        <view class="record-wrapper" :class="{ 'is-playing': isPlaying }">
          <view class="record-center">🎵</view>
        </view>
      </view>
    </view>

    <!-- 音乐控制条 -->
    <view v-if="type === 'music'" class="player-controls">
      <slider
        class="slider"
        :value="musicProgress"
        @change="onSliderChange"
        activeColor="#a16bfd"
        backgroundColor="rgba(255,255,255,0.1)"
        block-size="12"
        block-color="#fff"
      />
      <view class="time-info">
        <text>{{ formatTime(currentTime) }}</text>
        <text>{{ formatTime(duration) }}</text>
      </view>
      <view class="control-buttons">
        <view class="play-btn" @click="togglePlay">
          <text>{{ isPlaying ? '⏸' : '▶️' }}</text>
        </view>
      </view>
    </view>

    <!-- 作品信息 -->
    <view class="info-section">
      <view class="title">{{ detail.title || '未命名作品' }}</view>
      <view class="meta">
        <view class="meta-item" v-if="detail.style">
          <text class="meta-label">风格</text>
          <text class="meta-value style-tag">{{ detail.style }}</text>
        </view>
        <view class="meta-item">
          <text class="meta-label">类型</text>
          <text class="meta-value">{{ detail.type === 'music' ? '音乐' : '图像' }}</text>
        </view>
        <view class="meta-item" v-if="detail.create_time">
          <text class="meta-label">创作时间</text>
          <text class="meta-value">{{ formatTime(detail.create_time) }}</text>
        </view>
      </view>
    </view>

    <!-- 社交数据统计 -->
    <view class="social-stats">
      <text class="stat-item" @click="handleLike">
        {{ isLiked ? '❤️' : '🤍' }} {{ socialData.likeCount || '' }}
      </text>
      <text class="stat-item" @click="handleFavorite">
        {{ isFavorite ? '⭐' : '☆' }} {{ socialData.favoriteCount || '' }}
      </text>
      <text class="stat-item" @click="toggleComments">
        💬 {{ socialData.commentCount || '' }}
      </text>
    </view>

    <!-- 操作按钮 -->
    <view class="action-section">
      <view class="action-btn" :class="{ active: isLiked }" @click="handleLike">
        <text class="btn-icon">{{ isLiked ? '❤️' : '🤍' }}</text>
        <text class="btn-text">{{ isLiked ? '已赞' : '点赞' }}</text>
      </view>
      <view class="action-btn" :class="{ active: isFavorite }" @click="handleFavorite">
        <text class="btn-icon">{{ isFavorite ? '⭐' : '☆' }}</text>
        <text class="btn-text">{{ isFavorite ? '已收藏' : '收藏' }}</text>
      </view>
      <view class="action-btn" @click="handleDownload">
        <text class="btn-icon">💾</text>
        <text class="btn-text">保存</text>
      </view>
      <view class="action-btn primary" @click="handleShare">
        <text class="btn-icon">📤</text>
        <text class="btn-text">分享</text>
      </view>
    </view>

    <!-- 评论区 -->
    <view class="comment-section" v-if="showComments">
      <view class="comment-header">
        <text class="comment-title">评论 ({{ socialData.commentCount }})</text>
      </view>
      <view class="comment-input-row">
        <input
          class="comment-input"
          v-model="commentText"
          placeholder="说点什么..."
          placeholder-style="color: #666"
          @confirm="submitComment"
        />
        <view class="comment-send" @click="submitComment">发送</view>
      </view>
      <view class="comment-list">
        <view class="comment-item" v-for="c in commentList" :key="c.id">
          <view class="comment-avatar">{{ (c.username || '?')[0] }}</view>
          <view class="comment-body">
            <view class="comment-user">{{ c.username || '匿名' }}</view>
            <view class="comment-content">{{ c.content }}</view>
            <view class="comment-time">{{ formatTime(c.createdAt) }}</view>
          </view>
        </view>
        <view class="comment-empty" v-if="commentList.length === 0">
          暂无评论，快来抢沙发！
        </view>
      </view>
    </view>

    <!-- 相关推荐 -->
    <view class="recommend-section" v-if="recommendList.length > 0">
      <view class="section-title">相关推荐</view>
      <scroll-view scroll-x class="recommend-scroll">
        <view class="recommend-list">
          <view
            class="recommend-item"
            v-for="item in recommendList"
            :key="item._id"
            @click="goDetail(item)"
          >
            <image
              class="recommend-image"
              :src="item.image_url || item.url"
              mode="aspectFill"
            />
            <view class="recommend-title">{{ item.title || '未命名' }}</view>
          </view>
        </view>
      </scroll-view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { getMediaDetail, getRelatedWorks, toggleFavorite, toggleLike, getSocialData, addComment, getComments } from '../../api/index.js'

const type = ref('image')
const detail = ref({})
const isFavorite = ref(false)
const isLiked = ref(false)
const isPlaying = ref(false)
const currentTime = ref(0)
const duration = ref(0)
const musicProgress = ref(0)
const recommendList = ref([])
const loading = ref(true)

// 社交数据
const socialData = ref({ likeCount: 0, favoriteCount: 0, commentCount: 0 })

// 评论
const commentList = ref([])
const commentPage = ref(1)
const commentTotal = ref(0)
const commentText = ref('')
const showComments = ref(false)

let innerAudioContext = null
let currentMediaId = ''

onMounted(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = currentPage.$page?.options || currentPage.options
  
  type.value = options.type || 'image'
  currentMediaId = options.id
  loadDetail(options.id)
  loadSocialData(options.id)
  
  if (type.value === 'music') {
    initAudio()
  }
})

onUnmounted(() => {
  if (innerAudioContext) {
    innerAudioContext.destroy()
  }
})

const loadDetail = async (id) => {
  loading.value = true
  try {
    const res = await getMediaDetail(id)
    detail.value = res.data || {}
    type.value = detail.value.type || 'image'
    loadRecommend(id)
  } catch (e) {
    console.error('加载详情失败:', e)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const loadRecommend = async (id) => {
  try {
    const res = await getRelatedWorks(id, 6)
    recommendList.value = res.data || []
  } catch (e) {
    console.error('加载推荐失败:', e)
  }
}

const initAudio = () => {
  innerAudioContext = uni.createInnerAudioContext()
  innerAudioContext.src = detail.value.url
  
  innerAudioContext.onPlay(() => isPlaying.value = true)
  innerAudioContext.onPause(() => isPlaying.value = false)
  innerAudioContext.onTimeUpdate(() => {
    currentTime.value = innerAudioContext.currentTime
    duration.value = innerAudioContext.duration || 0
    if (duration.value > 0) {
      musicProgress.value = (currentTime.value / duration.value) * 100
    }
  })
  innerAudioContext.onEnded(() => {
    isPlaying.value = false
    musicProgress.value = 0
    currentTime.value = 0
  })
}

const togglePlay = () => {
  if (isPlaying.value) {
    innerAudioContext.pause()
  } else {
    innerAudioContext.play()
  }
}

const onSliderChange = (e) => {
  const percent = e.detail.value
  const seekTime = (percent / 100) * duration.value
  innerAudioContext.seek(seekTime)
}

const previewImage = () => {
  uni.previewImage({
    urls: [detail.value.image_url || detail.value.url]
  })
}

const handleFavorite = async () => {
  const token = uni.getStorageSync('token')
  if (!token) {
    uni.showToast({ title: '请先登录', icon: 'none' })
    return
  }
  try {
    const res = await toggleFavorite(currentMediaId)
    isFavorite.value = res.data.isFavorited
    socialData.value.favoriteCount += isFavorite.value ? 1 : -1
    uni.showToast({ title: res.message, icon: 'success' })
  } catch (e) {
    uni.showToast({ title: e.message || '操作失败', icon: 'none' })
  }
}

const handleLike = async () => {
  const token = uni.getStorageSync('token')
  if (!token) {
    uni.showToast({ title: '请先登录', icon: 'none' })
    return
  }
  try {
    const res = await toggleLike(currentMediaId)
    isLiked.value = res.data.isLiked
    socialData.value.likeCount += isLiked.value ? 1 : -1
  } catch (e) {
    uni.showToast({ title: e.message || '操作失败', icon: 'none' })
  }
}

const loadSocialData = async (id) => {
  try {
    const res = await getSocialData(id)
    socialData.value = res.data
    isLiked.value = res.data.isLiked
    isFavorite.value = res.data.isFavorited
  } catch (e) {
    console.error('加载社交数据失败:', e)
  }
}

const loadComments = async () => {
  try {
    const res = await getComments(currentMediaId, commentPage.value, 20)
    commentList.value = res.data.list || []
    commentTotal.value = res.data.total || 0
  } catch (e) {
    console.error('加载评论失败:', e)
  }
}

const toggleComments = () => {
  showComments.value = !showComments.value
  if (showComments.value && commentList.value.length === 0) {
    loadComments()
  }
}

const submitComment = async () => {
  if (!commentText.value.trim()) return
  const token = uni.getStorageSync('token')
  if (!token) {
    uni.showToast({ title: '请先登录', icon: 'none' })
    return
  }
  try {
    await addComment(currentMediaId, commentText.value.trim())
    commentText.value = ''
    socialData.value.commentCount++
    loadComments()
    uni.showToast({ title: '评论成功', icon: 'success' })
  } catch (e) {
    uni.showToast({ title: e.message || '评论失败', icon: 'none' })
  }
}

const handleDownload = () => {
  uni.showToast({ title: '保存功能开发中', icon: 'none' })
}

const handleShare = () => {
  uni.showToast({ title: '分享功能开发中', icon: 'none' })
}

const handleFavorite = () => {
  isFavorite.value = !isFavorite.value
  uni.showToast({
    title: isFavorite.value ? '已收藏' : '已取消收藏',
    icon: 'success'
  })
}

const goDetail = (item) => {
  uni.redirectTo({
    url: `/pages/detail/detail?id=${item._id}&type=${item.type || type.value}`
  })
}

const formatTime = (time) => {
  if (!time) return '0:00'
  if (typeof time === 'number' && time > 1000000000) {
    const date = new Date(time)
    return `${date.getMonth() + 1}月${date.getDate()}日`
  }
  const minutes = Math.floor(time / 60) || 0
  const seconds = Math.floor(time % 60) || 0
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}
</script>

<style scoped>
.page-container {
  min-height: 100vh;
  background: #0a0b10;
  color: #fff;
}

.media-section {
  width: 100%;
  height: 500rpx;
  background: #000;
}

.media-image {
  width: 100%;
  height: 100%;
}

.music-player {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.record-wrapper {
  width: 200rpx;
  height: 200rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #a16bfd, #6ec1ff);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 20rpx 60rpx rgba(161, 107, 253, 0.3);
}

.record-wrapper.is-playing {
  animation: rotate 3s linear infinite;
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.record-center {
  font-size: 60rpx;
}

.player-controls {
  padding: 30rpx;
  background: rgba(255, 255, 255, 0.05);
}

.slider {
  margin: 0 0 10rpx;
}

.time-info {
  display: flex;
  justify-content: space-between;
  font-size: 24rpx;
  color: #888;
  margin-bottom: 20rpx;
}

.control-buttons {
  display: flex;
  justify-content: center;
}

.play-btn {
  width: 100rpx;
  height: 100rpx;
  line-height: 100rpx;
  text-align: center;
  background: linear-gradient(135deg, #a16bfd, #6ec1ff);
  border-radius: 50%;
  font-size: 40rpx;
}

.info-section {
  padding: 30rpx;
}

.title {
  font-size: 36rpx;
  font-weight: bold;
  margin-bottom: 24rpx;
}

.meta {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.meta-label {
  font-size: 24rpx;
  color: #888;
  width: 80rpx;
}

.meta-value {
  font-size: 26rpx;
}

.style-tag {
  background: rgba(161, 107, 253, 0.2);
  color: #a16bfd;
  padding: 6rpx 20rpx;
  border-radius: 20rpx;
}

.action-section {
  display: flex;
  gap: 20rpx;
  padding: 20rpx 30rpx;
}

.action-btn {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
  padding: 24rpx;
  background: rgba(255, 255, 255, 0.06);
  border-radius: 20rpx;
}

.action-btn.primary {
  background: linear-gradient(135deg, rgba(161, 107, 253, 0.3), rgba(110, 193, 255, 0.2));
}

.btn-icon {
  font-size: 40rpx;
}

.btn-text {
  font-size: 24rpx;
}

.recommend-section {
  padding: 30rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: bold;
  margin-bottom: 20rpx;
}

.recommend-scroll {
  white-space: nowrap;
}

.recommend-list {
  display: inline-flex;
  gap: 20rpx;
}

.recommend-item {
  width: 200rpx;
}

.recommend-image {
  width: 200rpx;
  height: 200rpx;
  border-radius: 16rpx;
}

.recommend-title {
  font-size: 24rpx;
  margin-top: 12rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 社交数据统计 */
.social-stats {
  display: flex;
  gap: 40rpx;
  padding: 20rpx 30rpx;
  border-bottom: 1rpx solid rgba(255, 255, 255, 0.06);
}

.stat-item {
  font-size: 26rpx;
  color: #888;
}

/* 按钮激活态 */
.action-btn.active {
  background: rgba(161, 107, 253, 0.15);
}

/* 评论区 */
.comment-section {
  padding: 30rpx;
  border-top: 1rpx solid rgba(255, 255, 255, 0.06);
}

.comment-header {
  margin-bottom: 20rpx;
}

.comment-title {
  font-size: 30rpx;
  font-weight: bold;
}

.comment-input-row {
  display: flex;
  gap: 16rpx;
  margin-bottom: 30rpx;
}

.comment-input {
  flex: 1;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 40rpx;
  padding: 16rpx 24rpx;
  font-size: 26rpx;
  color: #fff;
}

.comment-send {
  padding: 16rpx 30rpx;
  background: linear-gradient(135deg, #a16bfd, #6ec1ff);
  border-radius: 40rpx;
  font-size: 26rpx;
  color: #fff;
}

.comment-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.comment-item {
  display: flex;
  gap: 16rpx;
}

.comment-avatar {
  width: 60rpx;
  height: 60rpx;
  border-radius: 50%;
  background: rgba(161, 107, 253, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
  color: #a16bfd;
  flex-shrink: 0;
}

.comment-body {
  flex: 1;
}

.comment-user {
  font-size: 24rpx;
  color: #a16bfd;
  margin-bottom: 6rpx;
}

.comment-content {
  font-size: 26rpx;
  color: #fff;
  margin-bottom: 8rpx;
}

.comment-time {
  font-size: 22rpx;
  color: #666;
}

.comment-empty {
  text-align: center;
  padding: 40rpx;
  color: #666;
  font-size: 24rpx;
}
</style>
