<template>
  <view class="tab-bar">
    <!-- 背景光晕 -->
    <view class="bg-glow" :style="{ left: glowPosition }"></view>

    <view
      v-for="(item, index) in tabList"
      :key="index"
      class="tab-item"
      :class="{ active: currentPath === item.pagePath }"
      @click="switchTab(item.pagePath, index)"
    >
      <view class="tab-icon-wrap" :class="{ 'is-create': item.isCreate }">
        <text class="tab-icon">{{ item.icon }}</text>
        <!-- 活跃光圈 -->
        <view v-if="currentPath === item.pagePath && !item.isCreate" class="active-ring"></view>
      </view>
      <text class="tab-label">{{ item.text }}</text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";

const tabList = ref([
  {
    pagePath: "pages/index/index",
    text: "首页",
    icon: "🏠",
    isCreate: false,
  },
  {
    pagePath: "pages/discover/discover",
    text: "发现",
    icon: "🔍",
    isCreate: false,
  },
  {
    pagePath: "pages/create/create",
    text: "创作",
    icon: "✨",
    isCreate: true,
  },
  {
    pagePath: "pages/history/history",
    text: "历史",
    icon: "📜",
    isCreate: false,
  },
  {
    pagePath: "pages/mine/mine",
    text: "我的",
    icon: "👤",
    isCreate: false,
  },
]);

const currentPath = ref("");
const activeIndex = ref(0);

// 动态光晕位置
const glowPosition = computed(() => {
  const tabWidth = 100 / tabList.value.length;
  const center = tabWidth * activeIndex.value + tabWidth / 2;
  return `calc(${center}% - 30rpx)`;
});

onMounted(() => {
  const pages = getCurrentPages();
  if (pages.length > 0) {
    currentPath.value = pages[pages.length - 1].route;
    const idx = tabList.value.findIndex(t => t.pagePath === currentPath.value);
    if (idx !== -1) activeIndex.value = idx;
  }
});

const switchTab = (path, index) => {
  if (currentPath.value === path) return;
  activeIndex.value = index;
  currentPath.value = path;
  uni.switchTab({
    url: `/${path}`,
  });
};
</script>

<style scoped>
.tab-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 110rpx;
  background: rgba(10, 11, 16, 0.92);
  backdrop-filter: blur(25px);
  -webkit-backdrop-filter: blur(25px);
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding-bottom: env(safe-area-inset-bottom);
  z-index: 999;
  border-top: 1rpx solid rgba(255, 255, 255, 0.05);
}

/* 背景光晕 */
.bg-glow {
  position: absolute;
  top: -2rpx;
  width: 60rpx;
  height: 4rpx;
  background: linear-gradient(90deg, transparent, #a16bfd, transparent);
  border-radius: 2rpx;
  transition: left 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
  filter: blur(1rpx);
  box-shadow: 0 0 12rpx rgba(161, 107, 253, 0.5);
}

.tab-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  height: 100%;
  position: relative;
  -webkit-tap-highlight-color: transparent;
}

.tab-icon-wrap {
  width: 52rpx;
  height: 52rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 14rpx;
  transition: all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
  position: relative;
}

/* 创作按钮特殊样式 */
.tab-icon-wrap.is-create {
  width: 64rpx;
  height: 64rpx;
  background: linear-gradient(135deg, #a16bfd 0%, #7c3aed 100%);
  border-radius: 20rpx;
  box-shadow: 0 4rpx 20rpx rgba(161, 107, 253, 0.35);
  margin-top: -16rpx;
}

/* 活跃状态图标上浮 */
.tab-item.active .tab-icon-wrap:not(.is-create) {
  transform: translateY(-4rpx) scale(1.08);
}

.tab-item.active .tab-icon-wrap.is-create {
  transform: translateY(-8rpx) scale(1.1);
  box-shadow: 0 8rpx 28rpx rgba(161, 107, 253, 0.5);
}

/* 活跃光圈 */
.active-ring {
  position: absolute;
  inset: -6rpx;
  border-radius: 18rpx;
  border: 2rpx solid rgba(161, 107, 253, 0.25);
  animation: breathe 2s ease-in-out infinite;
}

@keyframes breathe {
  0%, 100% {
    opacity: 0.5;
    transform: scale(1);
  }
  50% {
    opacity: 1;
    transform: scale(1.06);
  }
}

.tab-icon {
  font-size: 30rpx;
  line-height: 1;
}

.tab-icon-wrap.is-create .tab-icon {
  font-size: 34rpx;
}

.tab-label {
  font-size: 20rpx;
  color: #6b7280;
  margin-top: 8rpx;
  transition: all 0.3s ease;
  font-weight: 400;
}

.tab-item.active .tab-label {
  color: #a16bfd;
  font-weight: 600;
  text-shadow: 0 0 10rpx rgba(161, 107, 253, 0.3);
}
</style>
